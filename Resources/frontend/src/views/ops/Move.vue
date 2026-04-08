<template>
  <div class="move-page">
    <div class="header-row">
      <span class="title">动销分析</span>
      <el-button type="primary" size="small">导出当前数据</el-button>
    </div>

    <el-card class="filter-card">
      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item label="平台">
          <el-select v-model="query.platform" placeholder="全部" style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="Shopee" value="shopee" />
            <el-option label="TikTok" value="tiktok" />
            <el-option label="Ozon" value="ozon" />
          </el-select>
        </el-form-item>
        <el-form-item label="店铺组">
          <el-select v-model="query.shopGroup" placeholder="未绑定店铺" style="width: 200px" />
        </el-form-item>
        <el-form-item label="时间">
          <el-radio-group v-model="query.dateType" size="small">
            <el-radio-button label="today">昨天</el-radio-button>
            <el-radio-button label="7d">7天内</el-radio-button>
            <el-radio-button label="30d">30天内</el-radio-button>
          </el-radio-group>
        </el-form-item>
        <el-form-item>
          <el-date-picker
            v-model="query.dates"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="chart-card">
      <template #header>
        <div class="chart-header">
          <span>数据指标构成图</span>
          <el-select v-model="chartMetric" size="small" style="width: 120px">
            <el-option label="按天" value="day" />
            <el-option label="按周" value="week" />
          </el-select>
        </div>
      </template>
      <div class="chart-placeholder">图表占位，后续接入动销指标曲线/柱状图</div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="[]" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="date" label="日期" width="120" />
        <el-table-column prop="productTotal" label="产品总数" width="120" />
        <el-table-column prop="activeCount" label="在售产品数" width="120" />
        <el-table-column prop="activeRate" label="在售产品占比" width="140" />
        <el-table-column prop="newActiveCount" label="新增在售产品数" width="150" />
        <el-table-column prop="moveRate" label="动销率" width="120" />
        <el-table-column prop="newMoveCount" label="新增动销产品数" width="150" />
        <el-table-column prop="newMoveRate" label="新增动销产品占比" width="170" />

        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="暂无数据" />
          </div>
        </template>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import request from '@/utils/request';

const query = ref({
  platform: '',
  shopGroup: '',
  dateType: '7d',
  dates: [] as string[],
});

const chartMetric = ref<'day' | 'week'>('day');

const handleSearch = async () => {
  try {
    const response = await request.post('/ops/analysis', query.value);
    // 这里可以根据返回的数据更新页面
    console.log('动销分析数据:', response);
  } catch (error) {
    console.error('获取动销分析数据失败:', error);
  }
};
</script>

<style scoped>
.move-page {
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

.filter-card,
.chart-card,
.table-card {
  margin-top: 4px;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 13px;
}

.chart-placeholder {
  height: 220px;
  border-radius: 4px;
  border: 1px dashed #e5e7eb;
  background: #fafafa;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #9ca3af;
}

.empty-wrapper {
  padding: 24px 0;
}
</style>

