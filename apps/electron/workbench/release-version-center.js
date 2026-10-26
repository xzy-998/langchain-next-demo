const fsp = require('node:fs').promises
const path = require('node:path')
const { assertPathInside } = require('./ipc-guard')
const { validateUpdateMetadata } = require('./artifact-validator')
const { writeFileAtomic, renameWithRetry } = require('./atomic-write')
const { getProjectOutputRoot } = require("./project/project-output")

// 从构建记录中提取正式产物与更新元数据路径。
function readReleaseFiles (record) {
  const packageStep = record?.steps?.find((step) => step.id === 'package-build')
  const validationStep = record?.steps?.find((step) => step.id === 'artifact-validation')
  const validatedArtifact = validationStep?.output?.artifacts?.find((item) => item?.path)
  const artifactValue = validatedArtifact?.path || packageStep?.output?.artifacts?.[0]
  return {
    artifactPath: String(typeof artifactValue === 'string' ? artifactValue : artifactValue?.path || ''),
    metadataPath: String(validatedArtifact?.metadataPath || packageStep?.output?.metadataPath || '')
  }
}

// 计算两个发布版本在体积、耗时和构建状态上的差异。
function compareReleaseVersions (current, previous) {
  const currentFiles = readReleaseFiles(current)
  const previousFiles = readReleaseFiles(previous)
  const currentSize = Number(current?.steps?.find((step) => step.id === 'artifact-validation')?.output?.artifacts?.[0]?.digest?.size || 0)
  const previousSize = Number(previous?.steps?.find((step) => step.id === 'artifact-validation')?.output?.artifacts?.[0]?.digest?.size || 0)
  const sizeDelta = currentSize - previousSize
  return {
    current: { buildId: current?.id || '', version: String(current?.request?.profile?.version || ''), platform: current?.platform || '', status: current?.status || '', artifactPath: currentFiles.artifactPath, size: currentSize, durationMs: Number(current?.durationMs || 0) },
    previous: { buildId: previous?.id || '', version: String(previous?.request?.profile?.version || ''), platform: previous?.platform || '', status: previous?.status || '', artifactPath: previousFiles.artifactPath, size: previousSize, durationMs: Number(previous?.durationMs || 0) },
    sizeDelta,
    sizeDeltaPercent: previousSize ? Number(((sizeDelta / previousSize) * 100).toFixed(1)) : 0,
    durationDeltaMs: Number(current?.durationMs || 0) - Number(previous?.durationMs || 0)
  }
}

