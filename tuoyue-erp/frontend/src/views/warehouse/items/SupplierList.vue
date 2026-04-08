<template>
  <div class="page-stack warehouse-supplier-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">供应商管理</div>
          <div class="panel-subtitle">统一维护供应商联系人、联系方式与合作地址信息</div>
        </div>
        <el-button type="primary" @click="openForm()">新增供应商</el-button>
      </div>

      <el-form :inline="true" class="filter-bar">
        <el-form-item label="关键词">
          <el-input
            v-model="filters.search"
            placeholder="名称 / 联系人"
            clearable
            style="width: 220px"
            @keyup.enter="refresh"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="refresh">查询</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="name" label="供应商名称" min-width="180" />
        <el-table-column prop="contact" label="联系人" width="120" />
        <el-table-column prop="phone" label="联系电话" width="150" />
        <el-table-column prop="address" label="地址" min-width="220" show-overflow-tooltip />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 条供应商记录</div>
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

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑供应商' : '新增供应商'" width="520px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="供应商" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="联系人" prop="contact">
          <el-input v-model="form.contact" />
        </el-form-item>
        <el-form-item label="联系电话" prop="phone">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="地址" prop="address">
          <el-input v-model="form.address" type="textarea" :rows="3" />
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
  createSupplier,
  deleteSupplier,
  getSupplierList,
  updateSupplier,
  type SupplierItem,
} from '@/api/items'

const loading = ref(false)
const list = ref<SupplierItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const formRef = ref()
const filters = reactive({ search: '' })
const form = reactive<Partial<SupplierItem>>({
  id: undefined,
  name: '',
  contact: '',
  phone: '',
  address: '',
})
const rules = {
  name: [{ required: true, message: '请输入供应商名称', trigger: 'blur' }],
}

async function refresh() {
  loading.value = true
  try {
    const data = await getSupplierList({
      page: page.value,
      page_size: pageSize.value,
      search: filters.search || undefined,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.search = ''
  page.value = 1
  refresh()
}

function openForm(row?: SupplierItem) {
  if (row) {
    Object.assign(form, row)
  } else {
    Object.assign(form, { id: undefined, name: '', contact: '', phone: '', address: '' })
  }
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (!form.name) return

  if (form.id) {
    await updateSupplier(form.id, form)
  } else {
    await createSupplier(form)
  }

  ElMessage.success('供应商已保存')
  dialogVisible.value = false
  refresh()
}

async function onDelete(row: SupplierItem) {
  await ElMessageBox.confirm(`确定删除供应商「${row.name}」？`, '提示', { type: 'warning' })
  await deleteSupplier(row.id)
  ElMessage.success('供应商已删除')
  refresh()
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-supplier-page { height: 100%; min-height: 0; }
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
