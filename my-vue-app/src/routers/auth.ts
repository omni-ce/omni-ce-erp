import AuthLayout from "@/components/layout/AuthLayout.vue";

const routers = [
  {
    path: "/",
    component: AuthLayout,
    children: [
      {
        path: "",
        redirect: "/login",
      },
      {
        path: "login",
        component: () => import("@/views/auth/Login.vue"),
      },
      {
        path: "register",
        component: () => import("@/views/auth/Register.vue"),
      },
      {
        path: "forgot-password",
        component: () => import("@/views/auth/ForgotPassword.vue"),
      },
      {
        path: "reset-password",
        component: () => import("@/views/auth/ResetPassword.vue"),
      },
    ],
  },
  {
    path: "/select-role",
    component: () => import("@/views/auth/SelectRole.vue"),
  },
];

export default routers;
