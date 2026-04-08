import axios from 'axios'
import { ElMessage } from 'element-plus'
import router from '../router'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
})

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

request.interceptors.response.use(
  (res) => {
    if (res.config.responseType === 'blob') return res
    const { data } = res
    if (data && typeof data.code !== 'undefined' && data.code !== 200) {
      ElMessage.error(data.message || '请求失败')
      return Promise.reject(data)
    }
    return data
  },
  async (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user')
      const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || 'http://127.0.0.1:8000/logins')
      const redirect = encodeURIComponent(window.location.href)
      window.location.href = `${portalLogin}?redirect=${redirect}`
    }
    ElMessage.error(err.response?.data?.message || err.message || '网络错误')
    return Promise.reject(err)
  }
)

export default request
