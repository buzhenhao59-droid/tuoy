<template>
  <el-card>
    <template #header>
      <div class="header-row">
        <span>利润明细</span>
        <el-button type="primary" size="small">导出</el-button>
      </div>
    </template>

    <el-form :inline="true" :model="query" class="filter-form">
      <el-form-item label="店铺">
        <el-input v-model="query.shop" placeholder="输入店铺名" />
      </el-form-item>
      <el-form-item label="平台">
        <el-select v-model="query.platform" placeholder="请选择平台" style="width: 160px">
          <el-option label="Shopee" value="shopee" />
          <el-option label="TikTok" value="tiktok" />
          <el-option label="Ozon" value="ozon" />
        </el-select>
      </el-form-item>
      <el-form-item label="日期">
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
        <el-button type="primary" @click="fetchData">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="tableData" stripe style="width: 100%; margin-top: 12px">
      <el-table-column prop="date" label="日期" width="110" />
      <el-table-column prop="platform" label="平台" width="100" />
      <el-table-column prop="shop" label="店铺" width="140" />
      <el-table-column prop="sku" label="SKU" min-width="160" />
      <el-table-column prop="sales" label="销售额" width="120" />
      <el-table-column prop="cost" label="成本" width="120" />
      <el-table-column prop="fee" label="平台费" width="120" />
      <el-table-column prop="profit" label="毛利" width="120" />
      <el-table-column prop="profitRate" label="毛利率" width="100" />
    </el-table>

    <div class="pagination">
      <el-pagination
        background
        layout="total, prev, pager, next, jumper"
        :total="total"
        v-model:current-page="page"
        v-model:page-size="pageSize"
      />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import request from '@/utils/request';

const query = ref({
  shop: '',
  platform: '',
  dates: [] as string[],
});

const tableData = ref([
  {
    date: '2026-03-31',
    platform: 'Shopee',
    shop: '东南亚旗舰店',
    sku: 'SKU-001',
    sales: '¥ 10,000',
    cost: '¥ 6,000',
    fee: '¥ 1,000',
    profit: '¥ 3,000',
    profitRate: '30%',
  },
]);

const total = ref(1);
const page = ref(1);
const pageSize = ref(20);

const fetchData = async () => {
  try {
    const response = await request.post('/profit/detail', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取利润明细数据失败:', error);
  }
};

const reset = () => {
  query.value = { shop: '', platform: '', dates: [] };
  fetchData();
};
</script>

<style scoped>
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.filter-form {
  margin-bottom: 8px;
}
.pagination {
  margin-top: 12px;
  text-align: right;
}
</style>

