# Vue 3 网页前端

本项目是主仓库的 Vue 3 网页客户端，提供聊天、设置和画布入口。

## 启动

先在仓库根目录启动后端：

```powershell
# 首次先在仓库根目录执行 npm install
node node_modules/@nestjs/cli/bin/nest.js start --watch
```

再启动前端：

```powershell
cd apps/vue-frontend
npm install
npm run dev
```

访问 `http://localhost:33000`。开发环境的 `/api` 请求会自动代理到 `http://localhost:32000`。不要使用 `517` 开头的端口。

## 构建

```powershell
npm run build
npm run preview
```

生产文件输出到本目录的 `dist/`。

## 环境变量

复制本目录的 `.env.example` 为 `.env`：

```env
VITE_API_BASE_URL=http://localhost:32000
```

- `VITE_API_BASE_URL`：生产环境的后端地址。

## Electron 说明

需要把本项目或其他前端生成 EXE 时，请在 Electron 工具中选择前端项目，具体参见 [Electron 操作说明](../electron/README.md) 和 [Electron 使用与功能说明](../electron/ELECTRON_GUIDE.md)。
