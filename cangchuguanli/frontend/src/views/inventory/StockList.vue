<template>
  <div>
    <h2 class="page-title">库存查询</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="按物品汇总">
          <el-switch v-model="byItem" @change="load" />
        </el-form-item>
        <el-form-item v-if="!byItem" label="物品">
          <el-input v-model="filters.item" placeholder="物品ID" clearable style="width:100px" />
        </el-form-item>
        <el-form-item v-if="!byItem" label="库位">
          <el-input v-model="filters.location" placeholder="库位ID" clearable style="width:100px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button type="success" @click="doExport">导出Excel</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <template v-if="byItem">
          <el-table-column prop="item_code" label="物品编码" width="120" />
          <el-table-column prop="item_name" label="物品名称" min-width="140" />
          <el-table-column prop="quantity" label="数量" width="120" />
        </template>
        <template v-else>
          <el-table-column prop="item_code" label="物品编码" width="120" />
          <el-table-column prop="item_name" label="物品名称" min-width="120" />
          <el-table-column prop="location_code" label="库位" width="140" />
          <el-table-column prop="quantity" label="数量" width="100" />
          <el-table-column prop="updated_at" label="更新时间" width="160" />
        </template>
      </el-table>
      <template v-if="!byItem">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next"
          class="pagination"
          @current-change="load"
          @size-change="load"
        />
      </template>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getStockList, getStockListByItem, exportStock } from '../../api/inventory'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const byItem = ref(true)
const filters = ref({ item: '', location: '' })

async function load() {
  loading.value = true
  try {
    if (byItem.value) {
      const res = await getStockListByItem()
      const d = res.data || res
      list.value = d.results || []
      total.value = list.value.length
    } else {
      const res = await getStockList({
        page: page.value,
        page_size: pageSize.value,
        item: filters.value.item || undefined,
        location: filters.value.location || undefined,
      })
      const d = res.data || res
      list.value = d.results || []
      total.value = d.count ?? 0
    }
  } finally {
    loading.value = false
  }
}

async function doExport() {
  const res = await exportStock()
  const blob = res.data
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'stock.xlsx'
  a.click()
  window.URL.revokeObjectURL(url)
  ElMessage.success('导出成功')
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.filter { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
