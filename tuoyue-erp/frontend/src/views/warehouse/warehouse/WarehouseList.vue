<template>
  <div class="page-stack warehouse-settings-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">仓库设置</div>
          <div class="panel-subtitle">维护仓库编码与名称，作为库存、库位、人员的基础主数据</div>
        </div>
        <el-button type="primary" @click="openForm()">新增仓库</el-button>
      </div>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="code" label="仓库编码" width="140" />
        <el-table-column prop="name" label="仓库名称" min-width="220" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">当前共 {{ list.length }} 个仓库</div>
      </div>
    </section>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑仓库' : '新增仓库'" width="460px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="仓库编码" prop="code">
          <el-input v-model="form.code" placeholder="如 WH-A" />
        </el-form-item>
        <el-form-item label="仓库名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入仓库名称" />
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
  createWarehouse,
  deleteWarehouse,
  getWarehouseList,
  updateWarehouse,
  type WarehouseItem,
} from '@/api/warehouse'

const loading = ref(false)
const list = ref<WarehouseItem[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<Partial<WarehouseItem>>({
  id: undefined,
  code: '',
  name: '',
})
const rules = {
  code: [{ required: true, message: '请输入仓库编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入仓库名称', trigger: 'blur' }],
}

async function refresh() {
  loading.value = true
  try {
    const data = await getWarehouseList()
    list.value = data.results || []
  } finally {
    loading.value = false
  }
}

function openForm(row?: WarehouseItem) {
  if (row) {
    Object.assign(form, row)
  } else {
    Object.assign(form, { id: undefined, code: '', name: '' })
  }
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (!form.code || !form.name) return

  if (form.id) {
    await updateWarehouse(form.id, form)
  } else {
    await createWarehouse(form)
  }

  ElMessage.success('仓库已保存')
  dialogVisible.value = false
  refresh()
}

async function onDelete(row: WarehouseItem) {
  await ElMessageBox.confirm(`确定删除仓库「${row.name}」？`, '提示', { type: 'warning' })
  await deleteWarehouse(row.id)
  ElMessage.success('仓库已删除')
  refresh()
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-settings-page { height: 100%; min-height: 0; }
.table-section { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.table-section :deep(.el-table) { flex: 1; min-height: 0; }

.table-footer {
  margin-top: 12px;
}

.summary {
  color: #64748b;
  font-size: 13px;
}
</style>
