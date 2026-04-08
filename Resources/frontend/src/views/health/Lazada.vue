<template>
  <div class="lazada-health-page">
    <div class="header-row">
      <span class="title">Lazada</span>
      <el-button type="primary" size="small">导出数据</el-button>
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

        <div class="filter-item">
          <label>店铺表现：</label>
          <el-select v-model="query.performance" placeholder="请选择" style="width: 120px">
            <el-option label="请选择" value="" />
          </el-select>
          <el-button type="primary" size="small">搜索</el-button>
          <el-button size="small">重置</el-button>
        </div>
      </div>
    </div>

    <div class="stats-section">
      <div class="stats-card">
        <h3 class="section-title">店铺表现汇总</h3>
        <div class="performance-cards">
          <div class="performance-card excellent">
            <div class="performance-value">0</div>
            <div class="performance-label">优秀</div>
            <div class="performance-icon">😊</div>
          </div>
          <div class="performance-card good">
            <div class="performance-value">0</div>
            <div class="performance-label">良好</div>
            <div class="performance-icon">🙂</div>
          </div>
          <div class="performance-card improve">
            <div class="performance-value">0</div>
            <div class="performance-label">有待改进</div>
            <div class="performance-icon">😐</div>
          </div>
          <div class="performance-card poor">
            <div class="performance-value">0</div>
            <div class="performance-label">表现欠佳</div>
            <div class="performance-icon">😔</div>
          </div>
        </div>
      </div>

      <div class="stats-card">
        <h3 class="section-title">店铺处罚汇总</h3>
        <div class="penalty-cards">
          <div class="penalty-card warning">
            <div class="penalty-value">0</div>
            <div class="penalty-label">处罚预警</div>
            <div class="penalty-icon">😟</div>
          </div>
          <div class="penalty-card current">
            <div class="penalty-value">0</div>
            <div class="penalty-label">当前处罚</div>
            <div class="penalty-icon">😢</div>
          </div>
        </div>
      </div>
    </div>

    <div class="table-section">
      <div class="table-header">
        <h3 class="section-title">店铺当前处罚</h3>
        <div class="table-actions">
          <el-button size="small">刷新</el-button>
          <el-button size="small">分布</el-button>
        </div>
      </div>
      <el-table :data="penaltyData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="shop" label="店铺" min-width="150" />
        <el-table-column prop="penaltyName" label="处罚名称" min-width="150" />
        <el-table-column prop="penaltyLevel" label="处罚等级" width="120" />
        <el-table-column prop="penaltyDays" label="处罚天数" width="120" />

        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="店铺当前无处罚，阅读愉快！" />
          </div>
        </template>
      </el-table>
    </div>

    <div class="table-section">
      <div class="table-header">
        <h3 class="section-title">店铺处罚及预警</h3>
        <div class="table-actions">
          <el-button size="small">刷新</el-button>
          <el-button size="small">分布</el-button>
        </div>
      </div>
      <el-table :data="warningData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="shop" label="店铺" min-width="150" />
        <el-table-column prop="thisWeekPoints" label="本季度扣分" width="120" />
        <el-table-column prop="unprocessedOrders" label="订单未完成扣分" width="150" />
        <el-table-column prop="returnPenaltyPoints" label="退货发货率扣分" width="150" />
        <el-table-column prop="lateShippingPoints" label="延迟上膛扣分" width="150" />
        <el-table-column prop="otherPoints" label="其他扣分" width="120" />
        <el-table-column prop="shopWarningLevel" label="店铺警告等级" min-width="150" />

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
  performance: '',
});

const penaltyData = ref<any[]>([]);
const warningData = ref<any[]>([]);

// 从后端获取Lazada店铺健康数据
const fetchLazadaHealthData = async () => {
  try {
    const response = await request.post('/health/lazada', query.value);
    if (response) {
      penaltyData.value = response.penalties || [];
      warningData.value = response.warnings || [];
    }
  } catch (error) {
    console.error('获取Lazada店铺健康数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchLazadaHealthData();
});
</script>

<style scoped>
.lazada-health-page {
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
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
}

.stats-card {
  flex: 1;
  min-width: 300px;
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
  min-width: 100px;
  padding: 12px;
  border-radius: 4px;
  text-align: center;
}

.performance-card.excellent {
  background: #e6f7ff;
}

.performance-card.good {
  background: #f6ffed;
}

.performance-card.improve {
  background: #fffbe6;
}

.performance-card.poor {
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

.penalty-cards {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.penalty-card {
  flex: 1;
  min-width: 150px;
  padding: 12px;
  border-radius: 4px;
  text-align: center;
  background: #fff2f0;
}

.penalty-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 4px;
}

.penalty-label {
  font-size: 12px;
  color: #666;
  margin-bottom: 4px;
}

.penalty-icon {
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

