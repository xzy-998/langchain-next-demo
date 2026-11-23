# 动漫模型连接弹窗样式优化实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 统一动漫工坊模型连接弹窗的视觉层级与窄屏布局，并保留现有配置行为。

**Architecture:** 继续使用现有 Vue 单文件组件与 Element Plus 弹窗。表单相关样式留在动漫页面，弹窗壳、标题区、滚动区与底部操作区样式留在弹窗组件；复用现有主题变量，不增加依赖。

**Tech Stack:** Vue 3、Element Plus、项目现有 CSS 变量、Vite。

**Spec:** `docs/superpowers/specs/2026-11-17-anime-model-connection-dialog-design.md`

## Global Constraints

- 不改接口、模型获取、自动保存、密钥加密或弹窗开关逻辑。
- 沿用现有 Vue、Element Plus 与 CSS 变量，不新增依赖或跨页面公共组件。
- 遵循项目样式约定，不使用 `gap`、`row-gap`、`column-gap`。
- 保持桌面双列表单，窄屏改为单列。

## Review Focus

- 桌面弹窗：标题、状态和表单的层级清楚，内容不溢出。
- 窄屏弹窗：表单、底部说明可滚动访问，按钮不被挤出视口。
- 长模型名和接口返回提示：文字换行后不覆盖相邻控件。
- 模型获取中、成功、警告、失败状态：保留语义色与可读提示。
- 键盘操作：输入控件和按钮的焦点状态仍清晰可见。

---

### Task 1: 优化模型连接弹窗样式

**Files:**
- Modify: `apps/vue-frontend/src/views/anime/index.vue`（连接表单及辅助提示样式）
- Modify: `apps/vue-frontend/src/views/anime/components/model-connection-dialog.vue`（弹窗外壳、标题、滚动区、底部和窄屏样式）

**Interfaces:**
- Consumes: 现有 `.connection-form`、`.connection-grid`、`.model-row`、`.model-fetch`、`.connection-meta`、`.connection-footer` 类及 `--surface`、`--line`、`--accent`、`--muted` 等主题变量。
- Produces: 仅 CSS 视觉和响应式调整；模板绑定、组件暴露方法和业务状态保持原样。

- [x] 微调表单标题、配置状态、字段间距、模型选择/获取组合、提示与底部信息的视觉层级；桌面维持双列，窄屏单列且确保模型控件可读。
- [x] 微调弹窗头部、内容滚动区、底部操作区和移动断点，保证长内容可访问，保留现有焦点样式。
- [x] 运行 `npx vue-tsc --noEmit`（在 `apps/vue-frontend` 目录），确认类型检查通过；此任务不生成生产构建。
- [x] 启动现有 Vite 开发预览，检查桌面及窄屏的布局、滚动、获取按钮和加载/成功/错误提示；确认连接弹窗仍能正常打开与关闭。
