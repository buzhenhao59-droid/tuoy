<template>
  <div class="wh-age-page">
    <div class="header-row">
      <span class="title">库龄分析</span>
      <span class="subtitle">每天0点统计前一天的数据</span>
      <div class="header-actions">
        <span class="update-time">更新时间：{{ updateTime }}</span>
        <el-button type="primary" size="small">导出数据报表</el-button>
      </div>
    </div>

    <el-card class="filter-card">
      <div class="filter-section">
        <div class="filter-item">
          <label>仓库：</label>
          <el-radio-group v-model="query.warehouse" size="small">
            <el-radio-button label="default" checked>默认仓库</el-radio-button>
          </el-radio-group>
        </div>

        <div class="filter-row">
          <label>筛选：</label>
          <el-input v-model="query.sku" placeholder="商品SKU：多个用逗号分隔" style="width: 200px" />
          <el-select v-model="query.matchType" placeholder="模糊匹配" style="width: 120px">
            <el-option label="模糊匹配" value="fuzzy" />
          </el-select>
          <el-input v-model="query.name" placeholder="商品名称：多个用逗号分隔,双击输入更多" style="width: 250px" />
          <el-select v-model="query.includeType" placeholder="包含住..." style="width: 100px" />
          <el-select v-model="query.group" placeholder="商品分组：商品分组" style="width: 180px">
            <el-option label="商品分组" value="group" />
          </el-select>
          <el-button type="primary" size="small">查询</el-button>
        </div>
      </div>
    </el-card>

    <el-card class="stats-card">
      <div class="stats-row">
        <div class="stats-item">
          <div class="stats-label">小于30天</div>
          <div class="stats-sub-label">库存数量/库存成本</div>
          <div class="stats-value">0 / ¥0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">30-60天</div>
          <div class="stats-sub-label">库存数量/库存成本</div>
          <div class="stats-value">0 / ¥0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">60-90天</div>
          <div class="stats-sub-label">库存数量/库存成本</div>
          <div class="stats-value">0 / ¥0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">90天以上</div>
          <div class="stats-sub-label">库存数量/库存成本</div>
          <div class="stats-value">0 / ¥0</div>
        </div>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="tableData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="rank" label="排名" width="80" />
        <el-table-column prop="product" label="商品信息" min-width="200" />
        <el-table-column prop="unitCost" label="单价库存成本" width="120" />
        <el-table-column prop="totalStock" label="库存总量" width="120" />
        <el-table-column prop="availableStock" label="可用库存" width="120" />
        <el-table-column prop="reservedStock" label="预占库存" width="120" />
        <el-table-column prop="inTransitStock" label="在途库存" width="120" />
        <el-table-column prop="plannedStock" label="计划库存" width="120" />
        <el-table-column prop="less30Days" label="小于30天" width="150">
          <template #default="scope">
            <div>
              <div>库存数量: {{ scope.row.less30Days?.quantity || 0 }}</div>
              <div>库存成本: ¥{{ scope.row.less30Days?.cost || 0 }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="days30_60" label="30-60天" width="150">
          <template #default="scope">
            <div>
              <div>库存数量: {{ scope.row.days30_60?.quantity || 0 }}</div>
              <div>库存成本: ¥{{ scope.row.days30_60?.cost || 0 }}</div>
            </div>
          </template>
        </el-table-column>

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
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import request from '@/utils/request';

const query = ref({
  warehouse: 'default',
  sku: '',
  matchType: 'fuzzy',
  name: '',
  includeType: '',
  group: 'group',
});

const updateTime = computed(() => {
  const now = new Date();
  return now.toLocaleString('zh-CN');
});

const tableData = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

// 从后端获取仓库库龄数据
const fetchWarehouseAgeData = async () => {
  try {
    const response = await request.post('/wh/age', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取仓库库龄数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchWarehouseAgeData();
});
</script>

<style scoped>
.wh-age-page {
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

.subtitle {
  font-size: 12px;
  color: #666;
  flex: 3;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}

.update-time {
  font-size: 12px;
  color: #999;
}

.filter-card {
  padding: 16px;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-item label,
.filter-row label {
  font-size: 13px;
  color: #666;
  white-space: nowrap;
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
  margin-bottom: 4px;
}

.stats-sub-label {
  font-size: 12px;
  color: #999;
  margin-bottom: 4px;
}

.stats-value {
  font-size: 16px;
  font-weight: 600;
  color: #333;
}

.table-card {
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

