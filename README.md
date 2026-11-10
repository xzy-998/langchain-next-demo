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
- 导出 MP4、导入本地视频或配乐时需要系统 `PATH` 中可用的 FFmpeg，也可通过 `ANIME_FFMPEG_PATH` 指定。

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
| `npm --prefix apps/vue-frontend run build` | 执行前端类型检查并构建 |
| `node node_modules/@nestjs/cli/bin/nest.js build` | 构建动漫后端 |

## 环境变量

将根目录 `.env.example` 复制为 `.env`：

```env
PORT=32200
# ANIME_FFMPEG_PATH=C:/tools/ffmpeg/bin/ffmpeg.exe
# ANIME_OUTPUT_DIR=
```

前端生产环境地址位于 `apps/vue-frontend/.env`：

```env
VITE_API_BASE_URL=http://127.0.0.1:32200
```

不要把 API Key 写入仓库文件。文字模型和图片模型连接在动漫工坊内填写，仅保存在当前页面内存中。

## 操作文档

- [逐帧动漫工坊说明](docs/anime-studio.md)
- [Electron 基础设施说明](apps/electron/README.md)
- [Electron 二次接入与功能说明](apps/electron/ELECTRON_GUIDE.md)

## 支持作者

如果这个工具对你有帮助，可以自愿打赏，支持后续维护与功能完善。

| 支付宝 | 微信 |
| :---: | :---: |
| <img src="./apps/electron/vue3-frontend/src/assets/donation/alipay-reward.jpg" alt="支付宝打赏二维码" width="300" /> | <img src="./apps/electron/vue3-frontend/src/assets/donation/wechat-reward.jpg" alt="微信打赏二维码" width="300" /> |
