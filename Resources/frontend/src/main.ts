import { createApp } from 'vue';
import App from './App.vue';
import { createPinia } from 'pinia';
import router from './router';
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import './style.css';

const url = new URL(window.location.href);
const tokenParam = url.searchParams.get('token');
if (tokenParam) {
  try {
    localStorage.setItem('access_token', tokenParam);
  } catch {}
}

const app = createApp(App);

app.use(createPinia());
app.use(router);
app.use(ElementPlus);

for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

app.mount('#app');
