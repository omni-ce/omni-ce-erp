const routers = [
  {
    path: "/",
    component: () => import("@/views/public/Landing.vue"),
    meta: {
      layout: "empty",
    },
  },
];

export default routers;
