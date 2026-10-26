const fsp = require('node:fs').promises
const path = require('node:path')
const { writeFileAtomic } = require('./atomic-write')

const presetIds = ['development', 'internal', 'release']
const presetLabels = {
  development: '开发测试',
  internal: '内部发布',
  release: '正式发布'
}

const trackedFields = [
  'productName',
  'notificationTitle',
  'version',
  'defaultSetupPath',
  'outputName',
  'publisher',
  'template',
  'appIcon',
  'installIcon',
  'uninstallIcon',
  'welcomeBackground',
  'directoryBackground',
  'finishBackground',
  'uninstallBackground',
  'signaturePolicy',
  'signCertificatePath',
  'signTimestampUrl',
  'windowsRuntime',
  'windowsArch',
  'updateFeedUrl'
]

function pickFilledFields (config = {}) {
  const picked = {}
  for (const field of trackedFields) {
    if (config[field] !== undefined && config[field] !== '') picked[field] = config[field]
  }
  return picked
}

function createPresetStore (root) {
  const directory = path.join(root, 'presets')

  function fileFor (projectId) {
    if (!/^[a-zA-Z0-9_-]+$/.test(String(projectId || ''))) throw new Error('项目 ID 格式无效')
    return path.join(directory, `${projectId}.json`)
  }

  async function read (projectId) {
    const raw = JSON.parse(await fsp.readFile(fileFor(projectId), 'utf8').catch(() => '{}'))
    return presetIds.map((id) => ({
      id,
      label: presetLabels[id],
      fields: raw[id] && typeof raw[id] === 'object' ? raw[id] : {}
    }))
  }

  async function save (projectId, presetId, config) {
    if (!presetIds.includes(presetId)) throw new Error('未知构建方案预设')
    await fsp.mkdir(directory, { recursive: true })
    const current = JSON.parse(await fsp.readFile(fileFor(projectId), 'utf8').catch(() => '{}'))
    current[presetId] = pickFilledFields(config)
    await writeFileAtomic(fileFor(projectId), `${JSON.stringify(current, null, 2)}\n`)
    return current[presetId]
  }

  function diffConfig (current = {}, previous = {}) {
    const changes = []
    for (const field of trackedFields) {
      const next = current[field] || ''
      const last = previous[field] || ''
      if (String(next) !== String(last)) changes.push({ field, previous: last, next })
    }
    return changes
  }

  return { diffConfig, pickFilledFields, read, save }
}

module.exports = {
  createPresetStore,
  pickFilledFields,
  presetIds,
  presetLabels,
  trackedFields
}
