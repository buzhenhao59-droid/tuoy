import { createRouter, createWebHistory } from "vue-router";

import BasicLayout from "@/layout/BasicLayout.vue";
import ModulePage from "@/pages/ModulePage.vue";
import PurchaseSuggest from "@/pages/purchase/PurchaseSuggest.vue";
import PurchaseOrders from "@/pages/purchase/PurchaseOrders.vue";
import PurchaseChangeOrders from "@/pages/purchase/PurchaseChangeOrders.vue";
import ReceiptStockIn from "@/pages/receipt/ReceiptStockIn.vue";
import ReceiptExceptions from "@/pages/receipt/ReceiptExceptions.vue";
import ReceiptRecords from "@/pages/receipt/ReceiptRecords.vue";
import SupplySuppliers from "@/pages/supply/SupplySuppliers.vue";
import SupplyBuyers from "@/pages/supply/SupplyBuyers.vue";
import AccountAccounts from "@/pages/account/AccountAccounts.vue";
import AccountPayApprovals from "@/pages/account/AccountPayApprovals.vue";
import AccountReceipts from "@/pages/account/AccountReceipts.vue";
import AccountStatement from "@/pages/account/AccountStatement.vue";

const routes = [
  {
    path: "/",
    component: BasicLayout,
    meta: { requiresAuth: true },
    children: [
      // 商品采购
      {
        path: "purchase/suggest",
        name: "purchase-suggest",
        component: PurchaseSuggest,
        meta: { title: "采购建议" }
      },
      {
        path: "purchase/orders",
        name: "purchase-orders",
        component: PurchaseOrders,
        meta: { title: "采购单" }
      },
      {
        path: "purchase/change-orders",
        name: "purchase-change-orders",
        component: PurchaseChangeOrders,
        meta: { title: "采购变更单" }
      },

      // 收货管理
      {
        path: "receipt/stock-in",
        name: "receipt-stock-in",
        component: ReceiptStockIn,
        meta: { title: "签收入库" }
      },
      {
        path: "receipt/records",
        name: "receipt-records",
        component: ReceiptRecords,
        meta: { title: "签收记录" }
      },
      {
        path: "receipt/exceptions",
        name: "receipt-exceptions",
        component: ReceiptExceptions,
        meta: { title: "收货异常" }
      },

      // 供货管理
      {
        path: "supply/suppliers",
        name: "supply-suppliers",
        component: SupplySuppliers,
        meta: { title: "供货商管理" }
      },
      {
        path: "supply/buyers",
        name: "supply-buyers",
        component: SupplyBuyers,
        meta: { title: "采购方管理" }
      },

      // 往来管理
      {
        path: "account/accounts",
        name: "account-accounts",
        component: AccountAccounts,
        meta: { title: "账号管理", resource: "account_accounts" }
      },
      {
        path: "account/pay-approvals",
        name: "account-pay-approvals",
        component: AccountPayApprovals,
        meta: { title: "付款审批", resource: "account_pay_approvals" }
      },
      {
        path: "account/receipts",
        name: "account-receipts",
        component: AccountReceipts,
        meta: { title: "收款登记", resource: "account_receipts" }
      },
      {
        path: "account/statement",
        name: "account-statement",
        component: AccountStatement,
        meta: { title: "收支明细", resource: "account_statement" }
      },

      // 默认跳转
      {
        path: "",
        redirect: "/purchase/suggest"
      }
    ]
  },
  { path: "/:pathMatch(.*)*", redirect: "/purchase/suggest" }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  const token = localStorage.getItem("access_token");

  if (!token) {
    const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || "http://127.0.0.1:8000/logins");
    if (to.meta?.requiresAuth) {
      const redirect = encodeURIComponent(window.location.href);
      window.location.href = `${portalLogin}?redirect=${redirect}`;
      return false;
    }
  }
});

export default router;

