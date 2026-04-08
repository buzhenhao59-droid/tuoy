<template>
  <div>
    <h2 class="page-title">出库管理</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable style="width:100px">
            <el-option label="待审核" value="pending" />
            <el-option label="已出库" value="approved" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button v-if="userStore.canEdit" type="success" @click="$router.push('/outbound/add')">新建出库单</el-button>
          <el-button @click="doExport">导出Excel</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="order_no" label="出库单号" width="180" />
        <el-table-column prop="customer" label="客户/部门" width="140" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 'approved' ? 'success' : 'warning'">
              {{ row.status === 'approved' ? '已出库' : '待审核' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator_name" label="创建人" width="100" />
        <el-table-column prop="created_at" label="创建时间" width="170" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="$router.push(`/outbound/${row.id}/edit`)">查看</el-button>
            <el-button v-if="userStore.canEdit && row.status === 'pending'" link type="success" @click="approve(row)">审核</el-button>
            <el-button v-if="userStore.canEdit && row.status === 'pending'" link type="danger" @click="onDelete(row)">删除</el-button>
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
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { getOutboundList, approveOutbound, deleteOutbound, exportOutbound } from '../../api/inventory'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = ref({ status: '' })

async function load() {
  loading.value = true
  try {
    const res = await getOutboundList({
      page: page.value,
      page_size: pageSize.value,
      status: filters.value.status || undefined,
    })
    const d = res.data || res
    list.value = d.results || []
    total.value = d.count ?? 0
  } finally {
    loading.value = false
  }
}

async function approve(row) {
  await ElMessageBox.confirm('审核通过后将扣减库存，确定？', '提示', { type: 'info' })
  await approveOutbound(row.id)
  ElMessage.success('审核成功')
  load()
}

async function onDelete(row) {
  await ElMessageBox.confirm('确定删除该出库单？', '提示', { type: 'warning' })
  await deleteOutbound(row.id)
  ElMessage.success('已删除')
  load()
}

async function doExport() {
  const res = await exportOutbound()
  const blob = res.data
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'outbound.xlsx'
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
