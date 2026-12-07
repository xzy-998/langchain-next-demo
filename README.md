# 逐帧动漫工坊

本分支是独立的 Vue 3 + NestJS + Electron 动漫制作应用，不再提供 AI 会话工作台入口。后端只注册逐帧动漫接口，前端直接渲染动漫工坊。

## 项目目录

```text
anime-frame-studio/
├─ src/                         NestJS 动漫后端
├─ apps/
│  ├─ vue-frontend/             独立 Vue 3 动漫前端
│  └─ electron/                 Electron 启动与打包基础设施
├─ scripts/                     动漫启动脚本
├─ package.json                 根目录命令
└─ .env.example                 后端环境变量示例
```

## 环境要求

- Node.js `22.12` 或更高版本。
- npm；依赖安装与启动统一使用 npm 命令。
- 导出 MP4、导入本地视频或配乐时默认使用项目内 `ffmpeg-static` 依赖；也可通过 `ANIME_FFMPEG_PATH` 指定其他 FFmpeg 可执行文件。

## 第一次运行

```powershell
npm run install:all
npm run electron
```

也可以浏览器运行：

```powershell
npm run anime
```

- 动漫后端：`http://127.0.0.1:32200`
- 动漫接口文档：`http://127.0.0.1:32200/api-docs`
- 动漫前端：`http://127.0.0.1:33200/`

`npm run electron` 会启动同一组前后端，确认可访问后由 Electron 打开独立前端根地址。退出 Electron 或按 `Ctrl+C` 会结束本次启动的前后端；任一进程异常退出时也会清理其余进程。

## 常用命令

| 命令 | 作用 |
| --- | --- |
| `npm run install:all` | 安装根项目、动漫前端和 Electron 依赖 |
| `npm run anime` | 浏览器启动逐帧动漫工坊 |
| `npm run electron` | 启动动漫前后端并用 Electron 打开 |
| `npm run electron:ui` | 打开 Electron 可视化工作台 |
| `npm run build` | 准备安装包产物：编译前端与后端，不打包 |
| `npm run build:win` | 一键构建并打包普通 Windows 安装包（64 位） |
| `npm run build:win7` | 一键构建并打包 Win7 安装包；追加 `-- --arch=ia32` 生成 32 位 |
| `npm --prefix apps/vue-frontend run build` | 执行前端类型检查并构建 |
| `node node_modules/@nestjs/cli/bin/nest.js build` | 构建动漫后端 |

## 在工作台生成独立安装包

从源码打开工作台，在左侧「打包模式」选择「内置 NestJS」即可自动选中本仓库。构建与打包、普通流水线和 Win7 流水线共用该模式，生成前可确认安装包版本。安装包包含动漫页面、NestJS 和 FFmpeg，应用打开时启动本机后端，退出时停止后端。切回「普通」后恢复原来的项目选择和打包流程。

普通 Windows 包走「一键流水线」。Win7 包走「Win7 一键流水线」，可选 64 位或 32 位，产物分别保存。
Win7 目标电脑需安装 KB4474419（SHA-256）和 KB2999226（通用 C 运行库）。

## 环境变量

将根目录 `.env.example` 复制为 `.env`：

```env
PORT=32200
# ANIME_FFMPEG_PATH=C:/tools/ffmpeg/bin/ffmpeg.exe
# ANIME_OUTPUT_DIR=D:/动漫产物
# ANIME_SETTINGS_DIR=
```

产物默认存放在 `output/anime`，开发版以项目根目录为基准，安装版以 EXE 所在目录为基准。两种方式都可以在对应目录的 `.env.local` 设置 `ANIME_OUTPUT_DIR`，重启后生效。开发版的 `output/` 和 `.env.local` 已被 Git 忽略。

前端生产环境地址位于 `apps/vue-frontend/.env`：

```env
VITE_API_BASE_URL=http://127.0.0.1:32200
```

不要把 API Key 写入仓库文件。新片段按剧情生成逐帧 HTML，经本机 Chromium 浏览器渲染为 PNG 后自动合成 MP4。模型连接保存为本机 AES-256-GCM 加密文件。

## 操作文档

- [逐帧动漫工坊说明](docs/anime-studio.md)
- [Electron 基础设施说明](apps/electron/README.md)
- [Electron 二次接入与功能说明](apps/electron/ELECTRON_GUIDE.md)

## 支持作者

如果这个工具对你有帮助，可以自愿打赏，支持后续维护与功能完善。

| 支付宝 | 微信 |
| :---: | :---: |
| <img src="./apps/electron/vue3-frontend/src/assets/donation/alipay-reward.jpg" alt="支付宝打赏二维码" width="300" /> | <img src="./apps/electron/vue3-frontend/src/assets/donation/wechat-reward.jpg" alt="微信打赏二维码" width="300" /> |
