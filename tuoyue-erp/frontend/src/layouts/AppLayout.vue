<template>
  <el-container class="ms-shell">
    <el-header class="ms-topbar">
      <div class="ms-topbar-left">
        <el-button class="ms-collapse-btn" text @click="collapsed = !collapsed">
          <el-icon><component :is="collapsed ? Expand : Fold" /></el-icon>
        </el-button>
        <div class="ms-brand" @click="router.push('/dashboard')">
          <div class="ms-brand-logo">拓</div>
          <div class="ms-brand-name">拓岳ERP</div>
        </div>
      </div>

      <el-menu
        mode="horizontal"
        :default-active="activeTopKey"
        class="ms-topmenu"
        background-color="transparent"
        text-color="#334155"
        active-text-color="var(--app-primary)"
        @select="handleTopSelect"
      >
        <el-menu-item v-for="group in topModules" :key="group.key" :index="group.key">
          {{ group.title }}
        </el-menu-item>
      </el-menu>

      <div class="ms-topbar-right">
        <el-dropdown trigger="click" @command="handleTopSelect">
          <el-button class="ms-modules-btn" text>
            <el-icon><MoreFilled /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item v-for="group in topModules" :key="group.key" :command="group.key">
                {{ group.title }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-input class="ms-topbar-search" placeholder="快速查找功能" clearable />
        <el-dropdown trigger="click">
          <span class="ms-user">
            <span class="ms-user-name">{{ username }}</span>
            <el-icon><ArrowDown /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item @click="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>

    <el-container class="ms-body">
      <el-aside class="ms-sider" :width="collapsed ? '64px' : '220px'">
        <el-scrollbar>
          <el-menu
            :default-active="activeMenu"
            :default-openeds="sideOpenKeys"
            :collapse="collapsed"
            class="ms-sidemenu"
            background-color="transparent"
            text-color="#334155"
            active-text-color="var(--app-primary)"
            @select="handleSideSelect"
          >
            <template v-for="item in sideItems" :key="item.key">
              <el-sub-menu v-if="item.children?.length" :index="item.key">
                <template #title>
                  <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
                  <span>{{ item.title }}</span>
                </template>
                <el-menu-item
                  v-for="child in item.children"
                  :key="child.key"
                  :index="child.path ?? child.key"
                >
                  <el-icon v-if="child.icon"><component :is="child.icon" /></el-icon>
                  <span>{{ child.title }}</span>
                </el-menu-item>
              </el-sub-menu>
              <el-menu-item v-else :index="item.path ?? item.key">
                <el-icon v-if="item.icon"><component :is="item.icon" /></el-icon>
                <span>{{ item.title }}</span>
              </el-menu-item>
            </template>
          </el-menu>
        </el-scrollbar>
      </el-aside>

      <el-main class="ms-main" :class="{ 'ms-main--frame': isFrameRoute }">
        <div class="ms-page" :class="{ 'ms-page--frame': isFrameRoute }">
          <div class="ms-page-body" :class="{ 'ms-page-body--frame': isFrameRoute }">
            <router-view v-slot="{ Component }">
              <keep-alive>
                <component :is="Component" />
              </keep-alive>
            </router-view>
          </div>
        </div>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ArrowDown, Expand, Fold, MoreFilled } from '@element-plus/icons-vue'

import { navigationTree } from '@/config/navigation'

const route = useRoute()
const router = useRouter()

const collapsed = ref(false)
const activeMenu = computed(() => route.path)
const isFrameRoute = computed(() => Boolean(route.meta?.targetUrl))

type NavItem = (typeof navigationTree)[number]

function firstLeafPath(item?: any): string {
  if (!item) return '/dashboard'
  if (item.path) return String(item.path)
  const children = item.children || []
  for (const c of children) {
    const p = firstLeafPath(c)
    if (p) return p
  }
  return '/dashboard'
}

function basePath(path: string) {
  const parts = String(path || '').split('/:')
  return parts[0] || '/'
}

const activeTopKey = computed(() => {
  const current = route.path
  for (const group of navigationTree) {
    const leaves: any[] = []
    const stack = [...(group.children || [])]
    while (stack.length) {
      const node = stack.shift()
      if (!node) continue
      if (node.children?.length) {
        stack.push(...node.children)
      } else if (node.path) {
        leaves.push(node)
      }
    }
    for (const leaf of leaves) {
      const b = basePath(leaf.path)
      if (b !== '/' && current.startsWith(b)) return group.key
      if (leaf.path === current) return group.key
    }
  }
  return navigationTree[0]?.key || 'home'
})

const sideItems = computed(() => {
  const group = navigationTree.find((g) => g.key === activeTopKey.value)
  return group?.children || []
})

const sideOpenKeys = computed(() => {
  const keys = new Set<string>()
  for (const item of sideItems.value as any[]) {
    if (item?.children?.length) keys.add(item.key)
  }
  return Array.from(keys)
})

const username = computed(() => {
  try {
    const raw = localStorage.getItem('user_profile')
    const parsed = raw ? JSON.parse(raw) : null
    const name = parsed?.username || parsed?.display_name || parsed?.email
    return String(name || '已登录')
  } catch {
    return '已登录'
  }
})

const topModules = computed(() => {
  const items = [...navigationTree]
  if (!items.find((i) => i.key === 'fulfillment')) {
    items.push({
      key: 'fulfillment',
      title: '铺货',
      children: [{ key: 'fulfillment-publish', title: '一键铺货', path: '/fulfillment/publish' }]
    } as any)
  }
  if (!items.find((i) => i.key === 'authorization')) {
    items.push({
      key: 'authorization',
      title: '商家入驻',
      children: [{ key: 'authorization-stores', title: '店铺入驻', path: '/authorization/stores' }]
    } as any)
  }
  return items
})

function handleTopSelect(key: string) {
  const group = topModules.value.find((g: any) => g.key === key) as NavItem | undefined
  router.push(firstLeafPath(group?.children?.[0]))
}

function handleSideSelect(index: string) {
  if (index.startsWith('/')) router.push(index)
}

function logout() {
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user_profile')
  router.replace('/logins')
}
</script>
