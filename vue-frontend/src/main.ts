import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import app from "./App.vue";
import router from "./router";
import "./style.css";

// 创建 Vue 应用并挂载到页面根节点
const vueApp = createApp(app);
vueApp.use(createPinia());
vueApp.use(ElementPlus);
vueApp.use(router);
vueApp.mount("#app");
