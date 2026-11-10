# 逐帧动漫工坊前端

本项目是独立的 Vue 3 动漫前端，直接渲染逐帧动漫工坊，不包含 AI 会话页面、路由外壳和全局会话状态。

## 启动

先在仓库根目录启动动漫后端：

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

访问 `http://127.0.0.1:33200/`。开发环境的 `/api` 请求会自动代理到 `http://127.0.0.1:32200`。不要使用 `517` 开头的端口。

## 构建

```powershell
npm run build
npm run preview
```

生产文件输出到本目录的 `dist/`。

## 环境变量

复制本目录的 `.env.example` 为 `.env`：

```env
VITE_API_BASE_URL=http://127.0.0.1:32200
```

- `VITE_API_BASE_URL`：生产环境的动漫后端地址。
