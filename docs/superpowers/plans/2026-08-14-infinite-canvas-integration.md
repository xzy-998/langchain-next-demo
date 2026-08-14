# 无限画布恢复 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将 `basketikun/infinite-canvas` 作为固定版本的独立子应用恢复到仓库，并在主 Vue 前端中提供可直接进入的无限画布工作区。

**Architecture:** 根仓库通过 Git 子模块管理上游画布源码，根命令统一安装和启动 NestJS、Vue 与画布三个进程。Vue 只负责 `/canvas` 路由、菜单入口和 `iframe` 容器，不读取画布内部数据，也不建立跨应用消息协议。

**Tech Stack:** Git submodule、Node.js 22.12+、npm/cnpm、Vue 3、Vue Router、Element Plus、Vite、Next.js 上游子应用、Node.js test runner、Playwright

## Global Constraints

- 无限画布源码目录固定为仓库根目录 `infinite-canvas/`，使用 Git 子模块和 Gitlink 固定经过验证的上游提交。
- NestJS、Vue 和无限画布开发端口分别固定为 `32000`、`5173`、`3000`。
- Vue 通过 `VITE_INFINITE_CANVAS_URL` 读取画布地址，缺省值固定为 `http://localhost:3000`。
- 不修改上游画布业务逻辑，不实现 `postMessage`、数据同步、登录同步或主题同步。
- Vue 3 状态对象使用 `ref`，新增方法和非直观逻辑必须添加中文注释。
- CSS 不得使用 `gap`，元素间距使用外边距；卡片圆角不得超过 `8px`。
- 所有临时 `*.rules.test.js` 文件在验证通过后立即删除，不保留测试产物和浏览器截图。
- 只执行测试和 TypeScript 类型检查，不执行任何 `npm run build`。
- 保留工作区中与本功能无关的已有修改，不覆盖或回退用户文件。

---

### Task 1: 固定画布子模块并接入统一开发命令

**Files:**
- Create: `.gitmodules`（由 `git submodule add` 生成）
- Create: `infinite-canvas` Gitlink（由 `git submodule add` 生成）
- Create: `apps/vue-frontend/.env.example`
- Modify: `.gitignore`
- Modify: `package.json`
- Modify: `scripts/prepare-start-all.mjs`
- Temporary test: `scripts/infinite-canvas-config.rules.test.js`

**Interfaces:**
- Consumes: 上游仓库 `https://github.com/basketikun/infinite-canvas.git` 的默认分支与 `dev` 脚本。
- Produces: `npm run canvas:dev`、包含三个服务的 `npm run start:all`、`VITE_INFINITE_CANVAS_URL` 配置和已固定的子模块 Gitlink。

- [ ] **Step 1: 创建配置规则测试**

创建临时文件 `scripts/infinite-canvas-config.rules.test.js`：

```js
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

// 读取可能尚未创建的文件，让测试以明确断言失败。
function readOptionalFile(filePath) {
  return existsSync(filePath) ? readFileSync(filePath, "utf8") : "";
}

test("根项目固定画布子模块并提供统一命令", () => {
  const gitmodules = readOptionalFile(".gitmodules");
  const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
  const prepareScript = readFileSync("scripts/prepare-start-all.mjs", "utf8");

  assert.match(gitmodules, /path = infinite-canvas/);
  assert.match(gitmodules, /url = https:\/\/github\.com\/basketikun\/infinite-canvas\.git/);
  assert.equal(packageJson.scripts["canvas:dev"], "npm --prefix infinite-canvas run dev");
  assert.match(packageJson.scripts["install:all"], /npm --prefix infinite-canvas install/);
  assert.match(packageJson.scripts["start:all"], /npm run canvas:dev/);
  assert.match(prepareScript, /const requiredPorts = \[3000, 32000, 5173\]/);
});

test("Vue 环境示例声明无限画布地址", () => {
  const envExample = readOptionalFile("apps/vue-frontend/.env.example");
  assert.match(envExample, /^VITE_INFINITE_CANVAS_URL=http:\/\/localhost:3000$/m);
});
```

- [ ] **Step 2: 运行测试并确认失败原因正确**

Run:

```powershell
node --test scripts/infinite-canvas-config.rules.test.js
```

Expected: FAIL，首个失败信息为 `.gitmodules` 不包含 `path = infinite-canvas`，证明缺失的是待恢复功能。

