<template>
  <el-container class="main-layout" :class="{ 'main-layout--embedded': isEmbedded }">
    <el-aside v-if="!isEmbedded" :width="collapse ? '64px' : '220px'" class="aside">
      <div class="logo">{{ collapse ? '仓' : '仓储管理系统' }}</div>
      <el-menu
        :default-active="$route.path"
        :collapse="collapse"
        router
        background-color="transparent"
        text-color="#334155"
        active-text-color="#1677ff"
      >
        <el-menu-item v-for="m in menuList" :key="m.path" :index="m.path">
          <el-icon><component :is="m.icon" /></el-icon>
          <template #title>{{ m.title }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container direction="vertical">
      <el-header v-if="!isEmbedded" class="header">
        <div class="topbar-left">
          <el-icon class="collapse-btn" @click="collapse = !collapse">
            <Fold v-if="!collapse" /><Expand v-else />
          </el-icon>
          <div class="topbar-brand">
            <span class="topbar-brand__logo">仓</span>
            <span class="topbar-brand__name">仓库</span>
          </div>
          <nav class="topbar-nav">
            <a class="topbar-link" :href="portal.erp">首页</a>
            <a class="topbar-link" :href="portal.purchase">采购</a>
            <span class="topbar-link topbar-link--active">仓库</span>
            <a class="topbar-link" :href="portal.authorization">授权</a>
            <span class="topbar-link topbar-link--muted">更多</span>
          </nav>
        </div>
        <div class="user">
          <el-dropdown @command="handleCommand">
            <span class="el-dropdown-link">
              {{ userStore.user?.username }}
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>
      <el-main class="main" :class="{ 'main--embedded': isEmbedded }">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, markRaw } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'
import { getMenuList } from '../router/menu'
import {
  Odometer, Box, Menu, User, OfficeBuilding, Location, DataAnalysis,
  Download, Upload, List, TrendCharts, Document, UserFilled,
  Fold, Expand, ArrowDown,
} from '@element-plus/icons-vue'

const router = useRouter()
const userStore = useUserStore()
const isEmbedded = computed(() => {
  const embeddedParam = String(router.currentRoute.value.query?.embedded || '') === '1'
  let framed = false
  try {
    framed = window.self !== window.top
  } catch {
    framed = true
  }
  return embeddedParam || framed
})

const collapse = ref(false)
const iconMap = {
  Odometer: markRaw(Odometer),
  Box: markRaw(Box),
  Menu: markRaw(Menu),
  User: markRaw(User),
  OfficeBuilding: markRaw(OfficeBuilding),
  Location: markRaw(Location),
  DataAnalysis: markRaw(DataAnalysis),
  Download: markRaw(Download),
  Upload: markRaw(Upload),
  List: markRaw(List),
  TrendCharts: markRaw(TrendCharts),
  Document: markRaw(Document),
  UserFilled: markRaw(UserFilled),
}
const menuList = computed(() => {
  const list = getMenuList(userStore.user?.role || '')
  return list.map((m) => ({ ...m, icon: iconMap[m.icon] || Box }))
})
const portal = {
  erp: String(import.meta.env.VITE_PORTAL_ERP_URL || 'http://127.0.0.1:8000/'),
  purchase: String(import.meta.env.VITE_PORTAL_PURCHASE_URL || 'http://127.0.0.1:8001/purchase/suggest'),
  authorization: String(import.meta.env.VITE_PORTAL_AUTH_URL || 'http://127.0.0.1:8003/authorization/stores'),
}

function handleCommand(cmd) {
  if (cmd === 'logout') {
    userStore.clearAuth()
    const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || 'http://127.0.0.1:8000/logins')
    const redirect = encodeURIComponent(window.location.href)
    window.location.href = `${portalLogin}?redirect=${redirect}`
  }
}
</script>

<style scoped>
.main-layout { height: 100vh; }
.aside { background: #ffffff; border-right: 1px solid rgba(15, 23, 42, 0.08); }
.logo {
  height: 56px;
  line-height: 56px;
  text-align: center;
  color: #0f172a;
  font-weight: 600;
  font-size: 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
}
.header {
  display: flex;
  align-items: center;
  background: #1677ff;
  border-bottom: 0;
  padding: 0 16px;
}
.collapse-btn { font-size: 20px; cursor: pointer; margin-right: 12px; }
.topbar-left { display: flex; align-items: center; gap: 14px; flex: 1; min-width: 0; }
.topbar-brand { display: flex; align-items: center; gap: 10px; }
.topbar-brand__logo {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  font-weight: 800;
}
.topbar-brand__name { color: #fff; font-weight: 800; font-size: 16px; }
.topbar-nav { display: flex; gap: 6px; flex-wrap: wrap; }
.topbar-link {
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}
.topbar-link--active { background: rgba(255, 255, 255, 0.18); }
.topbar-link--muted { opacity: 0.6; cursor: default; user-select: none; }
.user { margin-right: 16px; }
.el-dropdown-link { cursor: pointer; display: flex; align-items: center; color: #fff; }
.main { background: #f5f7fb; padding: 16px; overflow: auto; }

.main--embedded { background: transparent; padding: 0; }
</style>
