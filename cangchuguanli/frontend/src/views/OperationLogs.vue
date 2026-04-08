<template>
  <div>
    <h2 class="page-title">操作日志</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="类型">
          <el-select v-model="filters.action" placeholder="全部" clearable style="width:100px">
            <el-option label="创建" value="create" />
            <el-option label="修改" value="update" />
            <el-option label="删除" value="delete" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="created_at" label="时间" width="170" />
        <el-table-column prop="operator_name" label="操作人" width="100" />
        <el-table-column prop="action" label="操作" width="80">
          <template #default="{ row }">
            <el-tag size="small">{{ row.action === 'update' ? '修改' : row.action === 'delete' ? '删除' : '创建' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="model_name" label="对象类型" width="100" />
        <el-table-column prop="description" label="描述" min-width="240" />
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
import { getOperationLogs } from '../api/inventory'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = ref({ action: '' })

async function load() {
  loading.value = true
  try {
    const res = await getOperationLogs({
      page: page.value,
      page_size: pageSize.value,
      action: filters.value.action || undefined,
    })
    const d = res.data || res
    list.value = d.results || []
    total.value = d.count ?? 0
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.filter { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
