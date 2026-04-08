import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as apiLogin, getProfile } from '../api/auth'

export const useUserStore = defineStore('user', () => {
  const user = ref(JSON.parse(localStorage.getItem('user') || 'null'))
  const accessToken = ref(localStorage.getItem('access_token') || '')
  const refreshToken = ref(localStorage.getItem('refresh_token') || '')

  const isAdmin = computed(() => user.value?.role === 'admin')
  const canEdit = computed(() => ['admin', 'warehouse_staff'].includes(user.value?.role || ''))

  function setAuth(payload) {
    if (payload.access) accessToken.value = payload.access
    if (payload.refresh) refreshToken.value = payload.refresh
    if (payload.user) user.value = payload.user
    if (payload.access) localStorage.setItem('access_token', payload.access)
    if (payload.refresh) localStorage.setItem('refresh_token', payload.refresh)
    if (payload.user) localStorage.setItem('user', JSON.stringify(payload.user))
  }

  function clearAuth() {
    user.value = null
    accessToken.value = ''
    refreshToken.value = ''
    localStorage.removeItem('user')
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
  }

  async function login(form) {
    const res = await apiLogin(form)
    if (res.data?.user) setAuth(res.data)
    return res
  }

  async function fetchProfile() {
    const res = await getProfile()
    if (res.data) {
      user.value = res.data
      localStorage.setItem('user', JSON.stringify(res.data))
    }
    return res
  }

  return { user, accessToken, refreshToken, isAdmin, canEdit, setAuth, clearAuth, login, fetchProfile }
})
