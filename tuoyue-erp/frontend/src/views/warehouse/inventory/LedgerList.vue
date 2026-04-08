<template>
  <div class="page-stack warehouse-ledger-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">库存流水</div>
          <div class="panel-subtitle">按商品、库位、变动类型追踪库存流水</div>
        </div>
      </div>
      <el-form :inline="true" class="filter-bar">
        <el-form-item label="商品">
          <el-select v-model="filters.item" clearable filterable style="width: 220px">
            <el-option v-for="item in items" :key="item.id" :label="`${item.code} / ${item.name}`" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="库位">
          <el-select v-model="filters.location" clearable filterable style="width: 220px">
            <el-option v-for="location in locations" :key="location.id" :label="location.code || String(location.id)" :value="location.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="变动类型">
          <el-select v-model="filters.change_type" clearable style="width: 140px">
            <el-option label="入库" value="in" />
            <el-option label="出库" value="out" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="refresh">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="created_at" label="时间" min-width="180" />
        <el-table-column prop="item_code" label="商品编码" width="150" />
        <el-table-column prop="item_name" label="商品名称" min-width="180" />
        <el-table-column prop="location_code" label="库位" width="150" />
        <el-table-column label="类型" width="100">
          <template #default="{ row }">
            <el-tag :type="row.change_type === 'in' ? 'success' : 'warning'" size="small">
              {{ row.change_type === 'in' ? '入库' : '出库' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quantity_before" label="变动前" width="100" />
        <el-table-column prop="quantity_change" label="变动量" width="100" />
        <el-table-column prop="quantity_after" label="变动后" width="100" />
        <el-table-column prop="operator_name" label="操作人" width="120" />
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 条流水</div>
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next"
          @current-change="refresh"
          @size-change="refresh"
        />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { getLedgerList, getLocationList, type LocationItem, type StockLedgerItem } from '@/api/warehouse'
import { getItemList, type ItemItem } from '@/api/items'

const loading = ref(false)
const list = ref<StockLedgerItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const items = ref<ItemItem[]>([])
const locations = ref<LocationItem[]>([])
const filters = reactive({ change_type: '', item: undefined as number | undefined, location: undefined as number | undefined })

async function loadOptions() {
  const [itemData, locationData] = await Promise.all([
    getItemList({ page: 1, page_size: 500 }),
    getLocationList({ page: 1, page_size: 500 }),
  ])
  items.value = itemData.results || []
  locations.value = locationData.results || []
}

async function refresh() {
  loading.value = true
  try {
    const data = await getLedgerList({
      page: page.value,
      page_size: pageSize.value,
      change_type: filters.change_type || undefined,
      item: filters.item || undefined,
      location: filters.location || undefined,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.change_type = ''
  filters.item = undefined
  filters.location = undefined
  page.value = 1
  refresh()
}

onMounted(async () => {
  await loadOptions()
  await refresh()
})
</script>

<style scoped>
.warehouse-ledger-page { height: 100%; min-height: 0; }
.filter-bar { margin-top: 6px; }
.table-section { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.table-section :deep(.el-table) { flex: 1; min-height: 0; }
.table-footer { margin-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.summary { color: #64748b; font-size: 13px; }
</style>
