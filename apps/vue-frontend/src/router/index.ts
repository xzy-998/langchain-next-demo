import { createRouter, createWebHashHistory } from "vue-router";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/chat" },
    { path: "/chat", name: "chat", meta: { title: "会话" }, component: () => import("../views/chat/index.vue") },
    { path: "/dashboard", name: "dashboard", meta: { title: "仪表盘" }, component: () => import("../views/dashboard/index.vue") },
    { path: "/plugins", name: "plugins", meta: { title: "插件" }, component: () => import("../views/plugins/index.vue") },
    { path: "/skills", name: "skills", meta: { title: "技能" }, component: () => import("../views/skills/index.vue") },
    { path: "/automations", name: "automations", meta: { title: "自动化" }, component: () => import("../views/automations/index.vue") },
    { path: "/code-review", name: "code-review", meta: { title: "代码对比" }, component: () => import("../views/code-review/index.vue") },
    { path: "/workflows", name: "workflows", meta: { title: "AI 协作工作流" }, component: () => import("../views/workflows/index.vue") },
    { path: "/model", name: "model", meta: { title: "模型配置" }, component: () => import("../views/model/index.vue") },
    // 训练场只在开发环境注册路由，生产构建不暴露入口也不加载页面模块。
    ...(import.meta.env.DEV ? [{ path: "/training", name: "training", meta: { title: "训练场", devOnly: true }, component: () => import("../views/training/index.vue") }] : []),
    { path: "/settings", name: "settings", meta: { title: "设置" }, component: () => import("../views/settings/index.vue") },
    { path: "/:pathMatch(.*)*", redirect: "/chat" },
  ],
});

const pendingDeepLinks: string[] = [];
let deepLinkHandler: ((token: string) => void) | null = null;

// 把路由中捕获的深度链接令牌交给页面处理；页面尚未挂载时先排队等待。
function dispatchDeepLinkToken(token: string) {
  if (deepLinkHandler) deepLinkHandler(token);
  else pendingDeepLinks.push(token);
}

// 页面挂载后注册深度链接处理器，并补发路由跳转期间暂存的令牌。
export function registerDeepLinkHandler(handler: (token: string) => void) {
  deepLinkHandler = handler;
  for (const token of pendingDeepLinks.splice(0)) handler(token);
  return () => {
    if (deepLinkHandler === handler) deepLinkHandler = null;
  };
}

// 深度链接直接去掉 dl 查询参数再进入会话页，避免刷新重复导入和路由视图重建。
router.beforeEach((to) => {
  // 训练场路由仅在开发环境可访问，生产构建即使手输地址也回到会话页。
  if (to.meta.devOnly && !import.meta.env.DEV) return { path: "/chat" };
  const raw = Array.isArray(to.query.dl) ? to.query.dl[0] : to.query.dl;
  if (typeof raw !== "string" || !raw) return true;
  dispatchDeepLinkToken(raw);
  const query = { ...to.query };
  delete query.dl;
  return { path: to.path === "/" ? "/chat" : to.path, query, hash: to.hash, replace: true };
});

export default router;
