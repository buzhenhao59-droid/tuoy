<template>
  <div class="customer-dist-page">
    <div class="header-row">
      <span class="title">客户分布</span>
      <el-button type="primary" size="small">导出数据报表</el-button>
      <div class="update-time">
        更新时间：{{ updateTime }}
      </div>
    </div>

    <el-card class="filter-card">
      <div class="filter-row">
        <div class="filter-item">
          <label>平台：</label>
          <el-checkbox v-model="query.selectAllPlatforms">全选</el-checkbox>
        </div>
        
        <div class="filter-item">
          <label>店铺：</label>
          <el-select v-model="query.shop" placeholder="未授权店铺" style="width: 120px">
            <el-option label="未授权店铺" value="" />
          </el-select>
          <el-button size="small" type="text" style="color: #1890ff">去授权</el-button>
        </div>

        <div class="filter-item">
          <label>时间：</label>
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
          <el-button type="primary" size="small">查询</el-button>
        </div>

        <div class="filter-item" style="margin-left: auto">
          <el-select v-model="query.customerType" placeholder="客户数" style="width: 120px">
            <el-option label="客户数" value="count" />
          </el-select>
        </div>
      </div>
    </el-card>

    <el-card class="chart-card">
      <div class="chart-placeholder">图表占位（后续接入图表）</div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="tableData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="country" label="国家/地区" min-width="120" />
        <el-table-column prop="customerCount" label="客户数(个)" width="100" />
        <el-table-column prop="orderCount" label="订单笔数(笔)" width="120" />
        <el-table-column prop="orderAmount" label="订单总金额(元)" width="140" />
        <el-table-column prop="paymentAmount" label="付款总金额(元)" width="140" />
        <el-table-column prop="paymentOrderCount" label="付款订单笔数(笔)" width="150" />
        <el-table-column prop="paymentCustomerCount" label="付款客户数(个)" width="150" />
        <el-table-column prop="refundAmount" label="退款总金额(元)" width="140" />
        <el-table-column prop="refundOrderCount" label="退款订单笔数(笔)" width="150" />
        <el-table-column prop="refundCustomerCount" label="退款客户数(个)" width="150" />
        <el-table-column prop="averageOrderValue" label="客单价(元)" width="120" />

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
import { ref, computed, onMounted } from 'vue';
import request from '@/utils/request';

const query = ref({
  selectAllPlatforms: false,
  shop: '',
  timeRange: '7days',
  dates: [] as string[],
  customerType: 'count',
});

const updateTime = computed(() => {
  const now = new Date();
  return now.toLocaleString('zh-CN');
});

const tableData = ref<any[]>([]);

// 从后端获取客户分布数据
const fetchCustomerDistData = async () => {
  try {
    const response = await request.post('/ops/customerdist', query.value);
    if (response && response.list) {
      tableData.value = response.list;
    }
  } catch (error) {
    console.error('获取客户分布数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchCustomerDistData();
});
</script>

<style scoped>
.customer-dist-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.header-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.title {
  font-size: 16px;
  font-weight: 600;
  flex: 1;
}

.update-time {
  font-size: 12px;
  color: #999;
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

.empty-wrapper {
  padding: 24px 0;
}
</style>

