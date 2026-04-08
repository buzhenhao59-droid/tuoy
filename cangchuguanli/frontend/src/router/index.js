import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('../layout/MainLayout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      { path: 'dashboard', name: 'Dashboard', component: () => import('../views/Dashboard.vue'), meta: { title: '首页' } },
      { path: 'items', name: 'ItemList', component: () => import('../views/items/ItemList.vue'), meta: { title: '物品管理' } },
      { path: 'items/add', name: 'ItemAdd', component: () => import('../views/items/ItemForm.vue'), meta: { title: '新增物品' } },
      { path: 'items/:id/edit', name: 'ItemEdit', component: () => import('../views/items/ItemForm.vue'), meta: { title: '编辑物品' } },
      { path: 'categories', name: 'CategoryList', component: () => import('../views/items/CategoryList.vue'), meta: { title: '分类管理' } },
      { path: 'suppliers', name: 'SupplierList', component: () => import('../views/items/SupplierList.vue'), meta: { title: '供应商管理' } },
      { path: 'warehouses', name: 'WarehouseList', component: () => import('../views/warehouse/WarehouseList.vue'), meta: { title: '仓库管理' } },
      { path: 'locations', name: 'LocationList', component: () => import('../views/warehouse/LocationList.vue'), meta: { title: '库位管理' } },
      { path: 'stock', name: 'StockList', component: () => import('../views/inventory/StockList.vue'), meta: { title: '库存查询' } },
      { path: 'inbound', name: 'InboundList', component: () => import('../views/inventory/InboundList.vue'), meta: { title: '入库管理' } },
      { path: 'inbound/add', name: 'InboundAdd', component: () => import('../views/inventory/InboundForm.vue'), meta: { title: '新建入库单' } },
      { path: 'inbound/:id/edit', name: 'InboundEdit', component: () => import('../views/inventory/InboundForm.vue'), meta: { title: '编辑入库单' } },
      { path: 'outbound', name: 'OutboundList', component: () => import('../views/inventory/OutboundList.vue'), meta: { title: '出库管理' } },
      { path: 'outbound/add', name: 'OutboundAdd', component: () => import('../views/inventory/OutboundForm.vue'), meta: { title: '新建出库单' } },
      { path: 'outbound/:id/edit', name: 'OutboundEdit', component: () => import('../views/inventory/OutboundForm.vue'), meta: { title: '编辑出库单' } },
      { path: 'ledger', name: 'LedgerList', component: () => import('../views/inventory/LedgerList.vue'), meta: { title: '库存流水' } },
      { path: 'slow-moving', name: 'SlowMoving', component: () => import('../views/inventory/SlowMoving.vue'), meta: { title: '滞销品分析' } },
      { path: 'operation-logs', name: 'OperationLogs', component: () => import('../views/OperationLogs.vue'), meta: { title: '操作日志' } },
      { path: 'users', name: 'UserList', component: () => import('../views/users/UserList.vue'), meta: { title: '用户管理', adminOnly: true } },
      { path: '404', name: 'NotFound', component: () => import('../views/NotFound.vue'), meta: { title: '页面不存在' } },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/404' },
]

const router = createRouter({ history: createWebHistory(), routes })

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('access_token')
  if (to.meta.requiresAuth && !token) {
    const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || 'http://127.0.0.1:8000/logins')
    const redirect = encodeURIComponent(window.location.href)
    window.location.href = `${portalLogin}?redirect=${redirect}`
    return
  }
  if (to.meta.adminOnly && token) {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      if (user.role !== 'admin') return next('/')
    } catch (_) {}
  }
  next()
})

export default router
