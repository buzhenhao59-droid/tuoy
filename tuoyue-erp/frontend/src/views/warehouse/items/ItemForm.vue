<template>
  <div class="page-stack warehouse-item-form-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">{{ isEdit ? '编辑物品' : '新增物品' }}</div>
          <div class="panel-subtitle">维护 SKU、规格、单位、分类、供应商与库存警戒线</div>
        </div>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" class="form">
        <el-form-item label="物品编码" prop="code">
          <el-input v-model="form.code" placeholder="唯一编码" />
        </el-form-item>
        <el-form-item label="名称" prop="name">
          <el-input v-model="form.name" placeholder="物品名称" />
        </el-form-item>
        <el-form-item label="规格型号" prop="spec">
          <el-input v-model="form.spec" placeholder="规格型号" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" placeholder="个/箱/千克" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="选择分类" clearable style="width:100%">
            <el-option v-for="c in flatCategories" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="默认供应商" prop="default_supplier">
          <el-select v-model="form.default_supplier" placeholder="选择供应商" clearable style="width:100%">
            <el-option v-for="s in suppliers" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="最低库存警戒线" prop="min_stock">
          <el-input-number v-model="form.min_stock" :min="0" :precision="2" style="width:100%" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit">保存</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getItemDetail, getCategoryTree, getSupplierList, updateItem, createItem } from '../../api/items'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const formRef = ref(null)
const isEdit = computed(() => !!route.params.id)
const categories = ref([])
const suppliers = ref([])
const flatCategories = ref([])

function flatten(list, level = 0) {
  let out = []
  for (const c of list) {
    out.push({ id: c.id, name: '  '.repeat(level) + c.name })
    if (c.children?.length) out = out.concat(flatten(c.children, level + 1))
  }
  return out
}

const form = reactive({
  code: '', name: '', spec: '', unit: '个', category: null, default_supplier: null, min_stock: 0,
})
const rules = {
  code: [{ required: true, message: '请输入物品编码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
}

async function loadOptions() {
  const [catRes, supRes] = await Promise.all([getCategoryTree(), getSupplierList({ page_size: 500 })])
  flatCategories.value = flatten(catRes.data || [])
  const d = supRes.data || supRes
  suppliers.value = d.results || []
}

async function submit() {
  await formRef.value?.validate().catch(() => {})
  if (isEdit.value) {
    await updateItem(route.params.id, form)
  } else {
    await createItem(form)
  }
  ElMessage.success('保存成功')
  router.push('/warehouse/items')
}

onMounted(async () => {
  await loadOptions()
  if (isEdit.value) {
    const res = await getItemDetail(route.params.id)
    const item = res.data || res
    if (item) Object.assign(form, item)
  }
})
</script>

<style scoped>
.warehouse-item-form-page { height: 100%; min-height: 0; }
.form { max-width: 560px; }
</style>
