import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import Layout from '@/layout/Layout.vue';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/images' },
  {
    path: '/',
    component: Layout,
    children: [
      { path: 'images', name: 'ResourcesImages', component: () => import('@/views/resources/Images.vue') },
      { path: 'videos', name: 'ResourcesVideos', component: () => import('@/views/resources/Videos.vue') },
      { path: 'templates', name: 'ResourcesTemplates', component: () => import('@/views/resources/Templates.vue') },
      { path: 'files', name: 'ResourcesFiles', component: () => import('@/views/resources/Files.vue') },
      { path: 'realtime/overview', name: 'RealtimeOverview', component: () => import('@/views/realtime/Overview.vue') },
      { path: 'realtime/screen', name: 'RealtimeScreen', component: () => import('@/views/realtime/Screen.vue') },

      { path: 'profit/overview', name: 'ProfitOverview', component: () => import('@/views/profit/Overview.vue') },
      { path: 'profit/detail', name: 'ProfitDetail', component: () => import('@/views/profit/Detail.vue') },
      { path: 'profit/cost-allocate', name: 'ProfitCostAllocate', component: () => import('@/views/profit/CostAllocate.vue') },
      { path: 'profit/cost-maintain', name: 'ProfitCostMaintain', component: () => import('@/views/profit/CostMaintain.vue') },

      { path: 'ops/product', name: 'OpsProduct', component: () => import('@/views/ops/Product.vue') },
      { path: 'ops/order', name: 'OpsOrder', component: () => import('@/views/ops/Order.vue') },
      { path: 'ops/shop', name: 'OpsShop', component: () => import('@/views/ops/Shop.vue') },
      { path: 'ops/move', name: 'OpsMove', component: () => import('@/views/ops/Move.vue') },
      { path: 'ops/sales', name: 'OpsSales', component: () => import('@/views/ops/Sales.vue') },
      { path: 'ops/after-sale', name: 'OpsAfterSale', component: () => import('@/views/ops/AfterSale.vue') },
      { path: 'ops/customer-dist', name: 'OpsCustomerDist', component: () => import('@/views/ops/CustomerDist.vue') },
      { path: 'ops/hosting-report', name: 'OpsHostingReport', component: () => import('@/views/ops/HostingReport.vue') },

      { path: 'settle/shopee', name: 'SettleShopee', component: () => import('@/views/settle/Shopee.vue') },
      { path: 'settle/tiktok', name: 'SettleTiktok', component: () => import('@/views/settle/Tiktok.vue') },
      { path: 'settle/ozon', name: 'SettleOzon', component: () => import('@/views/settle/Ozon.vue') },
      { path: 'settle/shein-half', name: 'SettleSheinHalf', component: () => import('@/views/settle/SheinHalf.vue') },
      { path: 'settle/temu-full', name: 'SettleTemuFull', component: () => import('@/views/settle/TemuFull.vue') },
      { path: 'settle/temu-half', name: 'SettleTemuHalf', component: () => import('@/views/settle/TemuHalf.vue') },

      { path: 'health/shopee', name: 'HealthShopee', component: () => import('@/views/health/Shopee.vue') },
      { path: 'health/lazada', name: 'HealthLazada', component: () => import('@/views/health/Lazada.vue') },
      { path: 'health/ozon', name: 'HealthOzon', component: () => import('@/views/health/Ozon.vue') },

      { path: 'wh/sales', name: 'WhSales', component: () => import('@/views/wh/Sales.vue') },
      { path: 'wh/inout', name: 'WhInout', component: () => import('@/views/wh/Inout.vue') },
      { path: 'wh/turnover', name: 'WhTurnover', component: () => import('@/views/wh/Turnover.vue') },
      { path: 'wh/age', name: 'WhAge', component: () => import('@/views/wh/Age.vue') },
      { path: 'wh/package', name: 'WhPackage', component: () => import('@/views/wh/Package.vue') },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach((to) => {
  const token = (() => {
    try {
      return localStorage.getItem('access_token') || '';
    } catch {
      return '';
    }
  })();
  if (!token) {
    const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || 'http://127.0.0.1:8000/logins');
    const redirect = encodeURIComponent(window.location.href);
    window.location.href = `${portalLogin}?redirect=${redirect}`;
    return false;
  }
});

export default router;

