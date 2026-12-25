/**
 * 路由配置：首页项目库与编辑器两个页面，使用 hash 模式便于静态托管与离线打开。
 */

import { createRouter, createWebHashHistory } from 'vue-router';
import HomeView from './views/HomeView.vue';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    // 编辑器按需加载：首页无需提前下载 PixiJS、编辑器与播放器代码
    { path: '/editor/:id', name: 'editor', component: () => import('./views/EditorView.vue'), props: true },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  /** 返回首页时恢复浏览器记录的滚动位置；带锚点的定位由首页在项目列表加载完成后自行处理 */
  scrollBehavior(to, _from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.hash) return false;
    return { top: 0 };
  },
});
