import { createRouter, createWebHistory } from "vue-router";
import AuthLayout from "@/layouts/AuthLayout.vue";
import FulfillmentLayout from "@/layouts/FulfillmentLayout.vue";
import AuthorizedStores from "@/views/stores/AuthorizedStores.vue";
import SourcingAccounts from "@/views/sourcing/SourcingAccounts.vue";
import OtherAuthorizations from "@/views/other/OtherAuthorizations.vue";
import BrazilInvoices from "@/views/brazil/BrazilInvoices.vue";
import OneClickPublish from "@/views/fulfillment/OneClickPublish.vue";
import OneClickShip from "@/views/fulfillment/OneClickShip.vue";
import TaskList from "@/views/fulfillment/TaskList.vue";

const routes = [
  {
    path: "/fulfillment",
    component: FulfillmentLayout,
    redirect: "/fulfillment/ship",
    children: [
      { path: "publish", name: "fulfillment-publish", component: OneClickPublish },
      { path: "ship", name: "fulfillment-ship", component: OneClickShip },
      { path: "tasks", name: "fulfillment-tasks", component: TaskList },
    ],
  },
  {
    path: "/authorization",
    component: AuthLayout,
    redirect: "/authorization/stores",
    children: [
      { path: "stores", name: "auth-stores", component: AuthorizedStores },
      { path: "sourcing", name: "auth-sourcing", component: SourcingAccounts },
      { path: "other", name: "auth-other", component: OtherAuthorizations },
      { path: "brazil", name: "auth-brazil", component: BrazilInvoices },
    ],
  },
  { path: "/:pathMatch(.*)*", redirect: "/fulfillment/ship" },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

router.beforeEach(() => {
  const tokenFromQuery = (() => {
    try {
      const url = new URL(window.location.href);
      return url.searchParams.get("token") || "";
    } catch {
      return "";
    }
  })();
  if (tokenFromQuery) {
    try {
      localStorage.setItem("access_token", tokenFromQuery);
    } catch {}
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("token");
      window.history.replaceState({}, "", url.toString());
    } catch {}
  }

  const token = (() => {
    try {
      return localStorage.getItem("access_token") || "";
    } catch {
      return "";
    }
  })();
  if (!token) {
    const portalLogin = String(import.meta.env.VITE_PORTAL_ERP_LOGIN_URL || "http://127.0.0.1:8000/logins");
    const redirect = encodeURIComponent(window.location.href);
    window.location.href = `${portalLogin}?redirect=${redirect}`;
    return false;
  }
});

export default router
