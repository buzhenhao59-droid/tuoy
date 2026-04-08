<template>
  <aside class="subnav">
    <div class="subnav-header">
      <div class="subnav-title">{{ moduleTitle }}</div>
      <div class="subnav-hint">快捷入口</div>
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

function resolveModule(pathname: string) {
  if (pathname.startsWith('/capture/purchase/')) return 'purchase'
  if (pathname.startsWith('/capture/receipt/')) return 'receipt'
  if (pathname.startsWith('/capture/supply/')) return 'supply'
  if (pathname.startsWith('/capture/account/')) return 'account'
  return 'purchase'
}

const moduleKey = computed(() => resolveModule(route.path))

const moduleTitle = computed(() => {
  switch (moduleKey.value) {
    case 'purchase':
      return '商品采购'
    case 'receipt':
      return '收货管理'
    case 'supply':
      return '供货管理'
    case 'account':
      return '往来管理'
    default:
      return '采集中心'
  }
})

const items = computed<SubItem[]>(() => {
  switch (moduleKey.value) {
    case 'purchase':
      return [
        { title: '采购建议', path: '/capture/purchase/suggest' },
        { title: '采购单', path: '/capture/purchase/orders' },
        { title: '采购变更单', path: '/capture/purchase/change-orders' }
      ]
    case 'receipt':
      return [
        { title: '签收入库', path: '/capture/receipt/stock-in' },
        { title: '签收记录', path: '/capture/receipt/records' },
        { title: '收货异常', path: '/capture/receipt/exceptions' }
      ]
    case 'supply':
      return [
        { title: '供货商管理', path: '/capture/supply/suppliers' },
        { title: '采购方管理', path: '/capture/supply/buyers' }
      ]
    case 'account':
      return [
        { title: '账号管理', path: '/capture/account/accounts' },
        { title: '付款审批', path: '/capture/account/pay-approvals' },
        { title: '收款登记', path: '/capture/account/receipts' },
        { title: '收支明细', path: '/capture/account/statement' }
      ]
    default:
      return []
  }
})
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
