<template>
  <div class="ozon-settle-page">
    <div class="header-row">
      <span class="title">Ozon结算</span>
      <el-button type="warning" size="small">
        <el-icon><Close /></el-icon>
        请选择店铺
      </el-button>
    </div>

    <div class="tab-section">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="店铺余额" name="balance" />
        <el-tab-pane label="结算明细" name="detail" />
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
          <label>统计日期：</label>
          <el-date-picker
            v-model="query.dates"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 220px"
          />
          <el-button type="primary" size="small">搜索</el-button>
          <el-button size="small">重置</el-button>
        </div>
      </div>
    </div>

    <div class="stats-section">
      <div class="stats-card">
        <div class="stats-label">当前余额</div>
        <div class="stats-value">0.00</div>
      </div>
      <div class="stats-card">
        <div class="stats-label">本月已累积</div>
        <div class="stats-value">0.00</div>
      </div>
      <div class="stats-card">
        <div class="stats-label">本月已支付</div>
        <div class="stats-value">0.00</div>
      </div>
    </div>

    <div class="table-section">
      <div class="table-header">
        <el-select v-model="query.displayType" placeholder="按时间显示" style="width: 120px">
          <el-option label="按时间显示" value="time" />
        </el-select>
        <div class="table-actions">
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
      <el-table :data="tableData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column type="selection" width="40" />
        <el-table-column prop="date" label="日期" width="150" sortable />
        <el-table-column prop="shop" label="店铺" min-width="150" />
        <el-table-column prop="initialBalance" label="期初余额" width="120" />
        <el-table-column prop="accumulated" label="已累积" width="120" />
        <el-table-column prop="paid" label="已支付" width="120" />
        <el-table-column prop="finalBalance" label="期末余额" width="120" />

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

const activeTab = ref('balance');

const query = ref({
  selectAllShops: false,
  dates: [] as string[],
  displayType: 'time',
});

const tableData = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

// 从后端获取Ozon结算数据
const fetchOzonSettleData = async () => {
  try {
    const response = await request.post('/settle/ozon', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取Ozon结算数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchOzonSettleData();
});
</script>

<style scoped>
.ozon-settle-page {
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

.stats-section {
  display: flex;
  gap: 16px;
  margin-bottom: 8px;
}

.stats-card {
  flex: 1;
  padding: 16px;
  background: #ffffff;
  border-radius: 4px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  text-align: center;
}

.stats-label {
  font-size: 13px;
  color: #666;
  margin-bottom: 8px;
}

.stats-value {
  font-size: 18px;
  font-weight: 600;
  color: #333;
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

