<template>
  <div class="after-sale-page">
    <div class="header-row">
      <span class="title">售后分析</span>
      <el-button type="primary" size="small">导出数据</el-button>
    </div>

    <el-card class="filter-card">
      <div class="filter-row">
        <div class="filter-item">
          <label>平台：</label>
          <el-select v-model="query.platform" placeholder="全部" style="width: 120px">
            <el-option label="全部" value="" />
            <el-option label="Shopee" value="shopee" />
            <el-option label="TikTok" value="tiktok" />
            <el-option label="Ozon" value="ozon" />
          </el-select>
        </div>
        
        <div class="filter-item">
          <label>店铺：</label>
          <el-select v-model="query.shop" placeholder="未授权店铺" style="width: 120px">
            <el-option label="未授权店铺" value="" />
          </el-select>
          <el-button size="small" type="text" style="color: #1890ff">去授权</el-button>
        </div>

        <div class="filter-item">
          <label>订单：</label>
          <el-checkbox v-model="query.purchased" label="已购订单" />
          <el-checkbox v-model="query.refunded" label="已退款/退货订单" />
        </div>

        <div class="filter-item">
          <label>时长：</label>
          <el-radio-group v-model="query.timeRange" size="small">
            <el-radio-button label="yesterday">昨天</el-radio-button>
            <el-radio-button label="7days" checked>7天内</el-radio-button>
            <el-radio-button label="30days">30天内</el-radio-button>
          </el-radio-group>
          <el-date-picker
            v-model="query.dates"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 220px"
          />
          <el-button type="primary" size="small">确定</el-button>
        </div>

        <div class="update-time">
          更新时间：{{ updateTime }}
        </div>
      </div>
    </el-card>

    <el-card class="chart-card">
      <div class="chart-placeholder">图表占位（后续接入图表）</div>
    </el-card>

    <el-card class="stats-card">
      <div class="stats-row">
        <div class="stats-item">
          <div class="stats-label">售后原因</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">售后订单数（笔）</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">售后客户数（个）</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">售后金额（元）</div>
        </div>
      </div>
    </el-card>

    <div class="action-buttons">
      <el-button size="small">导出订单</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import request from '@/utils/request';

const query = ref({
  platform: '',
  shop: '',
  purchased: true,
  refunded: true,
  timeRange: '7days',
  dates: [] as string[],
});

const updateTime = computed(() => {
  const now = new Date();
  return now.toLocaleString('zh-CN');
});

// 从后端获取售后分析数据
const fetchAfterSaleData = async () => {
  try {
    const response = await request.post('/ops/aftersale', query.value);
    // 这里可以根据返回的数据更新页面
    console.log('售后分析数据:', response);
  } catch (error) {
    console.error('获取售后分析数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchAfterSaleData();
});
</script>

<style scoped>
.after-sale-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}

.filter-card {
  padding: 16px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-item label {
  font-size: 13px;
  color: #666;
}

.update-time {
  margin-left: auto;
  font-size: 12px;
  color: #999;
}

.chart-card {
  height: 300px;
}

.chart-placeholder {
  height: 100%;
  border-radius: 4px;
  border: 1px dashed #e5e7eb;
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #9ca3af;
}

.stats-card {
  padding: 16px;
}

.stats-row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.stats-item {
  flex: 1;
  padding: 12px;
  background: #fafafa;
  border-radius: 4px;
  text-align: center;
}

.stats-label {
  font-size: 13px;
  color: #666;
}

.action-buttons {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}
</style>