- [ ] **Step 3: 添加并检查上游子模块**

Run:

```powershell
git submodule add https://github.com/basketikun/infinite-canvas.git infinite-canvas
git -C infinite-canvas rev-parse HEAD
node -e "const packageJson=require('./infinite-canvas/package.json'); if (!packageJson.scripts?.dev) throw new Error('上游项目缺少 dev 脚本'); console.log(packageJson.scripts.dev)"
```

Expected: `.gitmodules` 和 `infinite-canvas` Gitlink 已生成，第二条命令输出 40 位提交哈希，第三条命令输出上游 `dev` 命令。Gitlink 本身即固定该提交，不跟随远端自动更新。

- [ ] **Step 4: 配置安装、启动和端口清理**

在 `package.json` 的 `scripts` 中加入或替换以下条目，并同步调整对应 `scriptDescriptions` 中文说明：

```json
{
  "install:canvas": "npm --prefix infinite-canvas install",
  "install:all": "npm install && npm --prefix apps/vue-frontend install && npm --prefix infinite-canvas install",
  "install:all:cnpm": "cnpm install && cnpm --prefix apps/vue-frontend install && cnpm --prefix infinite-canvas install",
  "canvas:dev": "npm --prefix infinite-canvas run dev",
  "prestart:all": "node scripts/prepare-start-all.mjs",
  "start:all": "concurrently -k --hide nest -n nest,vue,canvas -c blue,green,magenta \"npm run start:dev\" \"npm --prefix apps/vue-frontend run dev\" \"npm run canvas:dev\""
}
```

将 `scripts/prepare-start-all.mjs` 的端口和进程匹配规则改为：

```js
const requiredPorts = [3000, 32000, 5173];

// Windows PowerShell 命令字符串中的画布进程匹配规则。
const processPattern = 'concurrently|@nestjs[\\\\/]cli|[\\\\/]vite(?:\\.js)?|[\\\\/]next[\\\\/]dist[\\\\/]bin[\\\\/]next';

// macOS 和 Linux 中的画布进程匹配规则。
const processPattern = /concurrently|@nestjs[\\/]cli|[\\/]vite(?:\.js)?|[\\/]next[\\/]dist[\\/]bin[\\/]next/;
```

两个 `processPattern` 分别替换 Windows 方法和 Unix 方法中的同名局部常量，不把它们移动到同一作用域。

创建 `apps/vue-frontend/.env.example`：

```env
VITE_API_BASE_URL=http://localhost:32000
VITE_INFINITE_CANVAS_URL=http://localhost:3000
```

删除 `.gitignore` 中已经失效的 `/apps/infinite-canvas/` 规则；子模块自身的依赖和构建产物由其仓库规则管理。

- [ ] **Step 5: 运行配置测试并清理临时文件**

Run:

```powershell
node --test scripts/infinite-canvas-config.rules.test.js
```

Expected: PASS，2 个测试全部通过。

随后用 `apply_patch` 删除 `scripts/infinite-canvas-config.rules.test.js`，并运行：

```powershell
git status --short
```

Expected: 输出中不存在 `scripts/infinite-canvas-config.rules.test.js`。

- [ ] **Step 6: 提交子模块和开发命令**

```powershell
git add .gitmodules infinite-canvas .gitignore package.json scripts/prepare-start-all.mjs apps/vue-frontend/.env.example
git commit -m "feat: restore infinite canvas service"
```

---

### Task 2: 接入 Vue 路由、菜单和全尺寸容器

**Files:**
- Create: `apps/vue-frontend/src/views/canvas/infinite-canvas.vue`
- Modify: `apps/vue-frontend/src/router/index.ts`
- Modify: `apps/vue-frontend/src/layout/side.vue`
- Modify: `apps/vue-frontend/src/layout/home.vue`
- Modify: `apps/vue-frontend/src/env.d.ts`
- Modify: `apps/vue-frontend/src/style.css`
- Temporary test: `apps/vue-frontend/src/views/canvas/infinite-canvas.rules.test.js`

**Interfaces:**
- Consumes: Task 1 提供的 `VITE_INFINITE_CANVAS_URL` 和运行在 `3000` 端口的画布服务。
- Produces: `/canvas` 路由、侧栏“无限画布”菜单和完整加载/超时/重载状态的 `infinite-canvas.vue` 页面。

