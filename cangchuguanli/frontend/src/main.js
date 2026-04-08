import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import App from './App.vue'
import router from './router'

const url = new URL(window.location.href)
const tokenParam = url.searchParams.get('token')
if (tokenParam) {
  try {
    localStorage.setItem('access_token', tokenParam)
  } catch {}
}

const app = createApp(App)
app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })
app.mount('#app')
