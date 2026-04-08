<template>
  <aside class="purchase-sidebar">
    <section class="module">
      <div class="module-title">商品采购</div>
      <router-link
        class="submenu"
        :class="{ active: isActive('/purchase/suggest') }"
        to="/purchase/suggest"
      >
        采购建议
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/purchase/orders') }"
        to="/purchase/orders"
      >
        采购单
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/purchase/change-orders') }"
        to="/purchase/change-orders"
      >
        采购变更单
      </router-link>
    </section>

    <div class="divider" />

    <section class="module">
      <div class="module-title">收货管理</div>
      <router-link
        class="submenu"
        :class="{ active: isActive('/receipt/stock-in') }"
        to="/receipt/stock-in"
      >
        签收入库
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/receipt/records') }"
        to="/receipt/records"
      >
        签收记录
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/receipt/exceptions') }"
        to="/receipt/exceptions"
      >
        收货异常
      </router-link>
    </section>

    <div class="divider" />

    <section class="module">
      <div class="module-title">供货管理</div>
      <router-link
        class="submenu"
        :class="{ active: isActive('/supply/suppliers') }"
        to="/supply/suppliers"
      >
        供货商管理
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/supply/buyers') }"
        to="/supply/buyers"
      >
        采购方管理
      </router-link>
    </section>

    <div class="divider" />

    <section class="module">
      <div class="module-title">往来管理</div>
      <router-link
        class="submenu"
        :class="{ active: isActive('/account/accounts') }"
        to="/account/accounts"
      >
        账号管理
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/account/pay-approvals') }"
        to="/account/pay-approvals"
      >
        付款审批
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/account/receipts') }"
        to="/account/receipts"
      >
        收款登记
      </router-link>
      <router-link
        class="submenu"
        :class="{ active: isActive('/account/statement') }"
        to="/account/statement"
      >
        收支明细
      </router-link>
    </section>
  </aside>
</template>

<script setup>
import { useRoute } from "vue-router";
import { computed } from "vue";

const route = useRoute();
const currentPath = computed(() => route.path);

function isActive(path) {
  return currentPath.value === path || currentPath.value.startsWith(`${path}/`);
}
</script>

<style scoped>
.purchase-sidebar {
  width: 280px;
  background: #ffffff; /* 纯白背景 */
  padding: 14px 16px;
  box-sizing: border-box;
  text-align: left; /* 全部左对齐 */
}

.module {
  padding: 2px 0;
}

.module-title {
  color: #9aa1a9; /* 浅灰 */
  font-size: 12.5px; /* 稍小 */
  font-weight: 600;
  margin: 6px 0 10px;
}

.submenu {
  display: block;
  color: #6b7280; /* 深灰 */
  font-size: 14px; /* 常规字号 */
  line-height: 26px;
  text-decoration: none;
  padding: 0;
  margin: 0;
  border-radius: 6px;
  transition: color 0.12s ease, background-color 0.12s ease;
}

.submenu:hover {
  color: #111827;
  background-color: rgba(17, 24, 39, 0.04);
}

.submenu.active {
  color: #111827;
  background-color: rgba(17, 24, 39, 0.06);
}

.divider {
  border-bottom: 1px dashed #e5e7eb; /* 浅灰虚线 */
  margin: 14px 0;
}
</style>

