<template>
  <div class="tiktok-settle-page">
    <div class="header-row">
      <span class="title">TikTok结算</span>
      <el-button type="warning" size="small">
        <el-icon><Close /></el-icon>
        请选择店铺
      </el-button>
    </div>

    <div class="tab-section">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="付款单" name="payment" />
        <el-tab-pane label="结算单" name="settle" />
        <el-tab-pane label="订单" name="order" />
      </el-tabs>
    </div>

    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label>店 铺：</label>
          <el-checkbox v-model="query.selectAllShops">全选</el-checkbox>
        </div>

        <div class="filter-item" style="margin-left: auto">
          <el-button size="small" type="text" style="color: #1890ff">更多&gt;&gt;</el-button>
        </div>
      </div>

      <div class="filter-row">
        <div class="filter-item">
          <label>筛 选：</label>
          <el-select v-model="query.filterType" placeholder="付款发起时间" style="width: 120px">
            <el-option label="付款发起时间" value="paymentTime" />
          </el-select>
          <el-date-picker
            v-model="query.dates"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 220px"
          />
          <el-select v-model="query.idType" placeholder="付款单ID" style="width: 120px">
            <el-option label="付款单ID" value="paymentId" />
          </el-select>
          <el-input v-model="query.keyword" placeholder="双击输入更多" style="width: 200px" />
          <el-select v-model="query.matchType" placeholder="精确匹配" style="width: 120px">
            <el-option label="精确匹配" value="exact" />
          </el-select>
          <el-select v-model="query.paymentStatus" placeholder="付款状态" style="width: 120px">
            <el-option label="全部" value="all" />
          </el-select>
          <el-button type="primary" size="small">搜索</el-button>
          <el-button size="small">重置</el-button>
        </div>

        <div class="filter-item" style="margin-left: auto">
          <el-select v-model="query.displayType" placeholder="按付款单显示" style="width: 120px">
            <el-option label="按付款单显示" value="payment" />
          </el-select>
          <el-button type="primary" size="small">
            导出数据
            <el-dropdown>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>导出Excel</el-dropdown-item>
                  <el-dropdown-item>导出CSV</el-dropdown-item>
                </el-dropdown-menu>
              </template>
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-dropdown>
          </el-button>
        </div>
      </div>
    </div>

    <div class="table-section">
      <el-table :data="tableData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="paymentTime" label="付款发起时间" width="180" sortable />
        <el-table-column prop="paymentId" label="付款单ID" min-width="150" />
        <el-table-column prop="paymentStatus" label="付款状态" width="120" />
        <el-table-column prop="paymentCompleteTime" label="付款完成时间" width="180" sortable />
        <el-table-column prop="shop" label="店铺" min-width="150" />
        <el-table-column prop="settleAmount" label="结算金额" width="120" />
        <el-table-column prop="paymentAmount" label="付款金额" width="120" />
        <el-table-column prop="exchangeRate" label="汇率" width="100" />

        <template #empty>
          <div class="empty-wrapper">
            <el-empty description="暂无数据" />
          </div>
        </template>
      </el-table>

      <div class="footer-bar">
        <div class="footer-left">
          <el-button size="small">全选</el-button>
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
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ArrowDown, Close } from '@element-plus/icons-vue';
import request from '@/utils/request';

const activeTab = ref('payment');

const query = ref({
  selectAllShops: false,
  filterType: 'paymentTime',
  dates: [] as string[],
  idType: 'paymentId',
  keyword: '',
  matchType: 'exact',
  paymentStatus: 'all',
  displayType: 'payment',
});

const tableData = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

// 从后端获取TikTok结算数据
const fetchTikTokSettleData = async () => {
  try {
    const response = await request.post('/settle/tiktok', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取TikTok结算数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchTikTokSettleData();
});
</script>

<style scoped>
.tiktok-settle-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header-row {
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.tab-section {
  margin-bottom: 8px;
}

.filter-section {
  margin-bottom: 8px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 8px;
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

.table-section {
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  padding: 16px;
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

