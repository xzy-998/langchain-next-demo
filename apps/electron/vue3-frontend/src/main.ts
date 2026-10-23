import { createApp } from "vue";
import App from "./App.vue";
import "./manager.css";

// 挂载界面前沿用主进程传入的主题，不依赖开发服务端口保存选择。
document.documentElement.dataset.theme = window.projectManager?.theme || 'light';
const app = createApp(App);
app.mount("#app");
