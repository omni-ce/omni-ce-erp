import { createApp } from "vue";

import "@/styles/global.css";
import "@/styles/arcadia.css";

import App from "@/App.vue";
import routers from "@/routers";

createApp(App).use(routers).mount("#app");
