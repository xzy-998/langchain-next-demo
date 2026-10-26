import { createApp } from "vue";
import "element-plus/es/components/message/style/css";
import "element-plus/es/components/message-box/style/css";
import "./utils/message-box";
import App from "./App.vue";
import "./style.css";
import { useTheme } from "./composables/use-theme";
import { installErrorFeedback } from "./utils/error-feedback";

const app = createApp(App);
installErrorFeedback(app);
const { loadTheme } = useTheme();
loadTheme();
app.mount("#app");

// 通知主进程页面已经完成首帧准备。
function notifyRendererReady() {
  window.versions?.notifyRendererReady?.();
}

if (typeof requestAnimationFrame === "function") {
  requestAnimationFrame(() => requestAnimationFrame(notifyRendererReady));
} else {
  notifyRendererReady();
}
