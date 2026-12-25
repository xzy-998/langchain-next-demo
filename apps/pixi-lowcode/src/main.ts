/**
 * 应用入口：初始化本地存储后端（桌面端 / 开发服务文件存储或浏览器存储），再挂载 Pinia、路由与全局样式。
 */

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import { initStorage } from './lib/storage';
import { router } from './router';
import './styles/app.css';

/** 先初始化存储读取我的模板/我的组件，再挂载应用，避免首屏读取到未加载的空缓存 */
async function bootstrap(): Promise<void> {
  await initStorage();
  const app = createApp(App);
  app.use(createPinia());
  app.use(router);
  app.mount('#app');
}

void bootstrap();
