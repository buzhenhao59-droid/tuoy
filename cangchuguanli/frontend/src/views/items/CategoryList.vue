<template>
  <div>
    <h2 class="page-title">分类管理</h2>
    <el-card>
      <el-button v-if="userStore.canEdit" type="primary" style="margin-bottom:16px" @click="openForm()">新增分类</el-button>
      <el-table v-loading="loading" :data="list" row-key="id" border default-expand-all>
        <el-table-column prop="name" label="名称" min-width="160" />
        <el-table-column prop="order" label="排序" width="80" />
        <el-table-column v-if="userStore.canEdit" label="操作" width="180">
          <template #default="{ row }">
            <el-button link type="primary" @click="openForm(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <el-dialog v-model="dialogVisible" :title="form.id ? '编辑分类' : '新增分类'" width="400">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="父级" prop="parent">
          <el-select v-model="form.parent" placeholder="无（根分类）" clearable style="width:100%">
            <el-option v-for="c in flatCategories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="order">
          <el-input-number v-model="form.order" :min="0" />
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
import { getCategoryTree, getCategoryList, createCategory, updateCategory, deleteCategory } from '../../api/items'
import { ElMessage, ElMessageBox } from 'element-plus'

const userStore = useUserStore()
const loading = ref(false)
const list = ref([])
const flatCategories = ref([])
const dialogVisible = ref(false)
const formRef = ref(null)
const form = reactive({ id: null, name: '', parent: null, order: 0 })
const rules = { name: [{ required: true, message: '请输入名称', trigger: 'blur' }] }

function flatten(list, level = 0) {
  let out = []
  for (const c of list) {
    out.push({ id: c.id, name: '  '.repeat(level) + c.name })
    if (c.children?.length) out = out.concat(flatten(c.children, level + 1))
  }
  return out
}

async function load() {
  loading.value = true
  try {
    const res = await getCategoryTree()
    list.value = res.data || []
    flatCategories.value = flatten(res.data || [])
  } finally {
    loading.value = false
  }
}

function openForm(row) {
  if (row) Object.assign(form, { id: row.id, name: row.name, parent: row.parent, order: row.order ?? 0 })
  else Object.assign(form, { id: null, name: '', parent: null, order: 0 })
  dialogVisible.value = true
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (form.id) await updateCategory(form.id, form)
  else await createCategory(form)
  ElMessage.success('保存成功')
  dialogVisible.value = false
  load()
}

async function onDelete(row) {
  await ElMessageBox.confirm('确定删除该分类？', '提示', { type: 'warning' })
  await deleteCategory(row.id)
  ElMessage.success('已删除')
  load()
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
</style>
