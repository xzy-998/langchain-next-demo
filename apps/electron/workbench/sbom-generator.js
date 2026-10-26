const crypto = require('node:crypto')
const fsp = require('node:fs').promises
const path = require('node:path')

// 将 npm 包转换为 CycloneDX 组件引用。
function packageReference (item) {
  return `pkg:npm/${encodeURIComponent(item.name)}@${encodeURIComponent(item.version)}`
}

// 生成 CycloneDX 风格的软件物料清单，不读取或保存任何凭据。
async function generateSbom (project, dependencyReport, runtimeVersions = {}, snapshot = null) {
  const packageConfig = JSON.parse(await fsp.readFile(path.join(project.root, 'package.json'), 'utf8'))
  const components = dependencyReport.packages.map((item) => ({
    type: 'library',
    'bom-ref': packageReference(item),
    name: item.name,
    version: item.version,
    purl: packageReference(item),
    licenses: item.license ? [{ license: { id: item.license } }] : [],
    properties: [
      { name: 'electron-workbench:direct', value: String(Boolean(item.direct)) },
      { name: 'electron-workbench:development', value: String(Boolean(item.development)) }
    ]
  }))
  const directReferences = dependencyReport.packages.filter((item) => item.direct).map(packageReference)
  return {
    bomFormat: 'CycloneDX',
    specVersion: '1.6',
    serialNumber: `urn:uuid:${crypto.randomUUID()}`,
    version: 1,
    metadata: {
      timestamp: new Date().toISOString(),
      tools: [{ vendor: 'langchain-next-demo', name: 'Electron 可视化界面', version: runtimeVersions.app || '' }],
      component: { type: 'application', 'bom-ref': `app:${packageConfig.name}@${packageConfig.version || '0.0.0'}`, name: packageConfig.name, version: packageConfig.version || '0.0.0' },
      properties: [
        { name: 'electron:version', value: runtimeVersions.electron || '' },
        { name: 'node:version', value: runtimeVersions.node || '' },
        { name: 'chromium:version', value: runtimeVersions.chrome || '' },
        { name: 'build:snapshot', value: snapshot?.id || '' }
      ]
    },
    components,
    dependencies: [{ ref: `app:${packageConfig.name}@${packageConfig.version || '0.0.0'}`, dependsOn: directReferences }]
  }
}

module.exports = { generateSbom, packageReference }
