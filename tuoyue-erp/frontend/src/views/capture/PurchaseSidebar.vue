<template>
  <aside class="purchase-sidebar">
    <section class="module">
      <div class="module-title">商品采购</div>
      <router-link class="submenu" :to="'/capture/purchase/suggest'">采购建议</router-link>
      <router-link class="submenu" :to="'/capture/purchase/orders'">采购单</router-link>
      <router-link class="submenu" :to="'/capture/purchase/change-orders'">采购变更单</router-link>
    </section>

    <div class="divider" />

    <section class="module">
      <div class="module-title">收货管理</div>
      <router-link class="submenu" :to="'/capture/receipt/stock-in'">签收入库</router-link>
      <router-link class="submenu" :to="'/capture/receipt/records'">签收记录</router-link>
      <router-link class="submenu" :to="'/capture/receipt/exceptions'">收货异常</router-link>
    </section>

    <div class="divider" />

    <section class="module">
      <div class="module-title">供货管理</div>
      <router-link class="submenu" :to="'/capture/supply/suppliers'">供货商管理</router-link>
      <router-link class="submenu" :to="'/capture/supply/buyers'">采购方管理</router-link>
    </section>

    <div class="divider" />

    <section class="module">
      <div class="module-title">往来管理</div>
      <router-link class="submenu" :to="'/capture/account/accounts'">账号管理</router-link>
      <router-link class="submenu" :to="'/capture/account/pay-approvals'">付款审批</router-link>
      <router-link class="submenu" :to="'/capture/account/receipts'">收款登记</router-link>
      <router-link class="submenu" :to="'/capture/account/statement'">收支明细</router-link>
    </section>
  </aside>
</template>

<script setup>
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

.submenu.router-link-active {
  color: #111827;
  background-color: rgba(17, 24, 39, 0.06);
}

.divider {
  border-bottom: 1px dashed #e5e7eb; /* 浅灰虚线 */
  margin: 14px 0;
}
</style>

