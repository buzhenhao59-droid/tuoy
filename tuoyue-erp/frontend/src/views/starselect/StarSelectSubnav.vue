<template>
  <aside class="subnav">
    <div class="subnav-header">
      <div class="subnav-title">达人检索</div>
      <div class="subnav-hint">工具</div>
    </div>
    <el-menu
      :default-active="route.path"
      router
      class="subnav-menu"
      background-color="transparent"
      text-color="rgba(15, 23, 42, 0.72)"
      active-text-color="#1677ff"
    >
      <el-menu-item index="/starselect/influencers">
        <span>达人检索</span>
      </el-menu-item>
      <el-menu-item index="/starselect/projects">
        <span>项目管理</span>
      </el-menu-item>
      <el-menu-item index="/starselect/tags">
        <span>标签管理</span>
      </el-menu-item>
      <el-menu-item index="/starselect/data">
        <span>数据源</span>
      </el-menu-item>
    </el-menu>
  </aside>
</template>

<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<style scoped>
.subnav {
  width: 200px;
  position: sticky;
  top: 88px;
  align-self: start;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 14px;
  padding: 10px;
}

.subnav-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 6px 10px 10px;
}

.subnav-title {
  font-size: 14px;
  font-weight: 900;
  color: #0f172a;
}

.subnav-hint {
  font-size: 12px;
  color: rgba(15, 23, 42, 0.45);
}

.subnav-menu {
  border-right: none;
}

.subnav-menu :deep(.el-menu-item) {
  height: 40px;
  line-height: 40px;
  margin: 4px 6px;
  border-radius: 12px;
}

.subnav-menu :deep(.el-menu-item.is-active) {
  background: rgba(22, 119, 255, 0.1);
  border: 1px solid rgba(22, 119, 255, 0.18);
  color: #0f172a;
  font-weight: 800;
}
</style>

