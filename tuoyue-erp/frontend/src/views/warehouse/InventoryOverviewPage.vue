<template>
  <div class="page-stack warehouse-overview-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">库存看板</div>
          <div class="panel-subtitle">聚焦库存核心指标、预警商品和仓储基础概览</div>
        </div>
        <el-button type="primary" @click="refresh">刷新数据</el-button>
      </div>
    </section>

    <section class="panel-section">
      <div class="panel-title panel-title--sm">核心指标</div>
      <el-row :gutter="16" class="stat-row">
        <el-col :span="6" v-for="card in statCards" :key="card.label">
          <el-card shadow="hover" class="stat-card">
            <div class="stat-label">{{ card.label }}</div>
            <div class="stat-value">{{ card.value }}</div>
            <div class="stat-hint">{{ card.hint }}</div>
          </el-card>
        </el-col>
      </el-row>
    </section>

    <section class="panel-section">
      <div class="panel-title panel-title--sm">预警与概览</div>
      <el-row :gutter="16" class="detail-row">
        <el-col :span="14">
          <el-card shadow="never">
            <template #header>低库存商品</template>
            <el-table v-loading="loading" :data="overview.low_stock_list || []" border stripe>
              <el-table-column prop="code" label="SKU 编码" width="140" />
              <el-table-column prop="name" label="商品名称" min-width="220" />
              <el-table-column prop="min_stock" label="警戒线" width="100" />
              <el-table-column prop="current" label="当前库存" width="100" />
            </el-table>
          </el-card>
        </el-col>
        <el-col :span="10">
          <el-card shadow="never" class="summary-card">
            <template #header>仓储概览</template>
            <div class="summary-list">
              <div class="summary-item">
                <span>仓库数量</span>
                <strong>{{ warehouseCount }}</strong>
              </div>
              <div class="summary-item">
                <span>库位数量</span>
                <strong>{{ locationCount }}</strong>
              </div>
              <div class="summary-item">
                <span>预警商品数</span>
                <strong>{{ overview.low_stock_count ?? 0 }}</strong>
              </div>
              <div class="summary-item">
                <span>建议动作</span>
                <strong>{{ actionHint }}</strong>
              </div>
            </div>
          </el-card>
        </el-col>
      </el-row>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { fetchDashboardOverview } from '@/api/dashboard'
import { getLocationList, getWarehouseList } from '@/api/warehouse'

const loading = ref(false)
const overview = ref<Record<string, any>>({})
const warehouseCount = ref(0)
const locationCount = ref(0)

const statCards = computed(() => [
  {
    label: '今日入库',
    value: overview.value.inbound_today ?? '-',
    hint: '当日完成入库单量'
  },
  {
    label: '今日出库',
    value: overview.value.outbound_today ?? '-',
    hint: '当日完成出库单量'
  },
  {
    label: '低库存预警',
    value: overview.value.low_stock_count ?? 0,
    hint: '需优先补货的商品'
  },
  {
    label: 'SKU 总量',
    value: overview.value.productCount ?? '-',
    hint: '当前仓储商品池'
  }
])

const actionHint = computed(() => {
  const warningCount = Number(overview.value.low_stock_count ?? 0)
  if (warningCount > 10) return '优先补货'
  if (warningCount > 0) return '持续跟进'
  return '库存稳定'
})

async function refresh() {
  loading.value = true
  try {
    const [dashboard, warehouses, locations] = await Promise.all([
      fetchDashboardOverview(),
      getWarehouseList(),
      getLocationList({ page: 1, page_size: 1 }),
    ])
    overview.value = dashboard || {}
    warehouseCount.value = warehouses.results?.length || 0
    locationCount.value = locations.count ?? 0
  } finally {
    loading.value = false
  }
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-overview-page { height: 100%; min-height: 0; }
.stat-row { margin-top: 10px; }
.detail-row { margin-top: 10px; }

.stat-card {
  min-height: 138px;
}

.stat-label {
  color: #64748b;
  font-size: 13px;
}

.stat-value {
  margin-top: 12px;
  font-size: 30px;
  font-weight: 700;
  color: #111827;
}

.stat-hint {
  margin-top: 12px;
  color: #94a3b8;
  font-size: 12px;
}

.summary-card {
  height: 100%;
}

.summary-list {
  display: grid;
  gap: 14px;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: #475569;
}

.summary-item strong {
  color: #111827;
}
</style>
