<template>
  <div class="shein-half-settle-page">
    <div class="header-row">
      <span class="title">SHEIN结算（半）</span>
    </div>

    <div class="tab-section">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="店铺" name="shop" />
        <el-tab-pane label="订单" name="order" />
      </el-tabs>
    </div>

    <div class="filter-section">
      <div class="filter-row">
        <div class="filter-item">
          <label>收款状态：</label>
          <el-button type="primary" size="small">已收款</el-button>
          <el-button size="small">未收款</el-button>
        </div>

        <div class="filter-item">
          <label>店 铺：</label>
          <el-select v-model="query.shop" placeholder="全选" style="width: 120px">
            <el-option label="全选" value="" />
          </el-select>
        </div>

        <div class="filter-item">
          <label>收款时间：</label>
          <el-date-picker
            v-model="query.date"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            style="width: 120px"
          />
          <span>至</span>
          <el-date-picker
            v-model="query.endDate"
            type="month"
            placeholder="选择月份"
            value-format="YYYY-MM"
            style="width: 120px"
          />
        </div>

        <div class="filter-item">
          <label>搜索条件：</label>
          <el-input v-model="query.keyword" placeholder="双击输入更多" style="width: 200px" />
          <el-select v-model="query.matchType" placeholder="精确匹配" style="width: 120px">
            <el-option label="精确匹配" value="exact" />
          </el-select>
          <el-button type="primary" size="small">搜索</el-button>
          <el-button size="small">重置</el-button>
        </div>

        <div class="filter-item" style="margin-left: auto">
          <el-select v-model="query.displayType" placeholder="按批次单显示" style="width: 120px">
            <el-option label="按批次单显示" value="batch" />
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
        <el-table-column prop="receiveTime" label="按收款时间" width="150" sortable />
        <el-table-column prop="batchId" label="批次单ID" min-width="150" />
        <el-table-column prop="shop" label="店铺" min-width="150" />
        <el-table-column prop="receiveAmount" label="收款金额" width="120" />
        <el-table-column prop="settleAmount" label="结算金额" width="120" />
        <el-table-column prop="grossMargin" label="毛利率" width="100" />
        <el-table-column prop="receiveType" label="收款类型" width="120" />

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
import { ArrowDown } from '@element-plus/icons-vue';
import request from '@/utils/request';

const activeTab = ref('shop');

const query = ref({
  shop: '',
  date: '',
  endDate: '',
  keyword: '',
  matchType: 'exact',
  displayType: 'batch',
});

const tableData = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

// 从后端获取SHEIN结算数据
const fetchSheinSettleData = async () => {
  try {
    const response = await request.post('/settle/shein', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取SHEIN结算数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchSheinSettleData();
});
</script>

<style scoped>
.shein-half-settle-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.header-row {
  margin-bottom: 8px;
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

