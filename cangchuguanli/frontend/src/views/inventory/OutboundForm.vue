<template>
  <div>
    <h2 class="page-title">{{ isEdit ? '编辑出库单' : '新建出库单' }}</h2>
    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" style="max-width:640px">
        <el-form-item label="客户/部门" prop="customer">
          <el-input v-model="form.customer" placeholder="客户或部门名称" />
        </el-form-item>
        <el-form-item label="备注" prop="remark">
          <el-input v-model="form.remark" type="textarea" :rows="2" />
        </el-form-item>
        <el-form-item label="明细" required>
          <el-button type="primary" size="small" @click="addLine">添加一行</el-button>
          <el-table :data="form.items" border style="margin-top:8px">
            <el-table-column label="物品" min-width="260">
              <template #default="{ row }">
                <el-select
                  v-model="row.item"
                  filterable
                  remote
                  :remote-method="searchItem"
                  placeholder="输入编码或名称搜索"
                  style="width:100%"
                >
                  <el-option v-for="i in itemOptions" :key="i.id" :label="`${i.code} ${i.name}`" :value="i.id" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="库位" width="200">
              <template #default="{ row }">
                <el-select v-model="row.location" placeholder="库位" style="width:100%">
                  <el-option v-for="loc in locations" :key="loc.id" :label="loc.code" :value="loc.id" />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数量" width="140">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="0.01" :precision="2" style="width:100%" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ $index }">
                <el-button link type="danger" @click="form.items.splice($index, 1)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submit">保存</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getOutboundDetail, createOutbound, updateOutbound } from '../../api/inventory'
import { getItemSearch } from '../../api/items'
import { getLocationList } from '../../api/warehouse'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const formRef = ref(null)
const isEdit = computed(() => !!route.params.id)
const locations = ref([])
const itemOptions = ref([])
const form = reactive({
  customer: '',
  remark: '',
  items: [{ item: null, location: null, quantity: 1 }],
})
const rules = {
  customer: [{ required: true, message: '请输入客户/部门', trigger: 'blur' }],
}

function addLine() {
  form.items.push({ item: null, location: null, quantity: 1 })
}

async function searchItem(q) {
  if (!q || q.length < 1) return
  const res = await getItemSearch(q)
  itemOptions.value = res.data || res || []
}

async function loadOptions() {
  const locRes = await getLocationList({ page_size: 500 })
  const d = locRes.data || locRes
  locations.value = d.results || []
}

async function loadDetail() {
  const res = await getOutboundDetail(route.params.id)
  const d = res.data || res
  form.customer = d.customer || ''
  form.remark = d.remark || ''
  form.items = (d.items || []).map((i) => ({ item: i.item, location: i.location, quantity: Number(i.quantity) }))
  if (form.items.length === 0) form.items = [{ item: null, location: null, quantity: 1 }]
}

async function submit() {
  if (form.items.length === 0 || form.items.every((l) => !l.item || !l.location)) {
    ElMessage.warning('请至少添加一条有效明细')
    return
  }
  await formRef.value?.validate().catch(() => {})
  const payload = {
    customer: form.customer,
    remark: form.remark,
    items: form.items.filter((l) => l.item && l.location && l.quantity > 0).map((l) => ({ item: l.item, location: l.location, quantity: l.quantity })),
  }
  if (isEdit.value) await updateOutbound(route.params.id, payload)
  else await createOutbound(payload)
  ElMessage.success('保存成功')
  router.push('/outbound')
}

onMounted(async () => {
  await loadOptions()
  if (isEdit.value) await loadDetail()
})
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
</style>
