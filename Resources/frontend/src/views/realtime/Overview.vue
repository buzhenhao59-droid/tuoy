<template>
  <div class="realtime-page">
    <!-- 顶部筛选条 -->
    <div class="toolbar">
      <el-space>
        <el-select v-model="currency" size="small" style="width: 120px">
          <el-option label="CNY" value="CNY" />
          <el-option label="USD" value="USD" />
        </el-select>
        <el-select v-model="platform" size="small" placeholder="全部平台" style="width: 140px">
          <el-option label="全部平台" value="" />
          <el-option label="Shopee" value="shopee" />
          <el-option label="TikTok" value="tiktok" />
          <el-option label="Ozon" value="ozon" />
        </el-select>
        <el-select v-model="shop" size="small" placeholder="店铺" style="width: 160px" />
        <el-select v-model="shopGroup" size="small" placeholder="全部店铺组" style="width: 160px" />
      </el-space>

      <div class="toolbar-right">
        <span class="time-text">数据更新时间：2026-03-31 18:53:43</span>
        <el-tag size="small" type="info">UTC+8</el-tag>
      </div>
    </div>

    <!-- 顶部提示条 -->
    <el-alert
      class="tip-bar"
      title="默认该号牌面数据已被您自定义某第三方或为人民币（CNY）统计，如须和店铺端等、部分平台不支持线对线统计，可在片青帮助查看相关设置。"
      type="info"
      show-icon
      :closable="true"
    />

    <!-- 业绩表现卡片 + 折线图 -->
    <el-card class="section-card">
      <template #header>
        <span>业绩表现</span>
      </template>

      <el-row :gutter="12" class="kpi-row">
        <el-col v-for="item in kpis" :key="item.key" :span="3">
          <div class="kpi-card">
            <div class="kpi-title">
              {{ item.label }}
              <el-tooltip effect="dark" content="说明" placement="top">
                <i class="el-icon-question" />
              </el-tooltip>
            </div>
            <div class="kpi-value">{{ item.value }}</div>
            <div class="kpi-sub">
              昨日：{{ item.yesterday }}<span class="kpi-rate"> 环比：{{ item.rate }}</span>
            </div>
          </div>
        </el-col>
      </el-row>

      <div class="chart-wrapper">
        <div class="chart-header">
          <span>趋势图</span>
          <div class="chart-legend">
            <span class="dot today"></span>今日
            <span class="dot yesterday"></span>昨日
          </div>
        </div>
        <!-- 这里先用占位，后续可接入图表库 -->
        <div class="chart-placeholder">折线图占位（00:00 - 24:00）</div>
      </div>
    </el-card>

    <!-- 排行榜 + 热销产品 -->
    <el-card class="section-card">
      <el-row :gutter="16">
        <el-col :span="12">
          <div class="block-header">
            <span>排行榜 Top10</span>
            <el-radio-group v-model="rankTab" size="small">
              <el-radio-button label="store">店铺榜</el-radio-button>
              <el-radio-button label="platform">平台榜</el-radio-button>
              <el-radio-button label="logistics">物流榜</el-radio-button>
            </el-radio-group>
            <el-radio-group v-model="rankDateRange" size="small" class="block-header-right">
              <el-radio-button label="today">今日实时</el-radio-button>
              <el-radio-button label="30d">近30日</el-radio-button>
            </el-radio-group>
          </div>
          <el-table :data="[]" height="260" border>
            <el-empty description="暂无数据" />
          </el-table>
        </el-col>

        <el-col :span="12">
          <div class="block-header">
            <span>热销产品 Top50</span>
            <el-radio-group v-model="hotTab" size="small">
              <el-radio-button label="sku">SKU(少库存)</el-radio-button>
              <el-radio-button label="spu">SPU(产品)</el-radio-button>
              <el-radio-button label="all">全部产品</el-radio-button>
            </el-radio-group>
            <el-radio-group v-model="hotDateRange" size="small" class="block-header-right">
              <el-radio-button label="today">今日实时</el-radio-button>
              <el-radio-button label="30d">近30日</el-radio-button>
            </el-radio-group>
          </div>
          <el-table :data="[]" height="260" border>
            <el-empty description="暂无数据" />
          </el-table>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import request from '@/utils/request';

const currency = ref('CNY');
const platform = ref('');
const shop = ref('');
const shopGroup = ref('');

const kpis = ref([
  { key: 'total_order', label: '总订单量', value: 0, yesterday: 0, rate: '+0.00%' },
  { key: 'paid_order', label: '付款订单量', value: 0, yesterday: 0, rate: '+0.00%' },
  { key: 'valid_order', label: '有效订单量', value: 0, yesterday: 0, rate: '+0.00%' },
  { key: 'refund_order', label: '退款订单量', value: 0, yesterday: 0, rate: '+0.00%' },
  { key: 'gmv', label: '未冻结销售额', value: '¥ 0', yesterday: '¥ 0', rate: '+0.00%' },
  { key: 'paid_amt', label: '实收金额', value: '¥ 0', yesterday: '¥ 0', rate: '+0.00%' },
  { key: 'refund_amt', label: '退款金额', value: '¥ 0', yesterday: '¥ 0', rate: '+0.00%' },
  { key: 'profit_rate', label: '利润率', value: '0%', yesterday: '0%', rate: '0.00%' },
]);

const rankTab = ref<'store' | 'platform' | 'logistics'>('store');
const rankDateRange = ref<'today' | '30d'>('today');
const hotTab = ref<'sku' | 'spu' | 'all'>('sku');
const hotDateRange = ref<'today' | '30d'>('today');

// 从后端获取实时概览数据
const fetchOverviewData = async () => {
  try {
    const response = await request.get('/realtime/overview');
    if (response && response.kpis) {
      kpis.value = response.kpis;
    }
  } catch (error) {
    console.error('获取实时概览数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchOverviewData();
});
</script>

<style scoped>
.realtime-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

.time-text {
  white-space: nowrap;
}

.tip-bar {
  font-size: 12px;
}

.section-card {
  margin-top: 4px;
}

.kpi-row {
  margin-bottom: 16px;
}

.kpi-card {
  border: 1px solid #f0f0f0;
  padding: 10px 12px;
  background: #fff;
}

.kpi-title {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #666;
}

.kpi-value {
  margin-top: 8px;
  font-size: 18px;
  font-weight: 600;
}

.kpi-sub {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
}

.kpi-rate {
  margin-left: 8px;
}

.chart-wrapper {
  margin-top: 12px;
  border: 1px solid #f0f0f0;
  padding: 10px 12px;
  background: #fff;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
  margin-bottom: 8px;
}

.chart-legend {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 2px;
}

.dot.today {
  background-color: #409eff;
}

.dot.yesterday {
  background-color: #ffba00;
}

.chart-placeholder {
  height: 180px;
  background: repeating-linear-gradient(
    to right,
    #fafafa,
    #fafafa 40px,
    #f5f5f5 40px,
    #f5f5f5 41px
  );
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #999;
}

.block-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 13px;
}

.block-header-right {
  margin-left: auto;
}
</style>

