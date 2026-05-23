import PublicLayout from "@/components/layout/PublicLayout.vue";

const routers = [
  {
    path: "/login",
    component: PublicLayout,
    children: [
      {
        path: "",
        component: () => import("@/views/public/Landing.vue"),
      },
    ],
  },
];

export default routers;