- [ ] **Step 1: 创建 Vue 接入规则测试**

创建临时文件 `apps/vue-frontend/src/views/canvas/infinite-canvas.rules.test.js`：

```js
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

// 读取可能尚未创建的画布页面，让缺失功能表现为断言失败。
function readOptionalFile(filePath) {
  return existsSync(filePath) ? readFileSync(filePath, "utf8") : "";
}

test("主前端提供无限画布路由和菜单", () => {
  const routerSource = readFileSync("apps/vue-frontend/src/router/index.ts", "utf8");
  const sideSource = readFileSync("apps/vue-frontend/src/layout/side.vue", "utf8");

  assert.match(routerSource, /path: "canvas"/);
  assert.match(routerSource, /meta: \{ fullPage: true \}/);
  assert.match(routerSource, /views\/canvas\/infinite-canvas\.vue/);
  assert.match(sideSource, /index="\/canvas"/);
  assert.match(sideSource, />无限画布</);
});

test("画布容器提供环境地址、加载状态和重载操作", () => {
  const componentSource = readOptionalFile("apps/vue-frontend/src/views/canvas/infinite-canvas.vue");

  assert.match(componentSource, /VITE_INFINITE_CANVAS_URL/);
  assert.match(componentSource, /http:\/\/localhost:3000/);
  assert.match(componentSource, /handleCanvasLoad/);
  assert.match(componentSource, /reloadCanvas/);
  assert.match(componentSource, /<iframe/);
});

test("画布样式铺满内容区且没有使用 gap", () => {
  const styleSource = readFileSync("apps/vue-frontend/src/style.css", "utf8");

  assert.match(styleSource, /\.content-area-full/);
  assert.match(styleSource, /\.canvas-page/);
  assert.doesNotMatch(styleSource, /\bgap\s*:/);
});
```

- [ ] **Step 2: 运行测试并确认因入口缺失而失败**

Run:

```powershell
node --test apps/vue-frontend/src/views/canvas/infinite-canvas.rules.test.js
```

Expected: FAIL，`routerSource` 不包含 `path: "canvas"`。

- [ ] **Step 3: 增加路由、菜单和全尺寸布局标记**

在 `apps/vue-frontend/src/router/index.ts` 的 `children` 中加入：

```ts
{
  path: "canvas",
  name: "canvas",
  component: () => import("../views/canvas/infinite-canvas.vue"),
  meta: { fullPage: true },
},
```

将 `apps/vue-frontend/src/layout/side.vue` 的图标导入改为：

```ts
import { ChatDotRound, EditPen, Setting } from "@element-plus/icons-vue";
```

并在“模型对话”和“连接设置”之间加入：

```vue
<el-menu-item index="/canvas">
  <el-icon><EditPen /></el-icon>
  <span>无限画布</span>
</el-menu-item>
```

将 `apps/vue-frontend/src/layout/home.vue` 的主内容元素改为：

```vue
<main :class="['content-area', { 'content-area-full': $route.meta.fullPage }]">
  <router-view />
</main>
```

- [ ] **Step 4: 实现画布容器的加载、超时和重载状态**

创建 `apps/vue-frontend/src/views/canvas/infinite-canvas.vue`：