// 创建历史版本对比与只读产物回退服务。
function createReleaseVersionCenter (baseDirectory, dependencies = {}) {
  const rollbackRoot = path.join(baseDirectory, 'release-rollbacks')
  const validate = dependencies.validateUpdateMetadata || validateUpdateMetadata

  // 为指定历史构建生成已校验产物的独立回退副本，不修改源码和正式产物。
  async function stageRollback (project, record) {
    if (!project?.id || !project?.root) throw new Error('缺少回退项目')
    if (record?.status !== 'success' || !record?.id) throw new Error('仅允许回退成功的历史构建')
    const files = readReleaseFiles(record)
    if (!files.artifactPath || !files.metadataPath) throw new Error('历史构建缺少产物或更新元数据')
    const outputRoot = getProjectOutputRoot(project.root)
    const artifactPath = assertPathInside(outputRoot, files.artifactPath, '历史产物')
    const metadataPath = assertPathInside(outputRoot, files.metadataPath, '历史更新元数据')
    const validation = await validate(metadataPath, artifactPath, { platform: record.platform || record.request?.profile?.targetPlatform, version: record.request?.profile?.version })
    if (validation?.status !== 'passed') throw new Error(`历史产物校验未通过：${validation?.issues?.join('；') || '校验失败'}`)

    const projectRoot = path.join(rollbackRoot, String(project.id))
    const targetDirectory = path.join(projectRoot, String(record.id))
    const temporaryDirectory = `${targetDirectory}.tmp-${process.pid}-${Date.now()}`
    const targetArtifact = path.join(targetDirectory, path.basename(artifactPath))
    const targetMetadata = path.join(targetDirectory, path.basename(metadataPath))
    await fsp.mkdir(projectRoot, { recursive: true })
    await fsp.rm(temporaryDirectory, { recursive: true, force: true })
    await fsp.mkdir(temporaryDirectory, { recursive: true })
    try {
      await fsp.copyFile(artifactPath, path.join(temporaryDirectory, path.basename(artifactPath)))
      await fsp.copyFile(metadataPath, path.join(temporaryDirectory, path.basename(metadataPath)))
      const manifest = { status: 'ready', projectId: project.id, buildId: record.id, version: String(record.request?.profile?.version || ''), platform: record.platform || record.request?.profile?.targetPlatform || '', artifactPath: targetArtifact, metadataPath: targetMetadata, sourceArtifactPath: artifactPath, digest: validation.digest || null, createdAt: new Date().toISOString() }
      await writeFileAtomic(path.join(temporaryDirectory, 'rollback.json'), `${JSON.stringify(manifest, null, 2)}\n`)
      await fsp.rm(targetDirectory, { recursive: true, force: true })
      // Windows 安全扫描可能短暂占用刚复制的安装包，沿用现有的有界占用重试。
      await renameWithRetry(temporaryDirectory, targetDirectory)
      return manifest
    } catch (error) {
      await fsp.rm(temporaryDirectory, { recursive: true, force: true }).catch(() => {})
      throw error
    }
  }

  // 列出指定项目已经准备好的回退副本。
  async function listRollbacks (projectId) {
    if (!/^[a-zA-Z0-9_-]+$/.test(String(projectId || ''))) throw new Error('项目 ID 格式无效')
    const projectRoot = path.join(rollbackRoot, String(projectId))
    const entries = await fsp.readdir(projectRoot, { withFileTypes: true }).catch(() => [])
    const manifests = []
    for (const entry of entries.filter((item) => item.isDirectory())) {
      const manifest = await fsp.readFile(path.join(projectRoot, entry.name, 'rollback.json'), 'utf8').then((content) => JSON.parse(content)).catch(() => null)
      if (manifest?.status === 'ready') manifests.push(manifest)
    }
    return manifests.sort((left, right) => String(right.createdAt).localeCompare(String(left.createdAt)))
  }

  // 读取并重新校验指定回退副本，确保发布时使用的是未被篡改的独立产物。
  async function prepareRollback (project, buildId) {
    if (!project?.id || !project?.root) throw new Error('缺少回退项目')
    if (!/^[a-zA-Z0-9_-]+$/.test(String(project.id)) || !/^[a-zA-Z0-9_-]+$/.test(String(buildId || ''))) throw new Error('回退记录格式无效')
    const directory = assertPathInside(rollbackRoot, path.join(rollbackRoot, String(project.id), String(buildId)), '回退目录')
    const manifestPath = path.join(directory, 'rollback.json')
    const manifest = await fsp.readFile(manifestPath, 'utf8').then((content) => JSON.parse(content)).catch(() => null)
    if (manifest?.status !== 'ready' || manifest.projectId !== project.id || manifest.buildId !== buildId) throw new Error('回退副本不存在或尚未准备完成')
    const artifactPath = assertPathInside(directory, manifest.artifactPath, '回退产物')
    const metadataPath = assertPathInside(directory, manifest.metadataPath, '回退更新元数据')
    const validation = await validate(metadataPath, artifactPath, { platform: manifest.platform, version: manifest.version })
    if (validation?.status !== 'passed') throw new Error(`回退产物校验未通过：${validation?.issues?.join('；') || '校验失败'}`)
    return { ...manifest, directory, artifactPath, metadataPath, digest: validation.digest || manifest.digest || null }
  }

  return { compare: compareReleaseVersions, listRollbacks, prepareRollback, stageRollback }
}

module.exports = { compareReleaseVersions, createReleaseVersionCenter, readReleaseFiles }
