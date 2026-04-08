<template>
  <div class="sales-page">
    <div class="header-row">
      <span class="title">商品销量</span>
      <el-button size="small">+多选</el-button>
    </div>

    <el-card class="filter-card">
      <el-form :inline="true" :model="query" class="filter-form">
        <el-form-item label="平台">
          <el-select v-model="query.platform" placeholder="去授权" style="width: 160px">
            <el-option label="全部" value="" />
            <el-option label="Shopee" value="shopee" />
            <el-option label="TikTok" value="tiktok" />
            <el-option label="Ozon" value="ozon" />
          </el-select>
        </el-form-item>
        <el-form-item label="店铺">
          <el-select v-model="query.shop" placeholder="全部" style="width: 160px" />
        </el-form-item>
        <el-form-item label="统计时间">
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
          <el-select v-model="query.skuType" placeholder="商品SKU" style="width: 140px">
            <el-option label="商品SKU" value="sku" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input v-model="query.sku" placeholder="请输入商品SKU" style="width: 220px" />
        </el-form-item>
        <el-form-item>
          <el-select v-model="query.matchType" placeholder="模糊匹配" style="width: 140px">
            <el-option label="模糊匹配" value="fuzzy" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-select v-model="query.status" placeholder="商品状态" style="width: 140px">
            <el-option label="选择" value="" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="trend-card">
      <template #header>
        <div class="trend-header">
          <div class="trend-title">
            <span>汇总趋势</span>
          </div>
          <el-radio-group v-model="trendGranularity" size="small">
            <el-radio-button label="day">天</el-radio-button>
            <el-radio-button label="week">周</el-radio-button>
            <el-radio-button label="month">月</el-radio-button>
          </el-radio-group>
        </div>
      </template>
      <div class="chart-placeholder">趋势图占位（后续接入图表）</div>
    </el-card>

    <el-card class="table-card">
      <div class="table-toolbar">
        <el-select v-model="tableShowType" size="small" style="width: 140px">
          <el-option label="按天显示销量" value="day" />
          <el-option label="按周显示销量" value="week" />
          <el-option label="按月显示销量" value="month" />
        </el-select>
        <div class="table-actions">
          <el-button size="small">帮助说明</el-button>
          <el-button size="small">隐藏图表</el-button>
          <el-button size="small" type="primary">导出数据</el-button>
          <el-button size="small">列配置</el-button>
        </div>
      </div>

      <el-table :data="tableData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="product" label="商品信息" min-width="220" />
        <el-table-column prop="sku" label="商品SKU" min-width="160" />
        <el-table-column prop="trend" label="趋势" width="90" />
        <el-table-column prop="stock" label="库存" width="100" />
        <el-table-column prop="availableDays" label="可售天数" width="120" />
        <el-table-column prop="avg7Days" label="近7天日均销量" width="150" />
        <el-table-column prop="avg30Days" label="近30天日均销量" width="160" />
        <el-table-column prop="totalSales" label="总销量" width="110" />
        <el-table-column prop="action" label="操作" width="100" />

        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="暂无数据" />
          </div>
        </template>
      </el-table>

      <div class="footer-bar">
        <div class="footer-left">
          <el-checkbox v-model="allSelected">全选</el-checkbox>
          <el-button size="small">反选</el-button>
          <span class="hint">0条</span>
        </div>
        <div class="footer-right">
          <el-pagination
            background
            layout="prev, pager, next, jumper, sizes"
            :total="total"
            v-model:current-page="page"
            v-model:page-size="pageSize"
            :page-sizes="[20, 50, 100]"
          />
          <span class="page-info">共1页</span>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import request from '@/utils/request';

const query = ref({
  platform: '',
  shop: '',
  dates: [] as string[],
  skuType: 'sku',
  sku: '',
  matchType: 'fuzzy',
  status: '',
});

const trendGranularity = ref<'day' | 'week' | 'month'>('day');
const tableShowType = ref<'day' | 'week' | 'month'>('day');

const tableData = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

const allSelected = ref(false);

const handleSearch = async () => {
  try {
    const response = await request.post('/ops/sales', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取商品销量数据失败:', error);
  }
};

const handleReset = () => {
  query.value = {
    platform: '',
    shop: '',
    dates: [],
    skuType: 'sku',
    sku: '',
    matchType: 'fuzzy',
    status: '',
  };
  handleSearch();
};
</script>

<style scoped>
.sales-page {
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

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.trend-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.trend-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #111827;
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

.table-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  gap: 8px;
}

.table-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.empty-wrapper {
  padding: 24px 0;
}

.footer-bar {
  margin-top: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #666;
}

.footer-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-info {
  font-size: 12px;
  color: #666;
}

.hint {
  margin-left: 4px;
}
</style>

