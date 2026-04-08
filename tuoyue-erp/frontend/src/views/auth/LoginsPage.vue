<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-title">拓岳ERP</div>
      <div class="login-subtitle">统一登录入口（admin / 123456）</div>

      <div class="login-links">
        <a class="login-link" :href="targetUrl(`${portalBase}/dashboard`)">工作台</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/products/collection`)">产品采集</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/orders`)">订单处理</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/capture/purchase/suggest`)">采购</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/warehouse`)">仓库</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/resources/images`)">素材</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/fulfillment/publish`)">铺货</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/authorization/stores`)">商家入驻</a>
        <a class="login-link" :href="targetUrl(`${portalBase}/starselect/influencers`)">达人</a>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" size="large" class="login-form">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="用户名" autocomplete="username" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            show-password
            autocomplete="current-password"
            @keyup.enter="submit"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" style="width: 100%" :loading="loading" @click="submit">登录</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { getApiBaseUrl } from '@/api/http'

const router = useRouter()
const route = useRoute()

const formRef = ref()
const loading = ref(false)
const form = ref({ username: 'admin', password: '123456' })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const redirectRaw = computed(() => String(route.query.redirect || ''))
const portalBase = computed(() => {
  const base = String(import.meta.env.BASE_URL || '/')
  return new URL(base, window.location.origin).origin + base.replace(/\/$/, '')
})

function sanitizeUrl(url: string) {
  const allowedProtocols = ['http:', 'https:']
  try {
    const parsed = new URL(url, window.location.origin)
    return allowedProtocols.includes(parsed.protocol) ? parsed.href : '#'
  } catch {
    return '#'
  }
}

function targetUrl(defaultUrl: string) {
  const base = sanitizeUrl(defaultUrl)
  if (base === '#') return '#'
  const loginUrl = new URL(window.location.href)
  loginUrl.searchParams.set('redirect', base)
  return loginUrl.toString()
}

async function submit() {
  await formRef.value?.validate().catch(() => false)
  loading.value = true
  try {
    const response = await fetch(`${getApiBaseUrl()}/warehouse_auth/login/`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(form.value)
    })
    const payload = await response.json().catch(() => ({}))
    if (!response.ok || (payload as any)?.code !== 200) {
      throw new Error((payload as any)?.message || `登录失败(${response.status})`)
    }
    const data = (payload as any).data || {}
    if (data.access) localStorage.setItem('access_token', String(data.access))
    if (data.refresh) localStorage.setItem('refresh_token', String(data.refresh))
    localStorage.setItem('user_profile', JSON.stringify(data.user ?? {}))
    ElMessage.success('登录成功')

    const redirect = redirectRaw.value
    if (redirect && (redirect.startsWith('http://') || redirect.startsWith('https://'))) {
      const url = new URL(sanitizeUrl(redirect))
      if (data.access) url.searchParams.set('token', String(data.access))
      window.location.href = url.toString()
      return
    }
    router.replace(redirect || '/dashboard')
  } catch (e: any) {
    ElMessage.error(e?.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, rgba(79, 70, 229, 0.16), rgba(15, 23, 42, 0.02)), #f5f7fb;
}

.login-card {
  width: 460px;
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 18px;
  padding: 26px 26px 18px;
  background: #ffffff;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.1);
}

.login-title {
  font-weight: 900;
  font-size: 22px;
  color: #0f172a;
}

.login-subtitle {
  margin-top: 6px;
  color: rgba(15, 23, 42, 0.56);
  font-size: 13px;
}

.login-links {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.login-link {
  text-decoration: none;
  color: rgba(15, 23, 42, 0.78);
  background: rgba(15, 23, 42, 0.04);
  border: 1px solid rgba(15, 23, 42, 0.08);
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
}

.login-link:hover {
  border-color: rgba(22, 119, 255, 0.35);
  background: rgba(22, 119, 255, 0.08);
}

.login-form {
  margin-top: 18px;
}
</style>
