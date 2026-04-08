<template>
  <div class="page-stack warehouse-logs-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">操作日志</div>
          <div class="panel-subtitle">记录仓储模块中的创建、修改、删除操作，方便排查责任与回溯</div>
        </div>
      </div>

      <el-form :inline="true" class="filter-bar">
        <el-form-item label="操作类型">
          <el-select v-model="filters.action" clearable style="width: 140px">
            <el-option label="创建" value="create" />
            <el-option label="修改" value="update" />
            <el-option label="删除" value="delete" />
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
        <el-table-column prop="operator_name" label="操作人" width="120" />
        <el-table-column label="动作" width="100">
          <template #default="{ row }">
            <el-tag size="small">{{ actionText(row.action) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="model_name" label="对象类型" width="150" />
        <el-table-column prop="description" label="描述" min-width="260" />
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 条日志</div>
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
import { getOperationLogs, type OperationLogItem } from '@/api/warehouse'

const loading = ref(false)
const list = ref<OperationLogItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = reactive({ action: '' })

function actionText(action: string) {
  if (action === 'update') return '修改'
  if (action === 'delete') return '删除'
  return '创建'
}

async function refresh() {
  loading.value = true
  try {
    const data = await getOperationLogs({
      page: page.value,
      page_size: pageSize.value,
      action: filters.action || undefined,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.action = ''
  page.value = 1
  refresh()
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-logs-page { height: 100%; min-height: 0; }
.filter-bar { margin-top: 6px; }
.table-section { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.table-section :deep(.el-table) { flex: 1; min-height: 0; }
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
