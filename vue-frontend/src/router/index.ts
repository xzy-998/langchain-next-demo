import { createRouter, createWebHashHistory } from "vue-router";

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: "/",
      component: () => import("../layout/home.vue"),
      children: [
        { path: "", redirect: "/chat" },
        { path: "chat", name: "chat", component: () => import("../views/chat/index.vue") },
        { path: "settings", name: "settings", component: () => import("../views/settings/index.vue") },
      ],
    },
  ],
});

export default router;
