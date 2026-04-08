<template>
  <div class="auth-shell">
    <TopNav v-if="!isEmbedded" />
    <div class="body">
      <aside v-if="!isEmbedded" class="side">
        <div class="side-title">授权管理</div>
        <el-menu
          :default-active="active"
          router
          class="side-menu"
          background-color="transparent"
          text-color="#334155"
          active-text-color="#1677ff"
        >
          <el-menu-item index="/authorization/stores">
            <span>授权店铺</span>
          </el-menu-item>
          <el-menu-item index="/authorization/sourcing">
            <span>货源账号</span>
          </el-menu-item>
          <el-menu-item index="/authorization/other">
            <span>其他授权</span>
          </el-menu-item>
          <el-menu-item index="/authorization/brazil">
            <span>海外发票</span>
          </el-menu-item>
        </el-menu>
      </aside>
      <main class="main" :class="{ 'main--embedded': isEmbedded }">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute } from "vue-router";
import TopNav from "@/components/TopNav.vue";

const route = useRoute();
const active = computed(() => route.path);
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
.auth-shell {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.body {
  flex: 1;
  display: flex;
  min-height: 0;
}
.side {
  width: 200px;
  flex-shrink: 0;
  background: #ffffff;
  border-right: 1px solid rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
}
.side-title {
  padding: 16px;
  color: #0f172a;
  font-weight: 600;
  font-size: 15px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.08);
}
.side-menu {
  border-right: none;
  flex: 1;
}
.main {
  flex: 1;
  min-width: 0;
  padding: 16px 20px 24px;
  overflow: auto;
  background: #f5f7fb;
}

.main--embedded {
  padding: 0;
  background: transparent;
}
</style>
