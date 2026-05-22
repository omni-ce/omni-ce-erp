import { createRouter, createWebHistory } from "vue-router";

import globalRouters from "@/routers/global";

const routes = [...globalRouters];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    ...routes,
    {
      path: "/:pathMatch(.*)*",
      component: () => import("@/views/error/Error404.vue"),
    },
  ],
});

export default router;
