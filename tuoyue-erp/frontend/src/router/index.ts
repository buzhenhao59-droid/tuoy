import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'

import LoginsPage from '@/views/auth/LoginsPage.vue'
import AppLayout from '@/layouts/AppLayout.vue'
import DashboardPage from '@/views/dashboard/DashboardPage.vue'
import ProductCollectionPage from '@/views/products/ProductCollectionPage.vue'
import OrdersPage from '@/views/orders/OrdersPage.vue'
import ScanShippingPage from '@/views/orders/ScanShippingPage.vue'
import CapturePage from '@/views/capture/CapturePage.vue'
import EmbeddedModuleFrame from '@/views/capture/EmbeddedModuleFrame.vue'
import ResourcesPage from '@/views/resources/ResourcesPage.vue'
import StarSelectPage from '@/views/starselect/StarSelectPage.vue'
import InfluencerSearchPage from '@/views/starselect/InfluencerSearch.vue'
import InfluencerDetailPage from '@/views/starselect/InfluencerDetail.vue'
import ProjectsPage from '@/views/starselect/ProjectsPage.vue'
import TagsPage from '@/views/starselect/TagsPage.vue'
import StarSelectDataPage from '@/views/starselect/DataPage.vue'
import ShopSettingsPage from '@/views/orders/ShopSettingsPage.vue'
import LogisticsSettingsPage from '@/views/orders/LogisticsSettingsPage.vue'
import PrintTemplateSettingsPage from '@/views/orders/PrintTemplateSettingsPage.vue'
import WarehouseDashboardPage from '@/views/warehouse/Dashboard.vue'
import InventoryOverviewPage from '@/views/warehouse/InventoryOverviewPage.vue'
import StockListPage from '@/views/warehouse/inventory/StockList.vue'
import LedgerListPage from '@/views/warehouse/inventory/LedgerList.vue'
import InboundListPage from '@/views/warehouse/inventory/InboundList.vue'
import InboundFormPage from '@/views/warehouse/inventory/InboundForm.vue'
import OutboundListPage from '@/views/warehouse/inventory/OutboundList.vue'
import OutboundFormPage from '@/views/warehouse/inventory/OutboundForm.vue'
import SlowMovingPage from '@/views/warehouse/inventory/SlowMoving.vue'
import OperationLogsPage from '@/views/warehouse/OperationLogs.vue'
import CategoryListPage from '@/views/warehouse/items/CategoryList.vue'
import ItemListPage from '@/views/warehouse/items/ItemList.vue'
import SupplierListPage from '@/views/warehouse/items/SupplierList.vue'
import LocationListPage from '@/views/warehouse/warehouse/LocationList.vue'
import WarehouseListPage from '@/views/warehouse/warehouse/WarehouseList.vue'
import WarehouseUserListPage from '@/views/warehouse/users/UserList.vue'

const defaultHost = typeof window === 'undefined' ? '127.0.0.1' : window.location.hostname
const purchaseBase = String(import.meta.env.VITE_PORTAL_PURCHASE_BASE_URL || `http://${defaultHost}:8001/`).replace(/\/?$/, '/')
const resourcesBase = String(import.meta.env.VITE_PORTAL_RESOURCES_BASE_URL || `http://${defaultHost}:8004/`).replace(/\/?$/, '/')
const fulfillmentBase = String(import.meta.env.VITE_PORTAL_FULFILLMENT_BASE_URL || `http://${defaultHost}:8003/`).replace(/\/?$/, '/')

