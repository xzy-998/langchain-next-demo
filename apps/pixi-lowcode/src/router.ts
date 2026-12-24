/**
 * 路由配置：首页项目库与编辑器两个页面，使用 hash 模式便于静态托管与离线打开。
 */

import { createRouter, createWebHashHistory } from 'vue-router';
import HomeView from './views/HomeView.vue';
import EditorView from './views/EditorView.vue';

export const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/editor/:id', name: 'editor', component: EditorView, props: true },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
});
