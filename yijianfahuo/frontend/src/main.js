import { createApp } from "vue";
import ElementPlus from "element-plus";
import "element-plus/dist/index.css";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import * as ElementPlusIconsVue from "@element-plus/icons-vue";
import App from "./App.vue";
import router from "./router";
import "./style.css";

const url = new URL(window.location.href);
const tokenParam = url.searchParams.get("token");
if (tokenParam) {
  try {
    localStorage.setItem("access_token", tokenParam);
  } catch {}
}

const embedded = url.searchParams.get("embedded") === "1";
if (embedded) {
  try {
    document.documentElement.dataset.embedded = "1";
  } catch {}
  try {
    document.body.dataset.embedded = "1";
  } catch {}
}

const app = createApp(App);
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}
app.use(router);
app.use(ElementPlus, { locale: zhCn });
app.mount("#app");
