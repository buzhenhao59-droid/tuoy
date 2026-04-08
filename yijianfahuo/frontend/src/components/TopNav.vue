<template>
  <header class="top">
    <div class="brand">
      <span class="logo-box">发</span>
      <span class="logo">一键发货</span>
    </div>
    <nav class="nav">
      <a class="nav-link" :href="portal.erp">首页</a>
      <a class="nav-link" :href="portal.purchase">采购</a>
      <a class="nav-link" :href="portal.warehouse">仓库</a>
      <router-link to="/fulfillment/ship" class="nav-link" :class="{ 'nav-link--active': isFulfillment }">发货</router-link>
      <router-link to="/authorization/stores" class="nav-link" :class="{ 'nav-link--active': isAuthorization }">授权</router-link>
      <span class="nav-link nav-link--muted">更多</span>
    </nav>
    <div class="right">
      <a href="#">客服</a>
      <a href="#">帮助</a>
      <span class="user">管理员</span>
    </div>
  </header>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();
const isFulfillment = computed(() => route.path.startsWith("/fulfillment"));
const isAuthorization = computed(() => route.path.startsWith("/authorization"));

const portal = {
  erp: String(import.meta.env.VITE_PORTAL_ERP_URL || "http://127.0.0.1:8000/"),
  purchase: String(import.meta.env.VITE_PORTAL_PURCHASE_URL || "http://127.0.0.1:8001/purchase/suggest"),
  warehouse: String(import.meta.env.VITE_PORTAL_WAREHOUSE_URL || "http://127.0.0.1:8002"),
};
</script>

<style scoped>
.top {
  height: 56px;
  background: var(--app-primary, #1677ff);
  color: #fff;
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 20px;
  flex-shrink: 0;
}
.brand {
  font-weight: 700;
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.logo-box {
  width: 30px;
  height: 30px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: rgba(255, 255, 255, 0.16);
  font-weight: 800;
}
.logo {
  font-size: 16px;
  font-weight: 800;
}
.nav {
  flex: 1;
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
  font-weight: 600;
}
.nav-link--muted {
  opacity: 0.55;
  cursor: default;
  user-select: none;
}
.nav-link--active {
  font-weight: 600;
  background: rgba(255, 255, 255, 0.18);
}
.nav-link--active:hover {
  background: rgba(255, 255, 255, 0.22);
}
.right {
  display: flex;
  align-items: center;
  gap: 14px;
  font-size: 13px;
}
.right a {
  color: #fff;
  text-decoration: none;
}
.user {
  padding-left: 8px;
  border-left: 1px solid rgba(255, 255, 255, 0.35);
}
</style>
