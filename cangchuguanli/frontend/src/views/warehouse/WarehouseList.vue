<template>
  <div>
    <h2 class="page-title">仓库管理</h2>
    <el-card>
      <el-button v-if="userStore.canEdit" type="primary" style="margin-bottom:16px" @click="openForm()">新增仓库</el-button>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="code" label="仓库编码" width="120" />
        <el-table-column prop="name" label="仓库名称" min-width="160" />
        <el-table-column v-if="userStore.canEdit" label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑仓库' : '新增仓库'" width="400">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="编码" prop="code">
          <el-input v-model="form.code" placeholder="如 A" />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" />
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
import { getWarehouseList, createWarehouse, updateWarehouse, deleteWarehouse } from '../../api/warehouse'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({ id: null, code: '', name: '' })
const rules = {
  code: [{ required: true, message: '请输入编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
}

async function load() {
  loading.value = true
  try {
    const res = await getWarehouseList()
    const d = res.data || res
    list.value = d.results || []
  } finally {
    loading.value = false
  }
}

function openForm(row) {
  if (row) Object.assign(form, row)
  else Object.assign(form, { id: null, code: '', name: '' })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (form.id) await updateWarehouse(form.id, form)
  else await createWarehouse(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function onDelete(row) {
  await ElMessageBox.confirm('确定删除该仓库？', '提示', { type: 'warning' })
  await deleteWarehouse(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
</style>
