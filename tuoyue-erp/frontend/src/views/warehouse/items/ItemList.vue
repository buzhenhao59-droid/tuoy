<template>
  <div class="page-stack warehouse-item-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">商品管理</div>
          <div class="panel-subtitle">维护 SKU、规格、分类、默认供应商与库存警戒线</div>
        </div>
        <div class="page-actions">
          <el-button @click="resetFilters">重置</el-button>
          <el-button @click="openCreate">新建商品</el-button>
          <el-button type="primary" @click="refresh">刷新</el-button>
        </div>
      </div>

      <el-form :inline="true" class="filter-bar">
        <el-form-item label="关键词">
          <el-input
            v-model="filters.search"
            placeholder="编码 / 名称 / 规格"
            clearable
            style="width: 240px"
            @keyup.enter="refresh"
          />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="filters.category" clearable filterable style="width: 180px">
            <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="供应商">
          <el-select v-model="filters.default_supplier" clearable filterable style="width: 200px">
            <el-option v-for="supplier in suppliers" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="refresh">查询</el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column prop="code" label="SKU 编码" width="140" />
        <el-table-column prop="name" label="商品名称" min-width="220" />
        <el-table-column prop="spec" label="规格型号" width="160" />
        <el-table-column prop="unit" label="单位" width="90" />
        <el-table-column prop="category_name" label="分类" width="140" />
        <el-table-column prop="default_supplier_name" label="默认供应商" min-width="180" />
        <el-table-column prop="min_stock" label="警戒线" width="100" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="table-footer">
        <div class="summary">共 {{ total }} 条商品记录</div>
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

    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑商品' : '新建商品'" width="720px">
      <el-form label-width="100px" :model="form">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="SKU 编码">
              <el-input v-model="form.code" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="商品名称">
              <el-input v-model="form.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格型号">
              <el-input v-model="form.spec" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位">
              <el-input v-model="form.unit" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="分类">
              <el-select v-model="form.category" clearable filterable style="width: 100%">
                <el-option v-for="category in categories" :key="category.id" :label="category.name" :value="category.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="默认供应商">
              <el-select v-model="form.default_supplier" clearable filterable style="width: 100%">
                <el-option v-for="supplier in suppliers" :key="supplier.id" :label="supplier.name" :value="supplier.id" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="警戒线">
              <el-input-number v-model="form.min_stock" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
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
  createItem,
  deleteItem,
  getCategoryList,
  getItemList,
  getSupplierList,
  updateItem,
  type CategoryItem,
  type ItemItem,
  type SupplierItem,
} from '@/api/items'

const loading = ref(false)
const list = ref<ItemItem[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filters = reactive({ search: '', category: undefined as number | undefined, default_supplier: undefined as number | undefined })
const suppliers = ref<SupplierItem[]>([])
const categories = ref<CategoryItem[]>([])
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)
const form = reactive({
  code: '',
  name: '',
  spec: '',
  unit: '个',
  category: undefined as number | undefined,
  default_supplier: undefined as number | undefined,
  min_stock: 0,
})

async function loadOptions() {
  const [supplierData, categoryData] = await Promise.all([
    getSupplierList({ page: 1, page_size: 500 }),
    getCategoryList({ page: 1, page_size: 500 }),
  ])
  suppliers.value = supplierData.results || []
  categories.value = categoryData.results || []
}

async function refresh() {
  loading.value = true
  try {
    const data = await getItemList({
      page: page.value,
      page_size: pageSize.value,
      search: filters.search || undefined,
      category: filters.category || undefined,
      default_supplier: filters.default_supplier || undefined,
    })
    list.value = data.results || []
    total.value = data.count ?? 0
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.search = ''
  filters.category = undefined
  filters.default_supplier = undefined
  page.value = 1
  refresh()
}

function resetForm() {
  editingId.value = null
  form.code = ''
  form.name = ''
  form.spec = ''
  form.unit = '个'
  form.category = undefined
  form.default_supplier = undefined
  form.min_stock = 0
}

function openCreate() {
  resetForm()
  dialogVisible.value = true
}

function openEdit(row: ItemItem) {
  editingId.value = row.id
  form.code = row.code || ''
  form.name = row.name || ''
  form.spec = row.spec || ''
  form.unit = row.unit || '个'
  form.category = row.category ?? undefined
  form.default_supplier = row.default_supplier ?? undefined
  form.min_stock = Number(row.min_stock || 0)
  dialogVisible.value = true
}

async function submit() {
  if (!form.code || !form.name) {
    ElMessage.warning('请填写 SKU 编码和商品名称')
    return
  }
  const payload = {
    code: form.code,
    name: form.name,
    spec: form.spec,
    unit: form.unit,
    category: form.category,
    default_supplier: form.default_supplier,
    min_stock: form.min_stock,
  }
  if (editingId.value) {
    await updateItem(editingId.value, payload)
    ElMessage.success('商品已更新')
  } else {
    await createItem(payload)
    ElMessage.success('商品已创建')
  }
  dialogVisible.value = false
  refresh()
}

async function onDelete(row: ItemItem) {
  await ElMessageBox.confirm(`确定删除商品「${row.name}」？`, '提示', { type: 'warning' })
  await deleteItem(row.id)
  ElMessage.success('商品已删除')
  refresh()
}

onMounted(async () => {
  await loadOptions()
  await refresh()
})
</script>

<style scoped>
.warehouse-item-page { height: 100%; min-height: 0; }
.page-actions {
  display: flex;
  gap: 12px;
}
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
.summary { color: #64748b; font-size: 13px; }
</style>
