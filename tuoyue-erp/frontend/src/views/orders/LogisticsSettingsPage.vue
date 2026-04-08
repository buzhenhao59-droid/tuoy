<template>
  <div class="page-stack">
    <section class="panel-section card">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">物流渠道</div>
          <div class="panel-subtitle">配置物流服务商与渠道编码，用于订单交运与面单打印</div>
        </div>
      </div>
      <div class="toolbar">
        <div class="left">
          <el-input v-model="createForm.name" placeholder="渠道名称" style="width: 180px" />
          <el-input v-model="createForm.provider" placeholder="服务商" style="width: 160px" />
          <el-input v-model="createForm.code" placeholder="唯一编码" style="width: 160px" />
          <el-button type="primary" :loading="saving" @click="create">新增</el-button>
        </div>
        <div class="right">
          <el-button @click="refresh">刷新</el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column label="名称" min-width="200" prop="name" />
        <el-table-column label="服务商" width="160" prop="provider" />
        <el-table-column label="编码" width="160" prop="code" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="row.is_active ? 'success' : 'info'">{{ row.is_active ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link @click="toggle(row)">{{ row.is_active ? '停用' : '启用' }}</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="editVisible" title="编辑物流渠道" width="600px">
      <el-form :model="editForm" label-width="90px">
        <el-form-item label="名称" required>
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="服务商">
          <el-input v-model="editForm.provider" />
        </el-form-item>
        <el-form-item label="编码" required>
          <el-input v-model="editForm.code" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="editForm.is_active" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  createLogisticsChannel,
  deleteLogisticsChannel,
  listLogisticsChannels,
  updateLogisticsChannel
} from '@/api/order-center'

const loading = ref(false)
const saving = ref(false)
const tableData = ref<any[]>([])
const createForm = ref({ name: '', provider: '', code: '' })

async function refresh() {
  loading.value = true
  try {
    const res = await listLogisticsChannels()
    tableData.value = res.items
  } finally {
    loading.value = false
  }
}

async function create() {
  const name = createForm.value.name.trim()
  const code = createForm.value.code.trim()
  if (!name || !code) return
  saving.value = true
  try {
    await createLogisticsChannel({ name, provider: createForm.value.provider, code })
    ElMessage.success('已新增')
    createForm.value = { name: '', provider: '', code: '' }
    refresh()
  } finally {
    saving.value = false
  }
}

async function toggle(row: any) {
  await updateLogisticsChannel(row.id, { is_active: !row.is_active })
  ElMessage.success('已更新')
  refresh()
}

const editVisible = ref(false)
const editForm = ref({ id: undefined as number | undefined, name: '', provider: '', code: '', is_active: true })

function openEdit(row: any) {
  editForm.value = { ...row }
  editVisible.value = true
}

async function saveEdit() {
  await updateLogisticsChannel(editForm.value.id!, {
    name: editForm.value.name,
    provider: editForm.value.provider,
    code: editForm.value.code,
    is_active: editForm.value.is_active
  })
  ElMessage.success('已保存')
  editVisible.value = false
  refresh()
}

async function remove(row: any) {
  await ElMessageBox.confirm('确认删除该物流渠道？将自动停用。', '提示', { type: 'warning' })
  await deleteLogisticsChannel(row.id)
  ElMessage.success('已删除')
  refresh()
}

onMounted(async () => {
  await refresh()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  gap: 10px;
}

.left {
  display: flex;
  gap: 8px;
}
</style>
