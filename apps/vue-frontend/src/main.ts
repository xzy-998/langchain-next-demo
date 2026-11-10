import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import app from "./App.vue";
import "./style.css";
import { applyRuntimeDataset } from "./lib/runtime";

// 标记当前运行环境，供 Electron 注入能力与基础样式识别。
applyRuntimeDataset();

// 创建独立动漫应用并挂载到页面根节点。
const vueApp = createApp(app);
vueApp.use(ElementPlus);
void vueApp.mount("#app");
