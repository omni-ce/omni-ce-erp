import { createRouter, createWebHistory } from "vue-router";

import globalRouters from "@/routers/global";
import authRouters from "@/routers/auth";

const routes = [...globalRouters, ...authRouters];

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
