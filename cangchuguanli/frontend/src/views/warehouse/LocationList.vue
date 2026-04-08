<template>
  <div>
    <h2 class="page-title">库位管理</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="仓库">
          <el-select v-model="filters.warehouse" placeholder="全部" clearable style="width:140px">
            <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
          <el-button v-if="userStore.canEdit" type="success" @click="openForm()">新增库位</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="code" label="库位编码" width="140" />
        <el-table-column prop="warehouse_name" label="仓库" width="120" />
        <el-table-column prop="area" label="区域" width="80" />
        <el-table-column prop="shelf" label="货架" width="80" />
        <el-table-column prop="level" label="层数" width="80" />
        <el-table-column v-if="userStore.canEdit" label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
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
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑库位' : '新增库位'" width="440">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="仓库" prop="warehouse">
          <el-select v-model="form.warehouse" placeholder="选择仓库" style="width:100%">
            <el-option v-for="w in warehouses" :key="w.id" :label="w.name" :value="w.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="区域" prop="area">
          <el-input v-model="form.area" placeholder="如 01" />
        </el-form-item>
        <el-form-item label="货架" prop="shelf">
          <el-input v-model="form.shelf" placeholder="如 02" />
        </el-form-item>
        <el-form-item label="层数" prop="level">
          <el-input v-model="form.level" placeholder="如 03" />
        </el-form-item>
        <el-form-item label="库位编码" prop="code">
          <el-input v-model="form.code" placeholder="留空则自动生成" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '../../stores/user'
import { getWarehouseList } from '../../api/warehouse'
import { getLocationList, createLocation, updateLocation, deleteLocation } from '../../api/warehouse'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const warehouses = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = ref({ warehouse: '' })
const dialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({ id: null, warehouse: null, area: '', shelf: '', level: '', code: '' })
const rules = {
  warehouse: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  area: [{ required: true, message: '请输入区域', trigger: 'blur' }],
  shelf: [{ required: true, message: '请输入货架', trigger: 'blur' }],
  level: [{ required: true, message: '请输入层数', trigger: 'blur' }],
}

async function load() {
  loading.value = true
  try {
    const res = await getLocationList({
      page: page.value,
      page_size: pageSize.value,
      warehouse: filters.value.warehouse || undefined,
    })
    const d = res.data || res
    list.value = d.results || []
    total.value = d.count ?? 0
  } finally {
    loading.value = false
  }
}

async function loadWarehouses() {
  const res = await getWarehouseList()
  const d = res.data || res
  warehouses.value = d.results || []
}

function openForm(row) {
  if (row) Object.assign(form, { id: row.id, warehouse: row.warehouse, area: row.area, shelf: row.shelf, level: row.level, code: row.code || '' })
  else Object.assign(form, { id: null, warehouse: null, area: '', shelf: '', level: '', code: '' })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (form.id) await updateLocation(form.id, form)
  else await createLocation(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function onDelete(row) {
  await ElMessageBox.confirm('确定删除该库位？', '提示', { type: 'warning' })
  await deleteLocation(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(() => { loadWarehouses(); load() })
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.filter { margin-bottom: 16px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
