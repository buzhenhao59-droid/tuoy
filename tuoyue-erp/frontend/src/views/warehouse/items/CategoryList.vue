<template>
  <div class="page-stack warehouse-category-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">分类管理</div>
          <div class="panel-subtitle">维护仓储商品分类树，用于商品归类与统计分析</div>
        </div>
        <el-button type="primary" @click="openForm()">新增分类</el-button>
      </div>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" row-key="id" border default-expand-all>
        <el-table-column prop="name" label="分类名称" min-width="220" />
        <el-table-column prop="order" label="排序" width="100" />
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑分类' : '新增分类'" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="88px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="父级分类" prop="parent">
          <el-select v-model="form.parent" clearable placeholder="无（顶级分类）" style="width: 100%">
            <el-option v-for="item in flatCategories" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="order">
          <el-input-number v-model="form.order" :min="0" />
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
  createCategory,
  deleteCategory,
  getCategoryTree,
  updateCategory,
  type CategoryItem,
} from '@/api/items'

const loading = ref(false)
const list = ref<CategoryItem[]>([])
const flatCategories = ref<{ id: number; name: string }[]>([])
const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<Partial<CategoryItem>>({
  id: undefined,
  name: '',
  parent: undefined,
  order: 0,
})
const rules = {
  name: [{ required: true, message: '请输入分类名称', trigger: 'blur' }],
}

function flatten(categories: CategoryItem[], level = 0): { id: number; name: string }[] {
  let rows: { id: number; name: string }[] = []
  for (const item of categories) {
    rows.push({ id: item.id, name: `${'  '.repeat(level)}${item.name}` })
    if (item.children?.length) {
      rows = rows.concat(flatten(item.children, level + 1))
    }
  }
  return rows
}

async function refresh() {
  loading.value = true
  try {
    const data = await getCategoryTree()
    list.value = data || []
    flatCategories.value = flatten(data || [])
  } finally {
    loading.value = false
  }
}

function openForm(row?: CategoryItem) {
  if (row) {
    Object.assign(form, row)
  } else {
    Object.assign(form, { id: undefined, name: '', parent: undefined, order: 0 })
  }
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (!form.name) return

  if (form.id) {
    await updateCategory(form.id, form)
  } else {
    await createCategory(form)
  }

  ElMessage.success('分类已保存')
  dialogVisible.value = false
  refresh()
}

async function onDelete(row: CategoryItem) {
  await ElMessageBox.confirm(`确定删除分类「${row.name}」？`, '提示', { type: 'warning' })
  await deleteCategory(row.id)
  ElMessage.success('分类已删除')
  refresh()
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-category-page {
  height: 100%;
  min-height: 0;
}

.table-section {
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.table-section :deep(.el-table) {
  flex: 1;
  min-height: 0;
}
</style>
