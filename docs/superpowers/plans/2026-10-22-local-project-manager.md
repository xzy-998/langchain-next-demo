# 本机项目管理 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans。用户已明确授权本会话直接实现，不转交任务、不使用子代理、不提交、不推送。

**Goal:** 在独立分支交付可扫描、管理、运行和部署本机项目的 Electron 工具。
**Architecture:** Vue 3 负责交互，专用 Electron 主进程入口通过受限 IPC 连接项目目录、Git、Node、Docker、Nginx 服务，复用现有 PTY 实现。移除新分支的聊天专用应用，保留仍被复用的原工具基础模块。
**Tech Stack:** 当前锁文件中的 Electron、Vue 3、TypeScript、node-pty、xterm、npm，Node 内置文件、进程、HTTP API。
**Spec:** docs/superpowers/specs/2026-10-22-local-project-manager-design.md

## Global Constraints

- 仅 codex/local-project-manager worktree；原目录保持 master。
- 不提交、不推送，不操作既有项目的 Git 状态与部署。
- Vue 数据使用 ref，禁止 gap；中文用途注释；保留错误及资源清理。
- 不升级依赖或重建锁文件，不默认打包；仅测试项目执行部署必要构建。
- 所有测试提交只在本轮新建的演示仓库中执行。

## Review Focus

1. 中文和空格文件名、重命名、未跟踪文件：Git 返回结构正确、路径参数不经 shell 拼接。
2. 目录符号链接和无权限目录：不越界读取、不中断整个扫描。
3. 快速切换项目和并发任务：结果不写入另一项目、进程按项目隔离。
4. 本地静态服务目录穿越和不存在路径：拒绝越界、SPA 回退只用于页面路由。
5. Nginx 无效配置、模型失败、工具缺失：错误可见，不能写入或重载未校验配置。

### Task 1: 项目清单与 Git 服务

**Files:** 新建 apps/electron/project-manager/{projects,git,process}.js 及 manager.test.js。
**Interfaces:** inspectProject(root) => 项目信息；scanProjects(roots,{signal,onProgress,onProject}) => 清单；readGit(root,{skip}) => 状态与历史；readDiff(root,{file,staged,commit}) => 文本；runGit(root,{action,file,message}) => 结果。

- [x] 测试：创建临时中文项目、node_modules、嵌套子项目和链接；发现有效项目且跳过依赖及链接。
- [x] 先执行 node --test apps/electron/project-manager/manager.test.js 观察失败。
- [x] 实现异步扫描、固定磁盘枚举、可取消事件、用户数据清单保存和隐藏。
- [x] 实现 Git porcelain -z 解析、暂存/未暂存/未跟踪 diff、分页历史、指定提交详情和操作白名单。
- [x] 运行测试，验证未初始化提交仓库、非 Git 项目、重命名与中文路径。

### Task 2: Node 任务和本机/Docker 部署

**Files:** 新建 apps/electron/project-manager/{tasks,deployment,docker}.js；扩展 manager.test.js。
**Interfaces:** createTaskManager({onEvent}) => {start,stop,list,dispose}；createStaticDeployment(root,options) => {url,close}；dockerOperation(root,request) => 任务参数。

- [x] 测试：真实 Node 任务输出与停止；静态 HTTP、SPA 页面与路径穿越；缺失 Docker 显示实际错误。
- [x] 执行失败测试，随后实现按锁文件选择包管理器、真实 script 运行、任务日志和进程树清理。
- [x] 实现静态产物端口监听、启停与状态；Node 服务实际脚本及端口环境配置。
- [x] 实现 Docker 环境检查、Dockerfile/Compose 路径检查、镜像构建、容器启停、状态及日志；资源名称按项目隔离。
- [x] 测试通过后，缺失配置的预览生成与专用托管目录写入由显式部署动作触发。

### Task 3: 智能 Nginx

**Files:** 新建 apps/electron/project-manager/nginx.js；扩展 manager.test.js。
**Interfaces:** generateNginx(request,modelSettings) => {config,explanation}；checkNginx(request) => 校验结果；applyNginx(request) => 备份及写入信息。

- [x] 测试：缺失关键参数、错误模型响应、语法失败、备份与回滚；失败不执行 reload。
- [x] 通过兼容模型接口进行专用结构化生成；只允许返回配置，不执行模型命令；Key 留主进程加密保存。
- [x] 实现完整 nginx.conf 预览、编辑、导出、真实 -t 校验、备份写入与显式 reload。
- [x] 用独立测试配置验证文件内容变更后必须重新校验。

### Task 4: 专用桌面入口与界面

**Files:** 新建 apps/electron/project-manager/{main,preload,ipc,launcher}.js；新建 vue3-frontend/src/views/project-manager.vue 及 components/project-manager/ 专用组件；修改 App.vue、package.json、README 和启动入口；删除聊天专用文件及依赖引用。
**Interfaces:** window.projectManager.invoke(action,payload) 与 onEvent(listener)；主进程严格校验可信 sender、项目路径和 action。

- [x] 复用受限终端服务；用户数据独立持久化；关闭时清理所有新建资源。
- [x] 完成项目侧栏、扫描控制、概览、Git 改动与历史、Node 任务、Docker、Nginx、环境设置及底部多终端。
- [x] 用异步组件按需加载各面板；每次异步请求绑定当前项目，防止切换污染。
- [x] 新分支删除聊天前后端和对应根命令、依赖；将根 start/dev/electron:ui 指向项目管理入口；保留锁文件增量同步。
- [x] 使用当前本地 vue-tsc 检查界面；Electron 实际加载，检查 IPC、控制台和真实终端。

### Task 5: Vue 3 演示与部署验收

**Files:** 新建 examples/manager-vue3-demo；新增交付与实测说明。

- [x] 创建 Vue 3 项目和独立测试 Git 仓库；使用现有版本及 npm 安装，生成两次测试提交与工作区改动。
- [x] 从管理服务扫描并识别演示项目，读取历史、diff、执行构建、启动本机部署，HTTP 检查首页和 SPA 路由。
- [x] Docker/Nginx 存在时做真实部署或语法检查；缺失时记录命令证据，不报告成功。
- [x] 检查新界面无聊天入口、无 gap、新方法有中文用途注释；检查原 master 分支和已有改动保持不变。
- [x] 清理本轮临时脚本、服务和产物，保留交付代码、演示项目和验证说明。

所有勾选表示实现或按环境完成核对；Docker、Nginx 和真实模型的实机限制见同目录 progress 记录，不代表这些实机验证通过。
