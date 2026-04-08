<template>
  <div class="page-stack warehouse-outbound-form-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">{{ isEdit ? '编辑出库单' : '新建出库单' }}</div>
          <div class="panel-subtitle">录入客户 / 部门与出库明细，保存后可在列表页审核</div>
        </div>
      </div>

      <el-form label-width="96px" class="form-grid">
        <el-form-item label="客户 / 部门">
          <el-input v-model="form.customer" placeholder="请输入客户或使用部门" style="width: 320px" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="2" style="width: 460px" />
        </el-form-item>
      </el-form>

      <div class="panel-title panel-title--sm section-title">出库明细</div>
      <el-table :data="form.items" border stripe>
        <el-table-column label="商品" min-width="220">
          <template #default="{ row }">
            <el-select v-model="row.item" filterable placeholder="选择商品" style="width: 100%">
              <el-option v-for="item in items" :key="item.id" :label="`${item.code} / ${item.name}`" :value="item.id" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="库位" min-width="220">
          <template #default="{ row }">
            <el-select v-model="row.location" filterable placeholder="选择库位" style="width: 100%">
              <el-option v-for="location in locations" :key="location.id" :label="`${location.code} / ${location.warehouse_name}`" :value="location.id" />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column label="数量" width="140">
          <template #default="{ row }">
            <el-input-number v-model="row.quantity" :min="1" :precision="2" style="width: 100%" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100">
          <template #default="{ $index }">
            <el-button link type="danger" @click="removeLine($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="toolbar">
        <el-button @click="addLine">新增明细</el-button>
      </div>

      <div class="footer-actions">
        <el-button @click="$router.back()">取消</el-button>
        <el-button type="primary" @click="submit">保存出库单</el-button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createOutbound, getLocationList, getOutboundDetail, updateOutbound, type LocationItem } from '@/api/warehouse'
import { getItemList, type ItemItem } from '@/api/items'

const route = useRoute()
const router = useRouter()
const isEdit = computed(() => Boolean(route.params.id))
const items = ref<ItemItem[]>([])
const locations = ref<LocationItem[]>([])
const form = reactive<any>({
  customer: '',
  remark: '',
  items: [{ item: undefined, location: undefined, quantity: 1 }],
})

function addLine() {
  form.items.push({ item: undefined, location: undefined, quantity: 1 })
}

function removeLine(index: number) {
  form.items.splice(index, 1)
  if (!form.items.length) addLine()
}

async function loadOptions() {
  const [itemData, locationData] = await Promise.all([
    getItemList({ page: 1, page_size: 500 }),
    getLocationList({ page: 1, page_size: 500 }),
  ])
  items.value = itemData.results || []
  locations.value = locationData.results || []
}

async function loadDetail() {
  if (!isEdit.value) return
  const data = await getOutboundDetail(Number(route.params.id))
  form.customer = data.customer
  form.remark = data.remark || ''
  form.items = (data.items || []).map((item) => ({ item: item.item, location: item.location, quantity: item.quantity }))
  if (!form.items.length) addLine()
}

async function submit() {
  const payload = {
    customer: form.customer,
    remark: form.remark,
    items: form.items.filter((item: any) => item.item && item.location && item.quantity),
  }
  if (!payload.customer || !payload.items.length) {
    ElMessage.warning('请完整填写客户和至少一条出库明细')
    return
  }

  if (isEdit.value) {
    await updateOutbound(Number(route.params.id), payload)
  } else {
    await createOutbound(payload)
  }
  ElMessage.success('出库单已保存')
  router.push('/warehouse/outbound')
}

onMounted(async () => {
  await loadOptions()
  await loadDetail()
})
</script>

<style scoped>
.warehouse-outbound-form-page { height: 100%; min-height: 0; }
.section-title { margin-top: 16px; }
.toolbar { margin-top: 12px; }
.footer-actions { margin-top: 20px; display: flex; justify-content: flex-end; gap: 12px; }
</style>
