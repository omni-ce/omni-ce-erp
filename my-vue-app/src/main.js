import { createApp } from "vue";
import { createPinia } from "pinia";

import "@/styles/global.css";
import "@/styles/arcadia.css";

import App from "@/App.vue";
import routers from "@/routers";

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(routers);
app.mount("#app");
