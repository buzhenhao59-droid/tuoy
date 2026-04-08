<template>
  <el-container class="basic-layout">
    <el-header v-if="!isEmbedded" class="header">
      <div class="topbar-left">
        <div class="topbar-brand">
          <span class="topbar-brand__logo">采</span>
          <span class="topbar-brand__name">采购</span>
        </div>
        <nav class="topbar-nav">
          <a class="topbar-link" :href="portal.erp">首页</a>
          <span class="topbar-link topbar-link--active">采购</span>
          <a class="topbar-link" :href="portal.warehouse">仓库</a>
          <a class="topbar-link" :href="portal.authorization">授权</a>
          <span class="topbar-link topbar-link--muted">更多</span>
        </nav>
      </div>
      <div class="header-actions">
        <el-input class="header-search" placeholder="搜索采购单、签收记录" clearable />
      </div>
    </el-header>

    <el-container>
      <el-aside v-if="!isEmbedded" width="280px" class="aside">
        <PurchaseSidebar />
      </el-aside>
      <el-main class="main" :class="{ 'main--embedded': isEmbedded }">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import PurchaseSidebar from "@/components/PurchaseSidebar.vue";
const route = useRoute();
const portal = {
  erp: String(import.meta.env.VITE_PORTAL_ERP_URL || "http://127.0.0.1:8000/"),
  warehouse: String(import.meta.env.VITE_PORTAL_WAREHOUSE_URL || "http://127.0.0.1:8002"),
  authorization: String(import.meta.env.VITE_PORTAL_AUTH_URL || "http://127.0.0.1:8003/authorization/stores"),
};
const isEmbedded = computed(() => {
  const embeddedParam = String(route.query?.embedded || "") === "1";
  let framed = false;
  try {
    framed = window.self !== window.top;
  } catch {
    framed = true;
  }
  return embeddedParam || framed;
});
</script>

<style scoped>
.basic-layout {
  height: 100vh;
  background: var(--app-bg);
}

.header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background: var(--app-primary);
  border-bottom: 0;
}
.topbar-left {
  display: flex;
  align-items: center;
  gap: 14px;
  flex: 1;
  min-width: 0;
}
.topbar-brand {
  display: flex;
  align-items: center;
  gap: 10px;
}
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
.topbar-brand__name {
  color: #fff;
  font-weight: 800;
  font-size: 16px;
}
.topbar-nav {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.topbar-link {
  color: rgba(255, 255, 255, 0.92);
  text-decoration: none;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
}
.topbar-link--active {
  background: rgba(255, 255, 255, 0.18);
}
.topbar-link--muted {
  opacity: 0.6;
  cursor: default;
  user-select: none;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.header-search {
  width: 280px;
}

.aside {
  background: var(--app-surface);
  border-right: 1px solid var(--app-border);
}

.main {
  padding: 18px 20px;
  background: var(--app-bg);
}

.main--embedded {
  padding: 0;
  background: transparent;
}
</style>

