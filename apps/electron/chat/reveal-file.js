const fs = require('node:fs')
const path = require('node:path')

// 读取后端持久化的工作区根目录；文件缺失、损坏或根目录为空时返回空字符串。
function readWorkspaceRoot (dataDirectory) {
  try {
    const raw = fs.readFileSync(path.join(dataDirectory, 'workspace-root.json'), 'utf8')
    const parsed = JSON.parse(raw)
    return String(parsed?.root || '')
  } catch {
    return ''
  }
}

// 校验目标路径位于工作区内后交给文件管理器显示；成功返回空字符串，失败返回给用户的中文提示。
function revealWorkspaceFile ({ rawPath, dataDirectory, showItemInFolder }) {
  const requested = String(rawPath || '').trim()
  if (!requested) return '缺少路径'
  const root = readWorkspaceRoot(dataDirectory)
  if (!root) return '尚未设置工作区目录'
  const absolute = path.isAbsolute(requested) ? requested : path.join(root, requested)
  const relative = path.relative(path.resolve(root), path.resolve(absolute))
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) return '路径不在工作区内'
  const resolved = path.resolve(absolute)
  if (!fs.existsSync(resolved)) return '文件不存在或已被删除'
  showItemInFolder(resolved)
  return ''
}

module.exports = {
  readWorkspaceRoot,
  revealWorkspaceFile
}
