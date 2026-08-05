# LangChain Vue Frontend

这是 LangChain Nest Demo 的独立 Vue 3 + Vite 前端，构建后的 `dist` 目录可以作为 Electron 的静态页面加载。

## 开发

先启动上级目录的 NestJS 服务端：

```powershell
cd "D:\实验项目\langchain-next-demo"
npm run start:dev
```

再启动 Vue 前端：

```powershell
cd "D:\实验项目\langchain-next-demo\vue-frontend"
npm install
npm run dev
```

开发地址默认是 <http://localhost:5173>，接口通过 Vite 代理到 `http://localhost:32000`。

## 构建普通静态文件

```powershell
npm run build
```

构建结果在当前项目的 `dist`。

## 构建到指定 Electron 项目

Electron 项目：

```text
https://gitee.com/kuxiao-smile/exe-demo/tree/master_copy/exe
```

本地目录：

```text
D:\实验项目\exe-demo\exe
```

直接执行：

```powershell
npm run build:electron
```

该命令会清空并重新生成 Electron 项目中的 `vue-dist`：

```text
D:\实验项目\exe-demo\exe\vue-dist
```

Electron 的 `main.js` 在生产环境会加载 `vue-dist/index.html`。默认请求 `http://localhost:32000` 的 NestJS 接口；如果后端地址不同，构建前设置 `VITE_API_BASE_URL`。

页面填写的 API Key 只保存在当前页面内存中，不会写入浏览器存储。
