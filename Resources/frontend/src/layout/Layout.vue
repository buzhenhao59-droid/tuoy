<template>
  <el-container class="layout">
    <el-aside v-if="!isEmbedded" width="220px" class="sidebar">
      <div class="logo">拓岳科技</div>
      <el-menu
        :default-active="activePath"
        router
        background-color="transparent"
        text-color="#334155"
        active-text-color="#1677ff"
      >
        <template v-for="menu in menus" :key="menu.name">
          <el-sub-menu :index="menu.name">
            <template #title>
              <span>{{ menu.name }}</span>
            </template>
            <el-menu-item v-for="child in menu.children" :key="child.path" :index="child.path!">
              {{ child.name }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header v-if="!isEmbedded" class="header">
        <div class="topbar-left">
          <div class="brand">
            <span class="brand-logo">资</span>
            <span class="brand-name">资源</span>
          </div>
          <nav class="nav">
            <a class="nav-link" :href="portal.erp">首页</a>
            <a class="nav-link" :href="portal.purchase">采购</a>
            <a class="nav-link" :href="portal.warehouse">仓库</a>
            <a class="nav-link" :href="portal.ship">发货</a>
            <a class="nav-link" :href="portal.authorization">授权</a>
          </nav>
        </div>
        <div class="header-right">
          <span class="username">Admin</span>
        </div>
      </el-header>
      <el-main class="main" :class="{ 'main--embedded': isEmbedded }">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { menus } from '@/router/menu';

const route = useRoute();
const activePath = computed(() => route.path);
const isEmbedded = computed(() => {
  const embeddedParam = String(route.query?.embedded || '') === '1';
  let framed = false;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  return embeddedParam || framed;
});

const portal = {
  erp: String(import.meta.env.VITE_PORTAL_ERP_URL || 'http://127.0.0.1:8000/'),
  purchase: String(import.meta.env.VITE_PORTAL_PURCHASE_URL || 'http://127.0.0.1:8001/'),
  warehouse: String(import.meta.env.VITE_PORTAL_WAREHOUSE_URL || 'http://127.0.0.1:8002/'),
  ship: String(import.meta.env.VITE_PORTAL_SHIP_URL || 'http://127.0.0.1:8003/fulfillment/ship'),
  authorization: String(import.meta.env.VITE_PORTAL_AUTH_URL || 'http://127.0.0.1:8003/authorization/stores'),
};
</script>

<style scoped>
.layout {
  height: 100vh;
}
.sidebar {
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  background: #ffffff;
  display: flex;
  flex-direction: column;
}
.logo {
  height: 56px;
  line-height: 56px;
  padding: 0 16px;
  font-weight: 600;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
  background: #1677ff;
  color: #ffffff;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  border-bottom: 0;
  background: #1677ff;
}
.topbar-left {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 800;
  color: #fff;
}
.brand-logo {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.18);
}
.brand-name {
  font-size: 15px;
  font-weight: 900;
}
.nav {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}
.nav-link {
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
}
.nav-link:hover {
  background: rgba(255, 255, 255, 0.16);
}
.username {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.9);
}
.main {
  padding: 16px;
  background: #f5f7fb;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.main--embedded {
  padding: 0;
  background: #f5f7fb;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.main :deep(> *) {
  flex: 1;
  min-height: 0;
}
</style>

