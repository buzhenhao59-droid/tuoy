<template>
  <div class="ozon-health-page">
    <div class="header-row">
      <span class="title">Ozon</span>
      <el-button type="primary" size="small">同步数据</el-button>
    </div>

    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label>店铺：</label>
          <el-select v-model="query.shop" placeholder="未授权店铺" style="width: 120px">
            <el-option label="未授权店铺" value="" />
          </el-select>
          <el-button size="small" type="text" style="color: #1890ff">去授权</el-button>
        </div>
      </div>
    </div>

    <div class="stats-section">
      <div class="stats-card">
        <h3 class="section-title">店铺表现汇总</h3>
        <div class="performance-cards">
          <div class="performance-card premium">
            <div class="performance-value">0</div>
            <div class="performance-label">Premium店铺数</div>
            <div class="performance-icon">😊</div>
          </div>
          <div class="performance-card warning">
            <div class="performance-value">0</div>
            <div class="performance-label">预警店铺数</div>
            <div class="performance-icon">😟</div>
          </div>
          <div class="performance-card blocked">
            <div class="performance-value">0</div>
            <div class="performance-label">封锁店铺数</div>
            <div class="performance-icon">😢</div>
          </div>
        </div>
      </div>
    </div>

    <div class="table-section">
      <div class="table-header">
        <h3 class="section-title">卖家评级核心指标</h3>
      </div>
      <el-table :data="ratingData" border :header-cell-style="{ background: '#fafafa' }">
        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="暂无数据" />
          </div>
        </template>
      </el-table>
    </div>

    <div class="table-section">
      <div class="table-header">
        <h3 class="section-title">店铺健康指标详情</h3>
        <div class="table-actions">
          <el-button size="small">自动定义</el-button>
        </div>
      </div>
      <el-table :data="healthData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="shop" label="店铺" min-width="150" />
        <el-table-column prop="contentScore" label="内容评分" width="120" />

        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="暂无数据" />
          </div>
        </template>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import request from '@/utils/request';

const query = ref({
  shop: '',
});

const ratingData = ref<any[]>([]);
const healthData = ref<any[]>([]);

// 从后端获取Ozon店铺健康数据
const fetchOzonHealthData = async () => {
  try {
    const response = await request.post('/health/ozon', query.value);
    if (response) {
      ratingData.value = response.ratings || [];
      healthData.value = response.health || [];
    }
  } catch (error) {
    console.error('获取Ozon店铺健康数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchOzonHealthData();
});
</script>

<style scoped>
.ozon-health-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.filter-section {
  margin-bottom: 8px;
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
  white-space: nowrap;
}

.stats-section {
  margin-bottom: 16px;
}

.stats-card {
  padding: 16px;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #333;
  margin-bottom: 12px;
}

.performance-cards {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.performance-card {
  flex: 1;
  min-width: 150px;
  padding: 12px;
  border-radius: 4px;
  text-align: center;
}

.performance-card.premium {
  background: #e6f7ff;
}

.performance-card.warning {
  background: #fff2f0;
}

.performance-card.blocked {
  background: #fff2f0;
}

.performance-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.performance-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.performance-icon {
  font-size: 20px;
}

.table-section {
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 16px;
}

.table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.table-actions {
  display: flex;
  gap: 8px;
}

.empty-wrapper {
  padding: 24px 0;
}
</style>

