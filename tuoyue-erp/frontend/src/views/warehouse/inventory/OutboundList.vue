<template>
  <div class="page-stack warehouse-outbound-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">出库管理</div>
          <div class="panel-subtitle">管理出库单、审核出库并导出出库记录</div>
        </div>
        <div class="page-actions">
          <el-button @click="doExport">导出记录</el-button>
          <el-button type="primary" @click="$router.push('/warehouse/outbound/new')">新建出库单</el-button>
        </div>
      </div>
      <el-form :inline="true" class="filter-bar">
        <el-form-item label="状态">
          <el-select v-model="filters.status" clearable style="width: 140px">
            <el-option label="待审核" value="pending" />
            <el-option label="已出库" value="approved" />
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
        <el-table-column prop="order_no" label="出库单号" width="180" />
        <el-table-column prop="customer" label="客户 / 部门" width="180" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.status === 'approved' ? 'success' : 'warning'" size="small">
              {{ row.status === 'approved' ? '已出库' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator_name" label="创建人" width="120" />
        <el-table-column prop="created_at" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="$router.push(`/warehouse/outbound/${row.id}`)">查看</el-button>
            <el-button v-if="row.status === 'pending'" link type="success" @click="approve(row.id)">审核</el-button>
            <el-button v-if="row.status === 'pending'" link type="danger" @click="onDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 张出库单</div>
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
import { approveOutbound, deleteOutbound, exportOutbound, getOutboundList, type OutboundOrderItem } from '@/api/warehouse'

const loading = ref(false)
const list = ref<OutboundOrderItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = reactive({ status: '' })

async function refresh() {
  loading.value = true
  try {
    const data = await getOutboundList({
      page: page.value,
      page_size: pageSize.value,
      status: filters.status || undefined,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.status = ''
  page.value = 1
  refresh()
}

async function approve(id: number) {
  await ElMessageBox.confirm('审核通过后将扣减库存，确定继续？', '提示', { type: 'info' })
  await approveOutbound(id)
  ElMessage.success('出库单已审核')
  refresh()
}

async function onDelete(id: number) {
  await ElMessageBox.confirm('确定删除该出库单？', '提示', { type: 'warning' })
  await deleteOutbound(id)
  ElMessage.success('出库单已删除')
  refresh()
}

async function doExport() {
  const blob = await exportOutbound()
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'warehouse-outbound.xlsx'
  link.click()
  window.URL.revokeObjectURL(url)
  ElMessage.success('出库记录导出成功')
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-outbound-page { height: 100%; min-height: 0; }
.page-actions { display: flex; gap: 12px; }
.filter-bar { margin-top: 6px; }
.table-section { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.table-section :deep(.el-table) { flex: 1; min-height: 0; }
.table-footer { margin-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
.summary { color: #64748b; font-size: 13px; }
</style>
