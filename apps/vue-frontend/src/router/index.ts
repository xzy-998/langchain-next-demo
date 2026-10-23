import { createRouter, createWebHashHistory } from "vue-router";
import { isElectron } from "../lib/runtime";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: "/", redirect: "/chat" },
    { path: "/chat", name: "chat", meta: { title: "会话" }, component: () => import("../views/chat/index.vue") },
    { path: "/dashboard", name: "dashboard", meta: { title: "仪表盘" }, component: () => import("../views/dashboard/index.vue") },
    { path: "/plugins", name: "plugins", meta: { title: "插件" }, component: () => import("../views/plugins/index.vue") },
    { path: "/skills", name: "skills", meta: { title: "技能" }, component: () => import("../views/skills/index.vue") },
    { path: "/automations", name: "automations", meta: { title: "自动化" }, component: () => import("../views/automations/index.vue") },
    { path: "/workflows", name: "workflows", meta: { title: "AI 协作工作流" }, component: () => import("../views/workflows/index.vue") },
    { path: "/model", name: "model", meta: { title: "模型配置" }, component: () => import("../views/model/index.vue") },
    { path: "/settings", name: "settings", meta: { title: "设置" }, component: () => import("../views/settings/index.vue") },
    { path: "/:pathMatch(.*)*", redirect: "/chat" },
  ],
});

router.beforeEach((to) => {
  if (!isElectron && to.name === "automations") return { name: "chat" };
  return true;
});

export default router;
