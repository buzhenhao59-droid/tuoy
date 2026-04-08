<template>
  <div class="screen">
    <!-- 顶部栏 -->
    <div class="screen-header">
      <div class="header-left">
        <el-tag size="small" type="info">UTC+8</el-tag>
        <el-select v-model="currency" size="small" style="width: 110px">
          <el-option label="CNY" value="CNY" />
          <el-option label="USD" value="USD" />
        </el-select>
      </div>

      <div class="header-center">
        <div class="screen-title">实时数据大屏</div>
        <div class="screen-sub">2026-03-31 19:15:25</div>
      </div>

      <div class="header-right">
        <el-select v-model="platform" size="small" placeholder="全部平台" style="width: 140px">
          <el-option label="全部平台" value="" />
          <el-option label="Shopee" value="shopee" />
          <el-option label="TikTok" value="tiktok" />
          <el-option label="Ozon" value="ozon" />
        </el-select>
        <el-select v-model="shop" size="small" placeholder="店铺" style="width: 160px" />
      </div>
    </div>

    <!-- 主体网格 -->
    <div class="grid">
      <section class="panel p-hot-products">
        <div class="panel-head">
          <span class="panel-title">热销产品Top10</span>
          <el-radio-group v-model="hotProductTab" size="small">
            <el-radio-button label="order">按订单量</el-radio-button>
            <el-radio-button label="amount">按销售额</el-radio-button>
          </el-radio-group>
        </div>
        <div class="panel-body placeholder">暂无数据</div>
      </section>

      <section class="panel p-core">
        <div class="core-metrics">
          <div class="metric">
            <div class="metric-label">订单量</div>
            <div class="metric-value">0</div>
          </div>
          <div class="metric">
            <div class="metric-label">销售额(¥)</div>
            <div class="metric-value">0</div>
          </div>
        </div>
        <div class="panel-body placeholder">核心看板区域（后续可放地图/总览）</div>
      </section>

      <section class="panel p-gmv">
        <div class="panel-head">
          <span class="panel-title">GMV走势(¥)</span>
        </div>
        <div class="panel-body placeholder">折线图占位</div>
      </section>

      <section class="panel p-hot-shops">
        <div class="panel-head">
          <span class="panel-title">热销店铺Top10</span>
          <el-radio-group v-model="hotShopTab" size="small">
            <el-radio-button label="order">按订单量</el-radio-button>
            <el-radio-button label="amount">按销售额</el-radio-button>
          </el-radio-group>
        </div>
        <div class="panel-body placeholder">暂无数据</div>
      </section>

      <section class="panel p-order-trend">
        <div class="panel-head">
          <span class="panel-title">订单走势趋势图</span>
        </div>
        <div class="panel-body placeholder">趋势图占位</div>
      </section>

      <section class="panel p-realtime-orders">
        <div class="panel-head">
          <span class="panel-title">实时订单</span>
        </div>
        <div class="panel-body placeholder">暂无数据</div>
      </section>

      <section class="panel p-self-ops">
        <div class="panel-head">
          <span class="panel-title">自营-各平台走势</span>
          <el-radio-group v-model="selfOpsTab" size="small">
            <el-radio-button label="order">按订单量</el-radio-button>
            <el-radio-button label="amount">按销售额</el-radio-button>
          </el-radio-group>
        </div>
        <div class="panel-body placeholder">折线图占位</div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';

const currency = ref('CNY');
const platform = ref('');
const shop = ref('');

const hotProductTab = ref<'order' | 'amount'>('order');
const hotShopTab = ref<'order' | 'amount'>('order');
const selfOpsTab = ref<'order' | 'amount'>('order');
</script>

<style scoped>
.screen {
  min-height: calc(100vh - 32px);
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.screen-header {
  background: #ffffff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 10px 12px;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
}

.header-left,
.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-right {
  justify-content: flex-end;
}

.header-center {
  text-align: center;
  line-height: 1.2;
}

.screen-title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.screen-sub {
  margin-top: 4px;
  font-size: 12px;
  color: #6b7280;
}

.grid {
  flex: 1;
  display: grid;
  gap: 12px;
  grid-template-columns: 1fr 2fr 1fr;
  grid-template-rows: 280px 280px 280px;
  grid-template-areas:
    'hotProducts core gmv'
    'hotShops core orderTrend'
    'hotShops realtimeOrders selfOps';
}

.panel {
  background: #ffffff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.panel-head {
  padding: 10px 12px;
  border-bottom: 1px solid #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.panel-title {
  font-size: 13px;
  font-weight: 600;
  color: #111827;
  white-space: nowrap;
}

.panel-body {
  flex: 1;
  padding: 12px;
}

.placeholder {
  background: #fafafa;
  border: 1px dashed #e5e7eb;
  border-radius: 6px;
  color: #9ca3af;
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.p-hot-products {
  grid-area: hotProducts;
}
.p-core {
  grid-area: core;
}
.p-gmv {
  grid-area: gmv;
}
.p-hot-shops {
  grid-area: hotShops;
}
.p-order-trend {
  grid-area: orderTrend;
}
.p-realtime-orders {
  grid-area: realtimeOrders;
}
.p-self-ops {
  grid-area: selfOps;
}

.core-metrics {
  padding: 12px 12px 0;
  display: flex;
  gap: 16px;
}

.metric {
  flex: 1;
  border: 1px solid #f0f2f5;
  border-radius: 8px;
  padding: 10px 12px;
  background: #ffffff;
}

.metric-label {
  font-size: 12px;
  color: #6b7280;
}

.metric-value {
  margin-top: 6px;
  font-size: 22px;
  font-weight: 700;
  color: #111827;
}

@media (max-width: 1200px) {
  .grid {
    grid-template-columns: 1fr;
    grid-template-rows: none;
    grid-template-areas:
      'core'
      'gmv'
      'orderTrend'
      'selfOps'
      'hotProducts'
      'hotShops'
      'realtimeOrders';
  }
}
</style>

