<template>
  <div class="page-stack warehouse-inbound-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">入库管理</div>
          <div class="panel-subtitle">管理入库单、审核入库、查看明细并导出记录</div>
        </div>
        <div class="page-actions">
          <el-button @click="doExport">导出记录</el-button>
          <el-button type="primary" @click="$router.push('/warehouse/inbound/new')">新建入库单</el-button>
        </div>
      </div>
      <el-form :inline="true" class="filter-bar">
        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable style="width: 140px">
            <el-option label="待审核" value="pending" />
            <el-option label="已入库" value="approved" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="filters.supplier" clearable filterable style="width: 220px">
            <el-option v-for="supplier in suppliers" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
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
        <el-table-column prop="order_no" label="入库单号" width="180" />
        <el-table-column prop="supplier_name" label="供应商" width="180" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'approved' ? 'success' : 'warning'" size="small">
              {{ row.status === 'approved' ? '已入库' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator_name" label="创建人" width="120" />
        <el-table-column prop="remark" label="备注" min-width="180" show-overflow-tooltip />
        <el-table-column label="明细" min-width="240">
          <template #default="{ row }">
            <div class="line-list">
              <div v-for="line in row.items || []" :key="`${row.id}-${line.id || line.item}-${line.location}`" class="line-item">
                {{ line.item_code || line.item_name || line.item }} / {{ line.location_code || line.location }} × {{ line.quantity }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="$router.push(`/warehouse/inbound/${row.id}`)">编辑</el-button>
            <el-button v-if="row.status === 'pending'" link type="success" @click="approve(row.id)">审核</el-button>
            <el-button v-if="row.status === 'pending'" link type="danger" @click="onDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 张入库单</div>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { approveInbound, deleteInbound, exportInbound, getInboundList, type InboundOrderItem } from '@/api/warehouse'
import { getSupplierList, type SupplierItem } from '@/api/items'

const loading = ref(false)
const list = ref<InboundOrderItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const suppliers = ref<SupplierItem[]>([])
const filters = reactive({ status: '', supplier: undefined as number | undefined })

async function loadSuppliers() {
  const data = await getSupplierList({ page: 1, page_size: 500 })
  suppliers.value = data.results || []
}

async function refresh() {
  loading.value = true
  try {
    const data = await getInboundList({
      page: page.value,
      page_size: pageSize.value,
      status: filters.status || undefined,
      supplier: filters.supplier || undefined,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.status = ''
  filters.supplier = undefined
  page.value = 1
  refresh()
}

async function approve(id: number) {
  await ElMessageBox.confirm('审核通过后将增加库存，确定继续？', '提示', { type: 'info' })
  await approveInbound(id)
  ElMessage.success('入库单已审核')
  refresh()
}

async function onDelete(id: number) {
  await ElMessageBox.confirm('确定删除该入库单？', '提示', { type: 'warning' })
  await deleteInbound(id)
  ElMessage.success('入库单已删除')
  refresh()
}

async function doExport() {
  const blob = await exportInbound()
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'warehouse-inbound.xlsx'
  link.click()
  window.URL.revokeObjectURL(url)
  ElMessage.success('入库记录导出成功')
}

onMounted(async () => {
  await loadSuppliers()
  await refresh()
})
</script>

<style scoped>
.warehouse-inbound-page { height: 100%; min-height: 0; }
.page-actions { display: flex; gap: 12px; }
.filter-bar { margin-top: 6px; }
.table-section { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.table-section :deep(.el-table) { flex: 1; min-height: 0; }
.table-footer { margin-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.summary { color: #64748b; font-size: 13px; }
.line-list { display: grid; gap: 4px; }
.line-item { color: #475569; font-size: 12px; }
</style>
