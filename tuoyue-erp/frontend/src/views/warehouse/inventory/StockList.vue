<template>
  <div class="page-stack warehouse-stock-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">库存查询</div>
          <div class="panel-subtitle">支持按商品汇总或按库位明细查看当前库存，并可导出 Excel</div>
        </div>
        <el-button type="primary" @click="doExport">导出库存</el-button>
      </div>

      <el-form :inline="true" class="filter-bar">
        <el-form-item label="按商品汇总">
          <el-switch v-model="aggregateByItem" @change="refresh" />
        </el-form-item>
        <el-form-item v-if="!aggregateByItem" label="商品 ID">
          <el-input v-model="filters.item" clearable style="width: 140px" @keyup.enter="refresh" />
        </el-form-item>
        <el-form-item v-if="!aggregateByItem" label="库位 ID">
          <el-input v-model="filters.location" clearable style="width: 140px" @keyup.enter="refresh" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="refresh">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe class="stock-table">
        <template v-if="aggregateByItem">
          <el-table-column prop="item_code" label="商品编码" width="160" />
          <el-table-column prop="item_name" label="商品名称" min-width="220" />
          <el-table-column prop="quantity" label="库存数量" width="140" />
        </template>
        <template v-else>
          <el-table-column prop="item_code" label="商品编码" width="140" />
          <el-table-column prop="item_name" label="商品名称" min-width="180" />
          <el-table-column prop="location_code" label="库位编码" width="160" />
          <el-table-column prop="quantity" label="库存数量" width="120" />
          <el-table-column prop="updated_at" label="更新时间" min-width="180" />
        </template>
      </el-table>

      <div class="table-footer" v-if="!aggregateByItem">
        <div class="summary">共 {{ total }} 条库存记录</div>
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
import { ElMessage } from 'element-plus'
import { exportStock, getStockList, getStockListByItem, type StockItem } from '@/api/warehouse'

const loading = ref(false)
const list = ref<StockItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const aggregateByItem = ref(true)
const filters = reactive({ item: '', location: '' })

async function refresh() {
  loading.value = true
  try {
    if (aggregateByItem.value) {
      const data = await getStockListByItem()
      list.value = data.results || []
      total.value = data.count ?? list.value.length
      return
    }

    const data = await getStockList({
      page: page.value,
      page_size: pageSize.value,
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
  filters.item = ''
  filters.location = ''
  page.value = 1
  refresh()
}

async function doExport() {
  const blob = await exportStock()
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'warehouse-stock.xlsx'
  link.click()
  window.URL.revokeObjectURL(url)
  ElMessage.success('库存导出成功')
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-stock-page {
  height: 100%;
  min-height: 0;
}
.filter-bar {
  margin-top: 6px;
}
.table-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.stock-table {
  flex: 1;
  min-height: 0;
}
.table-footer {
  margin-top: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.summary {
  color: #64748b;
  font-size: 13px;
}
</style>
