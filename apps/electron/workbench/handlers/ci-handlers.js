const { createCiBuildDescriptor, previewCiFiles, readCiBuildStatus, writeCiFiles } = require('../ci-generator')
const { assertAuthorizedProject, assertPathInside } = require('../ipc-guard')
const { readIpcObject } = require('../ipc-contract')
const { sanitizeBuildProfile } = require('./shared')

function registerCiHandlers (handle, context) {
  handle('workbench:preview-ci', async (event, payload, profileArg) => {
    const request = payload?.project ? payload : { project: payload, profile: profileArg }
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    return previewCiFiles(authorizedProject, sanitizeBuildProfile(authorizedProject, request.profile || {}))
  })

  handle('workbench:write-ci', async (event, payload, profileArg, outputDirectoryArg, filesArg, overwriteArg) => {
    const request = payload?.project ? payload : {
      project: payload,
      profile: profileArg,
      outputDirectory: outputDirectoryArg,
      files: filesArg,
      overwritePaths: overwriteArg
    }
    const authorizedProject = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const target = assertPathInside(authorizedProject.root, request.outputDirectory, 'CI 输出目录')
    const expectedFiles = previewCiFiles(authorizedProject, sanitizeBuildProfile(authorizedProject, request.profile || {}))
    if (JSON.stringify(request.files) !== JSON.stringify(expectedFiles)) throw new Error('CI 文件内容与当前方案预览不一致')
    return writeCiFiles(target, expectedFiles, request.overwritePaths)
  })

  // 读取当前配置对应的跨平台 CI 构建状态。
  handle('workbench:get-ci-build-status', async (event, payload) => {
    const request = readIpcObject(payload || {}, 'CI 构建状态')
    const project = assertAuthorizedProject(request.project, context.selectedProjectRoots)
    const descriptor = createCiBuildDescriptor(project, sanitizeBuildProfile(project, request.profile || {}))
    return { descriptor, status: await readCiBuildStatus(project.root, descriptor.id) }
  })
}

module.exports = {
  registerCiHandlers
}
