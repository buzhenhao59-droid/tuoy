<template>
  <div class="wh-sales-page">
    <div class="header-row">
      <span class="title">商品销售</span>
      <span class="subtitle">每天0点统计前一天的数据，仅统计已销售出库/退货入库的商品，不包含预占库存的商品</span>
      <div class="header-actions">
        <span class="update-time">更新时间：{{ updateTime }}</span>
        <el-button type="primary" size="small">导出数据报表</el-button>
      </div>
    </div>

    <el-card class="filter-card">
      <div class="filter-section">
        <div class="filter-item">
          <label>店铺：</label>
          <el-checkbox v-model="query.selectAllShops">全选</el-checkbox>
          <el-select v-model="query.shop" placeholder="请选择店铺" style="width: 120px" />
        </div>
        
        <div class="filter-item">
          <label>仓库：</label>
          <el-checkbox v-model="query.selectAllWarehouses" checked>全选</el-checkbox>
          <el-checkbox v-model="query.defaultWarehouse" checked>默认仓库</el-checkbox>
          <el-button size="small" type="text" style="color: #1890ff">展开&gt;&gt;</el-button>
        </div>

        <div class="filter-row">
          <label>筛选：</label>
          <el-select v-model="query.skuType" placeholder="商品SKU" style="width: 100px">
            <el-option label="商品SKU" value="sku" />
          </el-select>
          <el-input v-model="query.sku" placeholder="多个用逗号分隔,双击输入更多" style="width: 200px" />
          <el-select v-model="query.matchType" placeholder="模糊匹配" style="width: 120px">
            <el-option label="模糊匹配" value="fuzzy" />
          </el-select>
          <el-select v-model="query.nameType" placeholder="中文名称" style="width: 100px">
            <el-option label="中文名称" value="name" />
          </el-select>
          <el-input v-model="query.name" placeholder="多个用逗号分隔,双击输入更多" style="width: 200px" />
          <el-select v-model="query.includeType" placeholder="包含住..." style="width: 100px" />
          <el-select v-model="query.group" placeholder="商品分组：商品分组" style="width: 180px">
            <el-option label="商品分组" value="group" />
          </el-select>
        </div>

        <div class="filter-row">
          <label>时间：</label>
          <el-radio-group v-model="query.timeRange" size="small">
            <el-radio-button label="yesterday" checked>昨天</el-radio-button>
            <el-radio-button label="7days">近7天</el-radio-button>
            <el-radio-button label="30days">近30天</el-radio-button>
          </el-radio-group>
          <el-date-picker
            v-model="query.dates"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 220px"
          />
          <el-button type="primary" size="small">搜索</el-button>
        </div>
      </div>
    </el-card>

    <el-card class="stats-card">
      <div class="stats-row">
        <div class="stats-item">
          <div class="stats-label">商品种数</div>
          <div class="stats-value">0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">商品销量</div>
          <div class="stats-value">0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">销售金额</div>
          <div class="stats-value">¥ 0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">商品成本</div>
          <div class="stats-value">¥ 0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">退货数量</div>
          <div class="stats-value">0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">退款金额</div>
          <div class="stats-value">¥ 0</div>
        </div>
        <div class="stats-item">
          <div class="stats-label">退款成本</div>
          <div class="stats-value">¥ 0</div>
        </div>
      </div>
    </el-card>

    <el-card class="table-card">
      <el-table :data="tableData" border :header-cell-style="{ background: '#fafafa' }">
        <el-table-column prop="rank" label="排名" width="80" />
        <el-table-column prop="product" label="商品信息" min-width="200" />
        <el-table-column prop="selfOrderCount" label="自营仓销售订单量" width="150" />
        <el-table-column prop="thirdOrderCount" label="三方仓销售订单量" width="150" />
        <el-table-column prop="selfSales" label="自营仓销量" width="120" />
        <el-table-column prop="thirdSales" label="三方仓销量" width="120" />
        <el-table-column prop="salesAmount" label="销售金额" width="120" />
        <el-table-column prop="selfCost" label="自营仓商品成本" width="150" />
        <el-table-column prop="thirdCost" label="三方仓商品成本" width="150" />
        <el-table-column prop="returnQuantity" label="退货数量" width="120" />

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
  selectAllShops: false,
  shop: '',
  selectAllWarehouses: true,
  defaultWarehouse: true,
  skuType: 'sku',
  sku: '',
  matchType: 'fuzzy',
  nameType: 'name',
  name: '',
  includeType: '',
  group: 'group',
  timeRange: 'yesterday',
  dates: [] as string[],
});

const updateTime = computed(() => {
  const now = new Date();
  return now.toLocaleString('zh-CN');
});

const tableData = ref<any[]>([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

// 从后端获取仓库销量数据
const fetchWarehouseSalesData = async () => {
  try {
    const response = await request.post('/wh/sales', {
      ...query.value,
      page: page.value,
      pageSize: pageSize.value,
    });
    if (response && response.list) {
      tableData.value = response.list;
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取仓库销量数据失败:', error);
  }
};

// 页面加载时获取数据
onMounted(() => {
  fetchWarehouseSalesData();
});
</script>

<style scoped>
.wh-sales-page {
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