```vue
<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { Loading, Refresh, Warning } from "@element-plus/icons-vue";

const canvasUrl = import.meta.env.VITE_INFINITE_CANVAS_URL || "http://localhost:3000";
const canvasState = ref<"loading" | "ready" | "error">("loading");
const canvasKey = ref(0);
let loadingTimer: number | undefined;

// 清除画布加载超时计时器。
function clearCanvasTimer() {
  if (loadingTimer === undefined) return;
  window.clearTimeout(loadingTimer);
  loadingTimer = undefined;
}

// 启动画布加载超时检测，服务未启动时显示可操作提示。
function startCanvasTimer() {
  clearCanvasTimer();
  loadingTimer = window.setTimeout(() => {
    canvasState.value = "error";
  }, 12000);
}

// 处理画布加载成功状态。
function handleCanvasLoad() {
  clearCanvasTimer();
  canvasState.value = "ready";
}

// 处理浏览器报告的画布加载失败状态。
function handleCanvasError() {
  clearCanvasTimer();
  canvasState.value = "error";
}

// 重新创建 iframe 并再次连接画布服务。
function reloadCanvas() {
  canvasState.value = "loading";
  canvasKey.value += 1;
  startCanvasTimer();
}

onMounted(startCanvasTimer);
onBeforeUnmount(clearCanvasTimer);
</script>

<template>
  <section class="canvas-page" aria-label="无限画布工作区">
    <iframe
      :key="canvasKey"
      class="canvas-frame"
      :src="canvasUrl"
      title="无限画布"
      allow="clipboard-read; clipboard-write; fullscreen"
      allowfullscreen
      @load="handleCanvasLoad"
      @error="handleCanvasError"
    />

    <div v-if="canvasState !== 'ready'" class="canvas-status">
      <div class="canvas-status-card" role="status" aria-live="polite">
        <template v-if="canvasState === 'loading'">
          <el-icon class="canvas-status-icon is-loading"><Loading /></el-icon>
          <h1 class="canvas-status-title">正在连接无限画布</h1>
          <p class="canvas-status-copy">{{ canvasUrl }}</p>
        </template>
        <template v-else>
          <el-icon class="canvas-status-icon canvas-status-warning"><Warning /></el-icon>
          <h1 class="canvas-status-title">无限画布服务不可用</h1>
          <p class="canvas-status-copy">请确认已运行 npm run canvas:dev</p>
          <p class="canvas-status-address">{{ canvasUrl }}</p>
          <el-button type="primary" :icon="Refresh" @click="reloadCanvas">重新加载</el-button>
        </template>
      </div>
    </div>
  </section>
</template>
```

在 `apps/vue-frontend/src/env.d.ts` 中加入明确环境类型：

