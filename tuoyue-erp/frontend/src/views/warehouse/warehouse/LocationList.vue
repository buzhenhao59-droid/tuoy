<template>
  <div class="page-stack warehouse-location-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">库位设置</div>
          <div class="panel-subtitle">按仓库维护区域、货架、层数与标准库位编码</div>
        </div>
        <el-button type="primary" @click="openForm()">新增库位</el-button>
      </div>

      <el-form :inline="true" class="filter-bar">
        <el-form-item label="仓库">
          <el-select v-model="filters.warehouse" placeholder="全部仓库" clearable style="width: 180px">
            <el-option v-for="warehouse in warehouses" :key="warehouse.id" :label="warehouse.name" :value="warehouse.id" />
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
        <el-table-column prop="code" label="库位编码" width="150" />
        <el-table-column prop="warehouse_name" label="所属仓库" width="150" />
        <el-table-column prop="area" label="区域" width="120" />
        <el-table-column prop="shelf" label="货架" width="120" />
        <el-table-column prop="level" label="层数" width="120" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 个库位</div>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑库位' : '新增库位'" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="仓库" prop="warehouse">
          <el-select v-model="form.warehouse" placeholder="请选择仓库" style="width: 100%">
            <el-option v-for="warehouse in warehouses" :key="warehouse.id" :label="warehouse.name" :value="warehouse.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="区域" prop="area">
          <el-input v-model="form.area" placeholder="如 A 区" />
        </el-form-item>
        <el-form-item label="货架" prop="shelf">
          <el-input v-model="form.shelf" placeholder="如 S-01" />
        </el-form-item>
        <el-form-item label="层数" prop="level">
          <el-input v-model="form.level" placeholder="如 03" />
        </el-form-item>
        <el-form-item label="编码" prop="code">
          <el-input v-model="form.code" placeholder="留空则后端自动生成" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createLocation,
  deleteLocation,
  getLocationList,
  getWarehouseList,
  updateLocation,
  type LocationItem,
  type WarehouseItem,
} from '@/api/warehouse'

const loading = ref(false)
const list = ref<LocationItem[]>([])
const warehouses = ref<WarehouseItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const formRef = ref()
const filters = reactive({ warehouse: undefined as number | undefined })
const form = reactive<Partial<LocationItem>>({
  id: undefined,
  warehouse: undefined,
  area: '',
  shelf: '',
  level: '',
  code: '',
})
const rules = {
  warehouse: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  area: [{ required: true, message: '请输入区域', trigger: 'blur' }],
  shelf: [{ required: true, message: '请输入货架', trigger: 'blur' }],
  level: [{ required: true, message: '请输入层数', trigger: 'blur' }],
}

async function loadWarehouses() {
  const data = await getWarehouseList()
  warehouses.value = data.results || []
}

async function refresh() {
  loading.value = true
  try {
    const data = await getLocationList({
      page: page.value,
      page_size: pageSize.value,
      warehouse: filters.warehouse,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.warehouse = undefined
  page.value = 1
  refresh()
}

function openForm(row?: LocationItem) {
  if (row) {
    Object.assign(form, row)
  } else {
    Object.assign(form, { id: undefined, warehouse: undefined, area: '', shelf: '', level: '', code: '' })
  }
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (!form.warehouse) return

  if (form.id) {
    await updateLocation(form.id, form)
  } else {
    await createLocation(form)
  }

  ElMessage.success('库位已保存')
  dialogVisible.value = false
  refresh()
}

async function onDelete(row: LocationItem) {
  await ElMessageBox.confirm(`确定删除库位「${row.code}」？`, '提示', { type: 'warning' })
  await deleteLocation(row.id)
  ElMessage.success('库位已删除')
  refresh()
}

onMounted(async () => {
  await loadWarehouses()
  await refresh()
})
</script>

<style scoped>
.warehouse-location-page { height: 100%; min-height: 0; }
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
