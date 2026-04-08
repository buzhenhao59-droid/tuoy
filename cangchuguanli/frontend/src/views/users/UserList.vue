<template>
  <div>
    <h2 class="page-title">用户管理</h2>
    <el-card>
      <el-button type="primary" style="margin-bottom:16px" @click="openForm()">新增用户</el-button>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            {{ row.role === 'admin' ? '管理员' : row.role === 'warehouse_staff' ? '仓管员' : '查看者' }}
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="电话" width="120" />
        <el-table-column prop="is_active" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'info'" size="small">
              {{ row.is_active ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="date_joined" label="创建时间" width="170" />
        <el-table-column label="操作" width="150">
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
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑用户' : '新增用户'" width="440">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item v-if="!form.id" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width:100%">
            <el-option label="管理员" value="admin" />
            <el-option label="仓管员" value="warehouse_staff" />
            <el-option label="查看者" value="viewer" />
          </el-select>
        </el-form-item>
        <el-form-item label="电话" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item v-if="form.id" label="状态" prop="is_active">
          <el-switch v-model="form.is_active" />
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
import { getUserList, createUser, updateUser, deleteUser } from '../api/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({ id: null, username: '', password: '', role: 'viewer', phone: '', is_active: true })
const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
}

async function load() {
  loading.value = true
  try {
    const res = await getUserList({ page: page.value, page_size: pageSize.value })
    const d = res.data || res
    list.value = d.results || []
    total.value = d.count ?? 0
  } finally {
    loading.value = false
  }
}

function openForm(row) {
  if (row) Object.assign(form, { id: row.id, username: row.username, role: row.role, phone: row.phone || '', is_active: row.is_active, password: '' })
  else Object.assign(form, { id: null, username: '', password: '', role: 'viewer', phone: '', is_active: true })
  if (!form.id) rules.password = [{ required: true, message: '请输入密码', trigger: 'blur' }]
  else rules.password = []
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  const payload = { username: form.username, role: form.role, phone: form.phone }
  if (form.id) {
    payload.is_active = form.is_active
    await updateUser(form.id, payload)
  } else {
    payload.password = form.password
    await createUser(payload)
  }
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function onDelete(row) {
  await ElMessageBox.confirm('确定删除该用户？', '提示', { type: 'warning' })
  await deleteUser(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.pagination { margin-top: 16px; justify-content: flex-end; }
</style>
