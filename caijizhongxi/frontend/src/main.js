import { createApp } from "vue";
import { createPinia } from "pinia";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";

import App from "./App.vue";
import router from "./router";
import "./styles/global.css";

const url = new URL(window.location.href);
const tokenParam = url.searchParams.get("token");
if (tokenParam) {
  try {
    localStorage.setItem("access_token", tokenParam);
  } catch {}
}

createApp(App).use(createPinia()).use(router).use(ElementPlus).mount("#app");

