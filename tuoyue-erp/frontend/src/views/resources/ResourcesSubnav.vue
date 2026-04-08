<template>
  <aside class="subnav">
    <div class="subnav-header">
      <div class="subnav-title">资源中心</div>
      <div class="subnav-hint">资源管理</div>
    </div>
    <el-menu
      :default-active="route.path"
      router
      class="subnav-menu"
      background-color="transparent"
      text-color="rgba(15, 23, 42, 0.72)"
      active-text-color="#1677ff"
    >
      <el-menu-item v-for="item in items" :key="item.path" :index="item.path">
        <span>{{ item.title }}</span>
      </el-menu-item>
    </el-menu>
  </aside>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

type SubItem = { title: string; path: string }

const items = computed<SubItem[]>(() => [
  { title: '图片素材', path: '/resources/images' },
  { title: '视频素材', path: '/resources/videos' },
  { title: '文档模板', path: '/resources/templates' },
  { title: '文件归档', path: '/resources/files' }
])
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

