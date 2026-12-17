import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import app from "./App.vue";
import router from "./router";
import "./style.css";
import "./chat.css";
import "./workspace.css";
import "./conversation-polish.css";
import { applyRuntimeDataset } from "./lib/runtime";
import { initializeChatCache } from "./lib/chat-cache";

applyRuntimeDataset();

// 创建 Vue 应用并挂载到页面根节点
const vueApp = createApp(app);
vueApp.use(createPinia());
vueApp.use(ElementPlus);
vueApp.use(router);
// 先读取本地缓存再创建页面中的聊天存储，避免空会话覆盖异步恢复的历史。
void Promise.all([router.isReady(), initializeChatCache()]).then(() => vueApp.mount("#app"));
