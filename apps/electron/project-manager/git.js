const fs = require('node:fs/promises')
const path = require('node:path')
const { runProcess } = require('./process')
const { insideProject } = require('./projects')

// Git 输出保留 NUL 分隔，避免中文、空格与引号路径被二次解释；options 可按命令调整超时。
async function git(root, args, allowFailure = false, options = {}) {
  return runProcess('git', ['--no-optional-locks', '-c', 'core.quotepath=false', ...args], { cwd: root, allowFailure, env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GIT_PAGER: 'cat' }, ...options })
}

// 解析 porcelain v1 的零字节格式，重命名的原路径位于下一条记录。
function parseStatus(output) {
  const records = output.split('\0')
  const files = []
  for (let index = 0; index < records.length; index++) {
    const line = records[index]
    if (!line) continue
    const file = { path: line.slice(3), index: line[0], worktree: line[1], originalPath: '' }
    if (/[RC]/.test(file.index + file.worktree)) file.originalPath = records[++index] || ''
    files.push(file)
  }
  return files
}

// 按选中项目读取仓库概况与一页提交，未提交仓库返回空历史。
async function readGit(root, { skip = 0 } = {}) {
  root = await fs.realpath(root)
  const repository = await git(root, ['rev-parse', '--show-toplevel'], true)
  if (repository.exitCode !== 0) return { available: false, files: [], history: [], branches: [], remotes: '', branch: '', repository: '' }
  const offset = Number(skip)
  if (!Number.isInteger(offset) || offset < 0) throw new Error('历史偏移无效')
  const [status, branch, remotes, branches, history] = await Promise.all([
    git(root, ['status', '--porcelain=v1', '--untracked-files=all', '-z', '--', '.'], false, { timeout: 120000 }),
    git(root, ['symbolic-ref', '--short', 'HEAD'], true),
    git(root, ['remote', '-v']),
    git(root, ['branch', '--format=%(refname:short)']),
    // 多取一条用于判断是否还有下一页，避免提交总数恰为一页时出现空页翻页。
    git(root, ['log', '-31', `--skip=${offset}`, '--format=%H%x00%an%x00%aI%x00%s%x00'], true, { timeout: 120000 })
  ])
  if (status.truncated) throw new Error('变更列表过大无法展示，请在项目内终端查看，或完善 .gitignore 减少未跟踪文件')
  const values = history.exitCode === 0 ? history.output.split('\0') : []
  const commits = []
  for (let index = 0; index + 3 < values.length; index += 4) {
    const hash = values[index].trim()
    if (hash) commits.push({ hash, author: values[index + 1], date: values[index + 2], subject: values[index + 3] })
  }
  const hasMore = commits.length > 30
  const page = commits.slice(0, 30)
  const repositoryRoot = repository.output.trim()
  // porcelain 路径始终相对仓库根目录，转换后才能在 monorepo 子项目中读取补丁。
  const files = parseStatus(status.output).map(file => ({ ...file,
    path: path.relative(root, path.join(repositoryRoot, file.path)).split(path.sep).join('/'),
    originalPath: file.originalPath ? path.relative(root, path.join(repositoryRoot, file.originalPath)).split(path.sep).join('/') : ''
  }))
  return { available: true, repository: repositoryRoot, branch: branch.exitCode === 0 ? branch.output.trim() : '分离 HEAD', remotes: remotes.output.trim(), branches: branches.output.trim().split('\n').filter(Boolean), files, history: page, hasMore }
}

// 查看当前改动或指定提交补丁，未跟踪文件按文本读取且限制大小。
async function readDiff(root, { file, staged = false, commit } = {}) {
  if (commit) {
    if (!/^[a-f\d]{40,64}$/i.test(commit)) throw new Error('提交号无效')
    return (await git(root, ['show', '--format=fuller', '--stat', '--patch', commit, '--'])).output
  }
  if (!file) throw new Error('请选择文件')
  const target = await insideProject(root, file, false)
  const status = parseStatus((await git(root, ['status', '--porcelain=v1', '-z', '--', file])).output)
  if (status.some(item => item.index === '?')) {
    const stat = await fs.stat(target)
    if (!stat.isFile()) return '未跟踪的目录，请展开具体项目查看'
    if (stat.size > 512 * 1024) return '文件超过 512KB，请在编辑器查看'
    const buffer = await fs.readFile(target)
    return buffer.includes(0) ? '二进制文件' : buffer.toString('utf8')
  }
  return (await git(root, ['diff', '--no-ext-diff', ...(staged ? ['--cached'] : []), '--', file])).output || '当前区域没有文本差异'
}

// 仅执行明确的 Git 操作，不切换分支，不提供强制重置或强推。
async function runGit(root, { action, file, message } = {}) {
  root = await fs.realpath(root)
  let args
  if (action === 'stage' || action === 'unstage') {
    if (file) await insideProject(root, file, false)
    args = action === 'stage' ? ['add', '--', file || '.'] : ['restore', '--staged', '--', file || '.']
    if (action === 'unstage' && (await git(root, ['rev-parse', '--verify', 'HEAD'], true)).exitCode !== 0) args = ['rm', '--cached', '-r', '--', file || '.']
  } else if (action === 'commit') {
    if (typeof message !== 'string' || !message.trim()) throw new Error('请输入提交说明')
    const repositoryRoot = (await git(root, ['rev-parse', '--show-toplevel'])).output.trim()
    const staged = (await git(root, ['diff', '--cached', '--name-only', '-z'])).output.split('\0').filter(Boolean)
    const outside = staged.some(file => {
      const relative = path.relative(root, path.join(repositoryRoot, file))
      return path.isAbsolute(relative) || relative === '..' || relative.startsWith(`..${path.sep}`)
    })
    if (outside) throw new Error('暂存区包含其他项目的文件，请从仓库根目录提交')
    args = ['commit', '-m', message]
  } else if (['fetch', 'pull', 'push'].includes(action)) {
    args = action === 'pull' ? ['pull', '--ff-only'] : [action]
    // 远程操作可能传输大量对象或弹出凭据确认，10 分钟超时避免大仓库被中途强杀留下半合并状态。
    return git(root, [...args, '--progress'], false, { timeout: 600000 })
  }
  else throw new Error('不支持此 Git 操作')
  // 提交可能触发耗时的钩子脚本，同样放宽超时。
  return git(root, args, false, action === 'commit' ? { timeout: 300000 } : {})
}

module.exports = { readGit, readDiff, runGit, parseStatus }