```ts
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_INFINITE_CANVAS_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

- [ ] **Step 5: 增加桌面与移动端画布样式**

在 `apps/vue-frontend/src/style.css` 公共布局区域加入：

```css
.content-area-full { overflow: hidden; padding: 0; }
.canvas-page { position: relative; width: 100%; height: calc(100dvh - 72px); min-height: 560px; overflow: hidden; background: #ece9e2; }
.canvas-frame { display: block; width: 100%; height: 100%; border: 0; background: #fff; }
.canvas-status { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(244, 241, 234, 0.94); }
.canvas-status-card { width: min(420px, 100%); padding: 28px; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); text-align: center; box-shadow: var(--shadow); }
.canvas-status-icon { margin-bottom: 14px; color: var(--accent-dark); font-size: 30px; }
.canvas-status-warning { color: #b54732; }
.canvas-status-title { margin: 0; font-size: 20px; line-height: 1.4; }
.canvas-status-copy { overflow-wrap: anywhere; margin: 10px 0 0; color: var(--muted); font-size: 13px; line-height: 1.6; }
.canvas-status-address { overflow-wrap: anywhere; margin: 6px 0 18px; color: var(--muted); font-size: 12px; line-height: 1.6; }
```

在现有 `@media (max-width: 760px)` 中加入：

```css
.content-area-full { padding: 0; }
.canvas-page { height: calc(100dvh - 131px); min-height: 480px; }
.canvas-status { padding: 16px; }
.canvas-status-card { padding: 22px 18px; }
```

- [ ] **Step 6: 运行规则测试、类型检查并删除临时文件**

Run:

```powershell
node --test apps/vue-frontend/src/views/canvas/infinite-canvas.rules.test.js
npm --prefix apps/vue-frontend exec vue-tsc -- --noEmit -p tsconfig.json
rg -n "\bgap\s*:" apps/vue-frontend/src
```

Expected: 规则测试 PASS；Vue 类型检查退出码为 `0`；`rg` 无输出。

随后用 `apply_patch` 删除 `apps/vue-frontend/src/views/canvas/infinite-canvas.rules.test.js`，再运行：

```powershell
git status --short
```

Expected: 输出中不存在任何 `infinite-canvas.rules.test.js`。

- [ ] **Step 7: 提交 Vue 画布入口**

```powershell
git add apps/vue-frontend/src/router/index.ts apps/vue-frontend/src/layout/side.vue apps/vue-frontend/src/layout/home.vue apps/vue-frontend/src/views/canvas/infinite-canvas.vue apps/vue-frontend/src/env.d.ts apps/vue-frontend/src/style.css
git commit -m "feat: add infinite canvas workspace"
```

---

### Task 3: 更新说明并完成真实运行验证

**Files:**
- Modify: `README.md`
- Modify: `apps/vue-frontend/README.md`
- Verify: `package.json`
- Verify: `scripts/prepare-start-all.mjs`
- Verify: `apps/vue-frontend/src/**/*`
- Verify: `infinite-canvas/**/*`（只读，不修改上游）

**Interfaces:**
- Consumes: Task 1 的统一命令和 Task 2 的 `/canvas` 页面。
- Produces: 可复现的安装/启动文档、通过类型检查和桌面/移动端浏览器验证的无限画布入口。

- [ ] **Step 1: 更新根目录使用说明**

在 `README.md` 中完成以下确定性修改：

```text
1. 项目目录树增加 “infinite-canvas/  上游无限画布 Git 子模块”。
2. 第一次运行前增加 “git submodule update --init --recursive”。
3. 说明 npm run install:all 会安装后端、Vue 和无限画布依赖。
4. 说明 npm run start:all 会同时启动三个服务。
5. 常用地址增加 “无限画布：http://localhost:3000” 和 “主应用画布入口：http://localhost:5173/#/canvas”。
6. 单独启动增加 “npm run canvas:dev”。
7. Vue 环境变量示例增加 “VITE_INFINITE_CANVAS_URL=http://localhost:3000”。
```

在 `apps/vue-frontend/README.md` 中补充 `/canvas` 路由、`VITE_INFINITE_CANVAS_URL` 缺省值，以及先执行 `npm run canvas:dev` 的说明。

- [ ] **Step 2: 安装三个项目依赖并检查子模块状态**

Run:

```powershell
git submodule status
npm run install:all
```

Expected: 子模块状态行以空格开头并显示固定提交；三个项目依赖安装完成。若本机 npm 镜像不可用且已安装 `cnpm`，改运行 `npm run install:all:cnpm`。

- [ ] **Step 3: 运行最终静态验证**

Run:

```powershell
npm run typecheck
npm --prefix apps/vue-frontend exec vue-tsc -- --noEmit -p tsconfig.json
node -e "const packageJson=require('./infinite-canvas/package.json'); if (!packageJson.scripts?.dev) process.exit(1)"
rg -n "\bgap\s*:" apps/vue-frontend/src
rg --files | rg "infinite-canvas.*rules\.test\.js$"
```

Expected: 两个类型检查和上游脚本检查退出码均为 `0`；两个 `rg` 命令均无输出。不得运行 `npm run build`。

- [ ] **Step 4: 启动完整开发环境**

Run:

```powershell
npm run start:all
```

Expected: `3000`、`32000`、`5173` 均开始监听，Vue 地址为 `http://127.0.0.1:5173/#/canvas`。保持开发服务运行，供用户直接试用。

- [ ] **Step 5: 使用真实浏览器验证桌面和移动端**

在 Playwright 中依次验证：

```text
桌面 1440×900：
- 打开 http://127.0.0.1:5173/#/canvas。
- 左侧“无限画布”菜单处于激活状态。
- iframe 铺满顶部栏和侧栏之外的内容区域，没有横向滚动条。
- 加载层最终消失，iframe 内呈现真实画布，不是空白区域。
- 点击“模型对话”和“无限画布”可往返切换。

移动端 390×844：
- 菜单变为顶部横向三项且文字完整，无重叠和溢出。
- 画布区域高度至少 480px，可在 iframe 内操作。
- 页面本身没有横向滚动条。

失败状态：
- 暂停画布服务后重新加载 /canvas。
- 12 秒后显示服务地址、npm run canvas:dev 和“重新加载”按钮。
- 恢复画布服务并点击“重新加载”，加载层消失并重新显示画布。
```

如 Playwright 生成截图或 `.playwright-cli/` 调试文件，验证后立即删除；不要保留测试产物。

- [ ] **Step 6: 检查变更范围并提交文档**

Run:

```powershell
git diff --check
git status --short
```

Expected: `git diff --check` 无错误；状态中不存在临时规则测试、截图或浏览器调试文件，且用户原有无关修改仍然保留。

```powershell
git add README.md apps/vue-frontend/README.md
git commit -m "docs: document infinite canvas workflow"
```

