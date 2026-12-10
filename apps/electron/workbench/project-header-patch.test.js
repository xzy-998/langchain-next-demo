const assert = require('node:assert/strict')
const fs = require('node:fs')
const fsp = fs.promises
const os = require('node:os')
const path = require('node:path')
const {
  applyProjectHeaderPatches,
  convertAppToUseHeader,
  detectUseVue3Header,
  detectVueMajor,
  resolveHeaderImportPath,
  restoreProjectHeaderPatches
} = require('./project-header-patch')

function assertContains (content, snippet, label) {
  assert.ok(content.includes(snippet), `${label} 应包含 ${JSON.stringify(snippet)}`)
}

const injectedHeaderDir = path.join(__dirname, '..', 'injected-runtime', 'vue-userList', 'src')
for (const name of ['header.vue', 'header.vue3.vue']) {
  const source = fs.readFileSync(path.join(injectedHeaderDir, name), 'utf8')
  assert.equal(/<style\s+lang=["']less["']/.test(source), false, `${name} 不得依赖 less，避免无预处理器项目构建失败`)
  assertContains(source, '<style>', `${name} 应使用普通 CSS`)
  assertContains(source, '.header ~ *', `${name} 必须把标题栏后面的页面顶下去，不能盖住原界面`)
  assertContains(source, 'flex-direction: column', `${name} 应用纵向布局把标题栏和页面分开`)
  assertContains(source, 'electron-app-update-overlay', `${name} 必须使用独立更新遮罩，避免业务弹窗主题把文字涂掉`)
  assert.equal(/<el-dialog\b/.test(source), false, `${name} 不得再用 el-dialog 做更新提示`)
  assert.equal(source.includes('@click.self="onOverlayClick"'), false, `${name} 点击遮罩不得关闭更新弹窗`)
}

async function withTempProject (packageConfig, files, callback) {
  const root = await fsp.mkdtemp(path.join(os.tmpdir(), 'header-patch-'))
  await fsp.writeFile(path.join(root, 'package.json'), JSON.stringify(packageConfig, null, 2))
  for (const [relativePath, content] of Object.entries(files)) {
    const filePath = path.join(root, relativePath)
    await fsp.mkdir(path.dirname(filePath), { recursive: true })
    await fsp.writeFile(filePath, content, 'utf8')
  }
  try {
    await callback(root)
  } finally {
    await fsp.rm(root, { recursive: true, force: true })
  }
}

const vue2App = `<template>
  <div id="app">
    <router-view />
  </div>
</template>
<script>
export default {
  name: 'App',
  components: {}
}
</script>
`

const vue2NoScript = `<template>
  <div id="app">
    <!-- 设置路由出口 -->
    <router-view v-slot="{ Component, route }">
      <component :is="Component" :key="route.path" />
    </router-view>
  </div>
</template>
<style>
#app { height: 100%; }
</style>
`

const vue3Provider = `<template>
  <ElConfigProvider :locale="zhCn">
    <router-view />
  </ElConfigProvider>
</template>

<script setup>
import { ElConfigProvider } from 'element-plus'
import zhCn from 'element-plus/dist/locale/zh-cn'
</script>
`

const vue3Fragment = `<template>
  <nav>Home</nav>
  <router-view/>
</template>
`

const alreadyMounted = `<template>
  <div id="app">
    <headers />
    <router-view></router-view>
  </div>
</template>
<script>
import headers from "./header.vue";
export default {
  components: { headers }
}
</script>
`

const vue2Patched = convertAppToUseHeader(vue2App, 2, './header.vue')
assertContains(vue2Patched, '<headers />', 'Vue2 App')
assertContains(vue2Patched, "import headers from './header.vue'", 'Vue2 App')
assertContains(vue2Patched, 'components: { headers }', 'Vue2 App')
assert.equal(vue2Patched.indexOf('<headers />') < vue2Patched.indexOf('<router-view'), true, '标题栏应在路由出口之前')

// 非 app ID 的业务根节点也必须使用纵向壳布局，避免控制栏被挤成左侧竖条。
const classRoot = convertAppToUseHeader('<template><div class="app"><router-view /></div></template>', 2)
assertContains(classRoot, 'class="app electron-app-shell"', '非 app ID 根节点必须使用现有纵向壳布局')

const vue2Wrapped = convertAppToUseHeader(vue2NoScript, 2, './header.vue')
assertContains(vue2Wrapped, '<headers />', '无 script 的 Vue2 App')
assertContains(vue2Wrapped, '<script>', '无 script 的 Vue2 App 应补注册脚本')
assertContains(vue2Wrapped, 'components: { headers }', '无 script 的 Vue2 App')

const vue3Patched = convertAppToUseHeader(vue3Provider, 3, './header.vue')
// 紧凑写法的脚本首行也必须与注入的 import 分隔，不能拼成非法 JavaScript。
const compactVue3 = convertAppToUseHeader('<script setup>import { ref } from "vue";const count=ref(0)</script><template><main>{{ count }}</main></template>', 3)
assert.match(compactVue3, /import headers from '\.\/header\.vue';?\r?\nimport \{ ref \}/)
assertContains(vue3Patched, '<headers />', 'Vue3 ConfigProvider')
assertContains(vue3Patched, "import headers from './header.vue'", 'Vue3 ConfigProvider')
assert.equal(vue3Patched.includes('<script setup>\nimport headers from \'./header.vue\''), true, 'script setup 应插入 import')
assert.equal(vue3Patched.indexOf('<headers />') < vue3Patched.indexOf('<router-view'), true, '标题栏应作为壳组件的第一个子节点')

const fragmentPatched = convertAppToUseHeader(vue3Fragment, 3, './header.vue')
assertContains(fragmentPatched, '<headers />', 'Vue3 多根模板')
assert.equal(fragmentPatched.includes('<nav>\n    <headers />'), false, '标题栏不能插进 nav')
assertContains(fragmentPatched, '<script>', 'Vue3 多根模板应补注册脚本')

const routerRoot = convertAppToUseHeader('<template>\n  <router-view />\n</template>\n', 3, './header.vue')
assertContains(routerRoot, '<headers />', '根节点是 router-view')
assert.equal(routerRoot.includes('<router-view />\n    <headers />'), false, '标题栏不能作为 router-view 子节点')

assert.equal(convertAppToUseHeader(alreadyMounted, 2, './header.vue'), alreadyMounted, '已挂载标题栏时不得重复改写')
assert.equal(resolveHeaderImportPath('src/App.vue'), './header.vue')
assert.equal(resolveHeaderImportPath('App.vue'), './src/header.vue')

// 验证标题栏注入在不同 Vue 项目中的挂载、类型检查及文件恢复。
async function testApplyAndRestore () {
  // 根目录布局必须挂载窗口控制栏，且恢复时不得改动业务布局与原有头部文件。
  await withTempProject(
    { name: 'root-layout-demo', dependencies: { vue: '^2.7.0', nuxt: '^2.17.0' } },
    { 'layout/index.vue': '<template><el-container><el-header><div class="menu-header">Header</div></el-header><Nuxt /></el-container></template>\n<script>\nexport default { components: {} }\n</script>\n' },
    async (root) => {
      const layoutFile = path.join(root, 'layout/index.vue')
      const originalLayout = await fsp.readFile(layoutFile, 'utf8')
      const source = path.join(root, 'injected-header.vue')
      await fsp.writeFile(source, '<template><div class="header"><span class="header-update">u</span></div></template>\n')
      const patches = await applyProjectHeaderPatches(root, source, false)
      try {
        const layout = await fsp.readFile(layoutFile, 'utf8')
        assertContains(layout, '<headers />', '根目录布局应显示窗口控制栏')
        assertContains(layout, "import headers from '../src/header.vue'", '根目录布局应使用实际相对路径')
        assertContains(layout, '<Nuxt />', '业务路由出口必须保留')
      } finally {
        await restoreProjectHeaderPatches(root, patches)
      }
      assert.equal(await fsp.readFile(layoutFile, 'utf8'), originalLayout, '根目录布局必须逐字恢复')
      assert.equal(fs.existsSync(path.join(root, 'src/header.vue')), false, '临时控制栏必须删除')
    }
  )

  await withTempProject(
    { name: 'typed-demo', dependencies: { vue: '^3.5.0' } },
    {
      'src/App.vue': '<script setup lang="ts"></script><template><main>page</main></template>',
      'entry.ts': "import Header from './src/header.vue'; export const header = Header;"
    },
    async (root) => {
      const frontendRoot = path.join(__dirname, '..', 'vue3-frontend')
      const ts = require(require.resolve('typescript', { paths: [frontendRoot] }))
      const vuePackagePath = require.resolve('vue/package.json', { paths: [frontendRoot] })
      const vuePackage = JSON.parse(await fsp.readFile(vuePackagePath, 'utf8'))
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, '<script>export default {}</script><template><div>header</div></template>')
      const patches = await applyProjectHeaderPatches(root, headerFile, true)
      try {
        const program = ts.createProgram([path.join(root, 'entry.ts')], {
          strict: true, noEmit: true, skipLibCheck: true,
          module: ts.ModuleKind.ESNext, moduleResolution: ts.ModuleResolutionKind.Bundler,
          target: ts.ScriptTarget.ES2020,
          paths: { vue: [path.join(path.dirname(vuePackagePath), vuePackage.types)] }
        })
        const diagnostics = ts.getPreEmitDiagnostics(program)
        assert.deepEqual(diagnostics.map((item) => ts.flattenDiagnosticMessageText(item.messageText, '\n')), [])
      } finally {
        await restoreProjectHeaderPatches(root, patches)
      }
      assert.equal(fs.existsSync(path.join(root, 'src/header.vue.d.ts')), false, '临时类型声明必须随标题栏一起恢复')
    }
  )

  await withTempProject(
    { name: 'demo', dependencies: { vue: '^2.6.11' } },
    {
      'src/App.vue': vue2App,
      'src/layout/index.vue': '<template><div class="layout">page</div></template>\n<script>\nexport default {}\n</script>\n'
    },
    async (root) => {
      assert.equal(detectVueMajor(root), 2)
      assert.equal(detectUseVue3Header(root), false)
      const headerSource = '<template><div class="header"><span class="header-update">u</span></div></template>\n'
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, headerSource)
      const patches = await applyProjectHeaderPatches(root, headerFile, false)
      const app = await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8')
      const layout = await fsp.readFile(path.join(root, 'src/layout/index.vue'), 'utf8')
      assertContains(app, '<headers />', '写入后的 App.vue')
      assert.equal(layout.includes('<headers />'), false, '已有 App.vue 时不要再改 layout，避免双标题栏')
      assertContains(await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8'), 'class="header"', '应写入 header.vue')
      await restoreProjectHeaderPatches(root, patches)
      assert.equal(await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8'), vue2App, 'App.vue 必须恢复')
      assert.equal(fs.existsSync(path.join(root, 'src/header.vue')), false, '原本没有的 header.vue 必须删除')
    }
  )

  await withTempProject(
    { name: 'demo3', dependencies: { vue: '^3.5.0', 'element-plus': '^2.8.0' } },
    { 'src/App.vue': vue3Provider },
    async (root) => {
      assert.equal(detectUseVue3Header(root), true)
      const headerSource = '<template><div class="header"><span class="header-update">u</span></div></template>\n'
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, headerSource)
      const patches = await applyProjectHeaderPatches(root, headerFile, true)
      const app = await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8')
      assertContains(app, '<headers />', 'Vue3 应按 vue-userList 方式挂标题栏')
      assertContains(app, "import headers from './header.vue'", 'Vue3 script setup 应引用 header.vue')
      await restoreProjectHeaderPatches(root, patches)
      assert.equal(await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8'), vue3Provider, 'Vue3 App.vue 必须恢复')
    }
  )

  await withTempProject(
    { name: 'keep-header', dependencies: { vue: '^2.6.11' } },
    {
      'src/App.vue': vue2App,
      'src/header.vue': '<template><div class="original-header">mine</div></template>\n'
    },
    async (root) => {
      const originalHeader = await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8')
      const headerSource = '<template><div class="header"><span class="header-update">u</span></div></template>\n'
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, headerSource)
      const patches = await applyProjectHeaderPatches(root, headerFile, false)
      assert.equal(await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8'), originalHeader, '不得覆盖项目原有 header.vue')
      assertContains(await fsp.readFile(path.join(root, 'src/electron-header.vue'), 'utf8'), 'class="header"', '原 header.vue 存在时应另写临时标题栏')
      assertContains(await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8'), "import headers from './electron-header.vue'", '应按 vue-userList 方式引用临时标题栏')
      await restoreProjectHeaderPatches(root, patches)
      assert.equal(await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8'), originalHeader, '恢复后 header.vue 仍是项目原文')
      assert.equal(fs.existsSync(path.join(root, 'src/electron-header.vue')), false, '临时 electron-header.vue 必须删除')
      assert.equal(await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8'), vue2App, 'App.vue 必须恢复')
    }
  )

  await withTempProject(
    { name: 'userlist', dependencies: { vue: '^2.6.11' } },
    {
      'src/App.vue': alreadyMounted,
      'src/header.vue': '<template><div class="header">original</div></template>\n'
    },
    async (root) => {
      const originalHeader = await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8')
      const originalApp = await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8')
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, '<template><div class="header"><span class="header-update">u</span></div></template>\n')
      const patches = await applyProjectHeaderPatches(root, headerFile, false)
      assert.equal(await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8'), originalHeader, '已按 vue-userList 挂载时不得覆盖 header.vue')
      assert.equal(await fsp.readFile(path.join(root, 'src/App.vue'), 'utf8'), originalApp, '已挂载标题栏时不得改 App.vue')
      assert.equal(fs.existsSync(path.join(root, 'src/electron-header.vue')), false, '已有用法时不要再写临时标题栏')
      await restoreProjectHeaderPatches(root, patches)
    }
  )
}

// 旧恢复记录只能撤回仍由工具持有的文件，用户编辑及删除都需要保留。
async function testUserEditsSurviveRestore () {
  await withTempProject(
    { name: 'edited-header', dependencies: { vue: '^2.6.11' } },
    { 'src/App.vue': vue2App },
    async (root) => {
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, '<template><div class="header">tool</div></template>')
      const patches = await applyProjectHeaderPatches(root, headerFile, false)
      await fsp.rm(path.join(root, 'src/App.vue'))
      await fsp.writeFile(path.join(root, 'src/header.vue'), '<template>用户编辑</template>')
      const result = await restoreProjectHeaderPatches(root, patches)
      assert.equal(fs.existsSync(path.join(root, 'src/App.vue')), false)
      assert.equal(await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8'), '<template>用户编辑</template>')
      assert.ok(result.skipped.includes('src/App.vue'))
      assert.ok(result.skipped.includes('src/header.vue'))
    }
  )
}

// 标题栏颜色只替换默认粉色声明，非法颜色一律回退默认。
async function testHeaderColor () {
  const { applyHeaderColor, normalizeHeaderColor, resolveProjectHeaderColor, resolveSelectedProjectHeaderColorSync } = require('./project-header-patch')
  const injectedSource = fs.readFileSync(path.join(injectedHeaderDir, 'header.vue3.vue'), 'utf8')
  const vue2Source = fs.readFileSync(path.join(injectedHeaderDir, 'header.vue'), 'utf8')

  assert.equal(normalizeHeaderColor('#FFC0CB'), '#FFC0CB', 'hex 颜色应被接受')
  assert.equal(normalizeHeaderColor('  #409eff  '), '#409eff', 'hex 颜色应去除空白')
  assert.equal(normalizeHeaderColor('rgb(64, 158, 255)'), 'rgb(64, 158, 255)', 'rgb 颜色应被接受')
  assert.equal(normalizeHeaderColor('rgba(64,158,255,0.5)'), 'rgba(64,158,255,0.5)', 'rgba 颜色应被接受')
  assert.equal(normalizeHeaderColor(''), '', '空颜色回退空值')
  assert.equal(normalizeHeaderColor(undefined), '', '未填颜色回退空值')
  assert.equal(normalizeHeaderColor('pink; } body { display:none'), '', '含 CSS 结构的文本不得放行')
  assert.equal(normalizeHeaderColor('expression(alert(1))'), '', '表达式内容不得放行')

  assert.equal(applyHeaderColor('background-color: pink;', '#123ABC'), 'background-color: #123ABC;', '默认粉色应被替换')
  assert.equal(applyHeaderColor(injectedSource, '#409eff').includes('background-color: #409eff;'), true, 'Vue3 标题栏应写入所选颜色')
  assert.equal(applyHeaderColor(vue2Source, '#409eff').includes('background-color: #409eff;'), true, 'Vue2 标题栏应写入所选颜色')
  assert.equal(applyHeaderColor(injectedSource, '').includes('background-color: pink;'), true, '未选颜色保持默认粉色')
  assert.equal(applyHeaderColor(injectedSource, 'not-a-color').includes('background-color: pink;'), true, '非法颜色保持默认粉色')

  await withTempProject(
    { name: 'colored-header', dependencies: { vue: '^3.2.0', 'element-plus': '^2.0.0' } },
    { 'src/App.vue': '<template><div id="app"><router-view /></div></template>' },
    async (root) => {
      const headerFile = path.join(root, 'injected-header.vue')
      await fsp.writeFile(headerFile, '<template><div class="header"><span class="header-update">u</span></div></template>')
      const configDirectory = path.join(root, '.electron-workbench')
      await fsp.mkdir(configDirectory)
      await fsp.writeFile(path.join(configDirectory, 'config.json'), JSON.stringify({ format: 1, config: { headerColor: '#409eff' } }))
      await fsp.writeFile(path.join(root, 'workspace-selection.json'), JSON.stringify({ selectedRoot: root }))
      assert.equal(resolveProjectHeaderColor(root), '#409eff', '应从项目打包配置读取标题栏颜色')
      assert.equal(resolveSelectedProjectHeaderColorSync(root), '#409eff', '选中项目配置应返回标题栏颜色')

      const patches = await applyProjectHeaderPatches(root, headerFile, true, resolveProjectHeaderColor(root))
      const injected = await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8')
      assert.equal(injected.includes('background-color: #409eff;'), false, '示例标题栏无默认粉色声明时保持原样')
      await restoreProjectHeaderPatches(root, patches)

      await fsp.writeFile(headerFile, injectedSource)
      const coloredPatches = await applyProjectHeaderPatches(root, headerFile, true, '#409eff')
      const colored = await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8')
      assert.equal(colored.includes('background-color: #409eff;'), true, '注入的标题栏应带上所选颜色')
      assert.equal(colored.includes('background-color: pink;'), false, '注入的标题栏不应保留默认粉色')
      await restoreProjectHeaderPatches(root, coloredPatches)
      assert.equal(fs.existsSync(path.join(root, 'src/header.vue')), false, '工具新建的标题栏恢复后应被移除')

      await fsp.writeFile(path.join(configDirectory, 'config.json'), JSON.stringify({ format: 1, config: { headerColor: 'javascript:alert(1)' } }))
      assert.equal(resolveProjectHeaderColor(root), '', '非法配置颜色回退空值')
      const fallbackPatches = await applyProjectHeaderPatches(root, headerFile, true, resolveProjectHeaderColor(root))
      const fallbackContent = await fsp.readFile(path.join(root, 'src/header.vue'), 'utf8')
      assert.equal(fallbackContent.includes('background-color: pink;'), true, '非法颜色注入后保持默认粉色')
      await restoreProjectHeaderPatches(root, fallbackPatches)
    }
  )

  assert.equal(resolveProjectHeaderColor(path.join(os.tmpdir(), 'no-such-project')), '', '没有配置文件时回退空值')
}

Promise.all([testApplyAndRestore(), testUserEditsSurviveRestore(), testHeaderColor()]).then(() => {
  console.log('project-header-patch.test.js passed')
}).catch((error) => {
  console.error(error)
  process.exit(1)
})
