<template>
  <div>
    <h2 class="page-title">物品管理</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="关键词">
          <el-input v-model="filters.search" placeholder="编码/名称" clearable style="width:180px" @keyup.enter="load" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button v-if="userStore.canEdit" type="success" @click="$router.push('/items/add')">新增</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="code" label="物品编码" width="120" sortable="custom" />
        <el-table-column prop="name" label="名称" min-width="120" />
        <el-table-column prop="spec" label="规格型号" width="120" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="category_name" label="分类" width="100" />
        <el-table-column prop="default_supplier_name" label="默认供应商" width="120" />
        <el-table-column prop="min_stock" label="警戒线" width="90" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="showBarcode(row)">条形码</el-button>
            <el-button link type="primary" @click="showQr(row)">二维码</el-button>
            <el-button v-if="userStore.canEdit" link type="primary" @click="$router.push(`/items/${row.id}/edit`)">编辑</el-button>
            <el-button v-if="userStore.canEdit" link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, sizes, prev, pager, next"
        class="pagination"
        @current-change="load"
        @size-change="load"
      />
    </el-card>
    <el-dialog v-model="barcodeVisible" title="条形码" width="360">
      <img v-if="barcodeUrl" :src="barcodeUrl" style="max-width:100%" />
    </el-dialog>
    <el-dialog v-model="qrVisible" title="二维码" width="280">
      <img v-if="qrUrl" :src="qrUrl" style="max-width:100%" />
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useUserStore } from '../../stores/user'
import request from '../../api/request'
import { getItemList, deleteItem } from '../../api/items'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = ref({ search: '' })
const barcodeVisible = ref(false)
const qrVisible = ref(false)
const barcodeUrl = ref('')
const qrUrl = ref('')

async function load() {
  loading.value = true
  try {
    const res = await getItemList({
      page: page.value,
      page_size: pageSize.value,
      search: filters.value.search || undefined,
    })
    const d = res.data || res
    list.value = d.results || []
    total.value = d.count ?? 0
  } finally {
    loading.value = false
  }
}

async function showBarcode(row) {
  try {
    const res = await request.get(`/items/${row.id}/barcode/`, { responseType: 'blob' })
    barcodeUrl.value = window.URL.createObjectURL(res.data)
    barcodeVisible.value = true
  } catch (_) {}
}

async function showQr(row) {
  try {
    const res = await request.get(`/items/${row.id}/qrcode/`, { responseType: 'blob' })
    qrUrl.value = window.URL.createObjectURL(res.data)
    qrVisible.value = true
  } catch (_) {}
}

async function onDelete(row) {
  await ElMessageBox.confirm(`确定删除物品「${row.name}」？`, '提示', { type: 'warning' })
  await deleteItem(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.filter { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
