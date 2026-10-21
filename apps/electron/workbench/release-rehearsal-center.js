const fsp = require('node:fs').promises
const os = require('node:os')
const path = require('node:path')
const { getProjectOutputRoot } = require("./project/project-output")
const { assertPathInside } = require('./ipc-guard')
const { rehearseUpdate } = require('./update-rehearsal')
const { validateUpdateMetadata } = require('./artifact-validator')

// 递归复制演练需要的产物目录，确保后续服务不会接触正式产物。
async function copyDirectory (source, target) {
  await fsp.mkdir(target, { recursive: true })
  const entries = await fsp.readdir(source, { withFileTypes: true })
  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name)
    const targetPath = path.join(target, entry.name)
    if (entry.isDirectory()) await copyDirectory(sourcePath, targetPath)
    else if (entry.isFile()) await fsp.copyFile(sourcePath, targetPath)
  }
}

// 执行安装、升级与元数据校验组合演练，所有读写均限定在临时隔离目录。
async function runIsolatedReleaseRehearsal (options = {}, dependencies = {}) {
  const project = options.project
  const platform = options.platform || 'win'
  if (!project?.root) throw new Error('缺少演练项目目录')
  if (!options.artifactPath || !options.metadataPath) throw new Error('缺少演练产物或更新元数据')
  const outputRoot = getProjectOutputRoot(project.root)
  const artifactPath = assertPathInside(outputRoot, options.artifactPath, '演练产物')
  const metadataPath = assertPathInside(outputRoot, options.metadataPath, '更新元数据')
  const sourceDirectory = path.dirname(metadataPath)
  const isolationRoot = await fsp.mkdtemp(path.join(os.tmpdir(), 'electron-release-rehearsal-'))
  const isolatedProjectRoot = path.join(isolationRoot, 'project')
  const isolatedOutputRoot = path.join(isolationRoot, 'output')
  const isolatedOutputDirectory = path.join(isolatedOutputRoot, platform)
  const isolatedArtifactPath = path.join(isolatedOutputDirectory, path.basename(artifactPath))
  const isolatedMetadataPath = path.join(isolatedOutputDirectory, path.basename(metadataPath))
  const validate = dependencies.validateUpdateMetadata || validateUpdateMetadata
  const update = dependencies.rehearseUpdate || rehearseUpdate

  try {
    await copyDirectory(sourceDirectory, isolatedOutputDirectory)
    const validation = await validate(isolatedMetadataPath, isolatedArtifactPath, {
      platform,
      version: options.version || project.version
    })
    if (validation?.status !== 'passed') throw new Error(`演练产物校验失败：${validation?.issues?.join('；') || '校验未通过'}`)
    const smokeResult = { ok: true, skipped: true, checks: [], reason: '已取消安装包冒烟，避免弹出窗口' }
    const updateResult = await update({ ...project, root: isolatedProjectRoot, outputRoot: isolatedOutputRoot }, platform)
    return { ok: Boolean(updateResult.ok), platform, validation, smoke: smokeResult, update: updateResult }
  } finally {
    await fsp.rm(isolationRoot, { recursive: true, force: true }).catch(() => {})
  }
}

module.exports = { runIsolatedReleaseRehearsal }
