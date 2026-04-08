<template>
  <div class="page-stack warehouse-users-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">人员权限</div>
          <div class="panel-subtitle">管理仓储岗位账号、角色与启用状态</div>
        </div>
        <el-button type="primary" @click="openForm()">新增用户</el-button>
      </div>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="username" label="用户名" width="160" />
        <el-table-column label="角色" width="140">
          <template #default="{ row }">
            {{ roleText(row.role) }}
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="联系电话" width="160" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'info'" size="small">
              {{ row.is_active ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="date_joined" label="创建时间" min-width="180" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 个仓储用户</div>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑用户' : '新增用户'" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="Boolean(form.id)" />
        </el-form-item>
        <el-form-item v-if="!form.id" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width: 100%">
            <el-option label="管理员" value="admin" />
            <el-option label="仓管员" value="warehouse_staff" />
            <el-option label="查看者" value="viewer" />
          </el-select>
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item v-if="form.id" label="启用状态" prop="is_active">
          <el-switch v-model="form.is_active" />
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
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus'
import {
  createUser,
  deleteUser,
  getUserList,
  updateUser,
  type UserItem,
} from '@/api/user'

const loading = ref(false)
const list = ref<UserItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const formRef = ref<FormInstance>()
const form = reactive<Record<string, any>>({
  id: undefined,
  username: '',
  password: '',
  role: 'viewer',
  phone: '',
  is_active: true,
})
const rules = reactive<FormRules>({
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }],
  password: [],
})

function roleText(role: string) {
  if (role === 'admin') return '管理员'
  if (role === 'warehouse_staff') return '仓管员'
  return '查看者'
}

async function refresh() {
  loading.value = true
  try {
    const data = await getUserList({ page: page.value, page_size: pageSize.value })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function openForm(row?: UserItem) {
  if (row) {
    Object.assign(form, { ...row, password: '' })
    rules.password = []
  } else {
    Object.assign(form, {
      id: undefined,
      username: '',
      password: '',
      role: 'viewer',
      phone: '',
      is_active: true,
    })
    rules.password = [{ required: true, message: '请输入密码', trigger: 'blur' }]
  }
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  const payload: Record<string, any> = {
    username: form.username,
    role: form.role,
    phone: form.phone,
  }

  if (form.id) {
    payload.is_active = form.is_active
    await updateUser(form.id, payload)
  } else {
    payload.password = form.password
    await createUser(payload)
  }

  ElMessage.success('用户已保存')
  dialogVisible.value = false
  refresh()
}

async function onDelete(row: UserItem) {
  await ElMessageBox.confirm(`确定删除用户「${row.username}」？`, '提示', { type: 'warning' })
  await deleteUser(row.id)
  ElMessage.success('用户已删除')
  refresh()
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-users-page { height: 100%; min-height: 0; }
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