export const appRoutes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'login',
    redirect: '/logins'
  },
  {
    path: '/logins',
    name: 'logins',
    component: LoginsPage,
    meta: { title: '统一登录' }
  },
  {
    path: '/',
    component: AppLayout,
    redirect: '/dashboard',
    meta: { requiresAuth: true },
    children: [
      {
        path: 'dashboard',
        name: 'dashboard',
        meta: { title: '工作台', tabKey: '/dashboard' },
        component: DashboardPage
      },
      {
        path: 'products/collection',
        name: 'product-collection',
        meta: { title: '产品采集', tabKey: '/products/collection' },
        component: ProductCollectionPage
      },
      {
        path: 'orders',
        name: 'orders',
        meta: { title: '订单处理', tabKey: '/orders' },
        component: OrdersPage
      },
      {
        path: 'orders/scan',
        name: 'orders-scan',
        meta: { title: '扫描发货', tabKey: '/orders/scan' },
        component: ScanShippingPage
      },
      {
        path: 'settings',
        redirect: '/settings/shops'
      },
      {
        path: 'settings/shops',
        name: 'settings-shops',
        meta: { title: '店铺管理', tabKey: '/settings/shops' },
        component: ShopSettingsPage
      },
      {
        path: 'settings/logistics',
        name: 'settings-logistics',
        meta: { title: '物流渠道', tabKey: '/settings/logistics' },
        component: LogisticsSettingsPage
      },
      {
        path: 'settings/print-templates',
        name: 'settings-print-templates',
        meta: { title: '打印模板', tabKey: '/settings/print-templates' },
        component: PrintTemplateSettingsPage
      },
      {
        path: 'capture',
        name: 'capture',
        meta: { title: '采集中心', tabKey: '/capture' },
        component: CapturePage,
        children: [
          { path: '', name: 'capture-index', redirect: '/capture/purchase/suggest' },
          { path: 'purchase/suggest', meta: { title: '采购建议', targetUrl: `${purchaseBase}purchase/suggest?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'purchase/orders', meta: { title: '采购单', targetUrl: `${purchaseBase}purchase/orders?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'purchase/change-orders', meta: { title: '采购变更单', targetUrl: `${purchaseBase}purchase/change-orders?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'receipt/stock-in', meta: { title: '签收入库', targetUrl: `${purchaseBase}receipt/stock-in?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'receipt/records', meta: { title: '签收记录', targetUrl: `${purchaseBase}receipt/records?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'receipt/exceptions', meta: { title: '收货异常', targetUrl: `${purchaseBase}receipt/exceptions?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'supply/suppliers', meta: { title: '供货商管理', targetUrl: `${purchaseBase}supply/suppliers?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'supply/buyers', meta: { title: '采购方管理', targetUrl: `${purchaseBase}supply/buyers?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'account/accounts', meta: { title: '账号管理', targetUrl: `${purchaseBase}account/accounts?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'account/pay-approvals', meta: { title: '付款审批', targetUrl: `${purchaseBase}account/pay-approvals?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'account/receipts', meta: { title: '收款登记', targetUrl: `${purchaseBase}account/receipts?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'account/statement', meta: { title: '收支明细', targetUrl: `${purchaseBase}account/statement?embedded=1` }, component: EmbeddedModuleFrame },
        ]
      },
      {
        path: 'resources',
        name: 'resources',
        meta: { title: '资源中心', tabKey: '/resources' },
        component: ResourcesPage,
        children: [
          { path: '', name: 'resources-index', redirect: '/resources/images' },
          { path: 'images', meta: { title: '图片素材', targetUrl: `${resourcesBase}images?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'videos', meta: { title: '视频素材', targetUrl: `${resourcesBase}videos?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'templates', meta: { title: '文档模板', targetUrl: `${resourcesBase}templates?embedded=1` }, component: EmbeddedModuleFrame },
          { path: 'files', meta: { title: '文件归档', targetUrl: `${resourcesBase}files?embedded=1` }, component: EmbeddedModuleFrame },
        ]
      },
      {
        path: 'starselect',
        name: 'starselect',
        meta: { title: '达人检索', tabKey: '/starselect' },
        component: StarSelectPage,
        children: [
          { path: '', name: 'starselect-index', redirect: '/starselect/influencers' },
          { path: 'influencers', meta: { title: '达人检索', tabKey: '/starselect/influencers' }, component: InfluencerSearchPage },
          { path: 'influencers/:id', meta: { title: '达人详情', tabKey: '/starselect/influencers/:id' }, component: InfluencerDetailPage },
          { path: 'projects', meta: { title: '项目管理', tabKey: '/starselect/projects' }, component: ProjectsPage },
          { path: 'tags', meta: { title: '标签管理', tabKey: '/starselect/tags' }, component: TagsPage },
          { path: 'data', meta: { title: '数据源', tabKey: '/starselect/data' }, component: StarSelectDataPage },
        ]
      },
      {
        path: 'fulfillment',
        redirect: '/fulfillment/publish'
      },
      { path: 'fulfillment/ship', meta: { title: '一键发货', tabKey: '/fulfillment/ship', targetUrl: `${fulfillmentBase}fulfillment/ship?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      { path: 'fulfillment/publish', meta: { title: '一键铺货', tabKey: '/fulfillment/publish', targetUrl: `${fulfillmentBase}fulfillment/publish?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      { path: 'fulfillment/tasks', meta: { title: '任务列表', tabKey: '/fulfillment/tasks', targetUrl: `${fulfillmentBase}fulfillment/tasks?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      {
        path: 'authorization',
        redirect: '/authorization/stores'
      },
      { path: 'authorization/stores', meta: { title: '店铺入驻', tabKey: '/authorization/stores', targetUrl: `${fulfillmentBase}authorization/stores?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      { path: 'authorization/sourcing', meta: { title: '货源账号', tabKey: '/authorization/sourcing', targetUrl: `${fulfillmentBase}authorization/sourcing?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      { path: 'authorization/other', meta: { title: '其他入驻', tabKey: '/authorization/other', targetUrl: `${fulfillmentBase}authorization/other?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      { path: 'authorization/brazil', meta: { title: '海外发票', tabKey: '/authorization/brazil', targetUrl: `${fulfillmentBase}authorization/brazil?embedded=1`, frameless: true, hideFrameHead: true }, component: EmbeddedModuleFrame },
      {
        path: 'warehouse',
        name: 'warehouse',
        meta: { title: '仓库首页', tabKey: '/warehouse' },
        component: WarehouseDashboardPage
      },
      {
        path: 'warehouse/inventory',
        name: 'warehouse-inventory',
        meta: { title: '库存看板', tabKey: '/warehouse/inventory' },
        component: InventoryOverviewPage
      },
      {
        path: 'warehouse/stock',
        name: 'warehouse-stock',
        meta: { title: '库存查询', tabKey: '/warehouse/stock' },
        component: StockListPage
      },
      {
        path: 'warehouse/ledger',
        name: 'warehouse-ledger',
        meta: { title: '库存流水', tabKey: '/warehouse/ledger' },
        component: LedgerListPage
      },
      {
        path: 'warehouse/inbound',
        name: 'warehouse-inbound',
        meta: { title: '入库管理', tabKey: '/warehouse/inbound' },
        component: InboundListPage
      },
      {
        path: 'warehouse/inbound/new',
        name: 'warehouse-inbound-new',
        meta: { title: '新建入库单', tabKey: '/warehouse/inbound/new' },
        component: InboundFormPage
      },
      {
        path: 'warehouse/inbound/:id',
        name: 'warehouse-inbound-edit',
        meta: { title: '编辑入库单', tabKey: '/warehouse/inbound/:id' },
        component: InboundFormPage
      },
      {
        path: 'warehouse/outbound',
        name: 'warehouse-outbound',
        meta: { title: '出库管理', tabKey: '/warehouse/outbound' },
        component: OutboundListPage
      },
      {
        path: 'warehouse/outbound/new',
        name: 'warehouse-outbound-new',
        meta: { title: '新建出库单', tabKey: '/warehouse/outbound/new' },
        component: OutboundFormPage
      },
      {
        path: 'warehouse/outbound/:id',
        name: 'warehouse-outbound-edit',
        meta: { title: '编辑出库单', tabKey: '/warehouse/outbound/:id' },
        component: OutboundFormPage
      },
      {
        path: 'warehouse/slow-moving',
        name: 'warehouse-slow-moving',
        meta: { title: '滞销分析', tabKey: '/warehouse/slow-moving' },
        component: SlowMovingPage
      },
      {
        path: 'warehouse/operation-logs',
        name: 'warehouse-operation-logs',
        meta: { title: '操作日志', tabKey: '/warehouse/operation-logs' },
        component: OperationLogsPage
      },
      {
        path: 'warehouse/categories',
        name: 'warehouse-categories',
        meta: { title: '分类管理', tabKey: '/warehouse/categories' },
        component: CategoryListPage
      },
      {
        path: 'warehouse/items',
        name: 'warehouse-items',
        meta: { title: '商品管理', tabKey: '/warehouse/items' },
        component: ItemListPage
      },
      {
        path: 'warehouse/suppliers',
        name: 'warehouse-suppliers',
        meta: { title: '供应商管理', tabKey: '/warehouse/suppliers' },
        component: SupplierListPage
      },
      {
        path: 'warehouse/locations',
        name: 'warehouse-locations',
        meta: { title: '库位设置', tabKey: '/warehouse/locations' },
        component: LocationListPage
      },
      {
        path: 'warehouse/settings',
        name: 'warehouse-settings',
        meta: { title: '仓库设置', tabKey: '/warehouse/settings' },
        component: WarehouseListPage
      },
      {
        path: 'warehouse/users',
        name: 'warehouse-users',
        meta: { title: '人员权限', tabKey: '/warehouse/users' },
        component: WarehouseUserListPage
      },
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes: appRoutes
})

router.beforeEach((to) => {
  const requiresAuth = Boolean(to.meta?.requiresAuth)
  const token = (() => {
    try {
      return localStorage.getItem('access_token') || ''
    } catch {
      return ''
    }
  })()

  if (to.path !== '/logins' && requiresAuth && !token) {
    return { path: '/logins', query: { redirect: to.fullPath } }
  }
})

export default router
