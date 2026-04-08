<template>
  <div class="page-stack">
    <section class="panel-section card">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">店铺管理</div>
          <div class="panel-subtitle">维护店铺信息，用于订单筛选、打单与物流匹配</div>
        </div>
      </div>
      <div class="toolbar">
        <div class="left">
          <el-select v-model="createForm.platformCode" style="width: 160px">
            <el-option v-for="p in meta.platforms" :key="p.code" :label="p.name" :value="p.code" />
          </el-select>
          <el-input v-model="createForm.name" placeholder="店铺名称" style="width: 260px" />
          <el-button type="primary" :loading="saving" @click="create">新增</el-button>
        </div>
        <div class="right">
          <el-button @click="refresh">刷新</el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column label="平台" width="160" prop="platform" />
        <el-table-column label="店铺" min-width="220" prop="name" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="row.is_active ? 'success' : 'info'">{{ row.is_active ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="toggle(row)">{{ row.is_active ? '停用' : '启用' }}</el-button>
            <el-button link @click="openRename(row)">改名</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="renameVisible" title="修改店铺名称" width="520px">
      <el-form :model="renameForm" label-width="90px">
        <el-form-item label="新名称" required>
          <el-input v-model="renameForm.name" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="renameVisible = false">取消</el-button>
        <el-button type="primary" @click="doRename">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createShop, deleteShop, fetchMeta, listShops, updateShop } from '@/api/order-center'

const loading = ref(false)
const saving = ref(false)
const tableData = ref<any[]>([])
const meta = ref({ platforms: [] as any[] })
const createForm = ref({ platformCode: 'shopee', name: '' })

async function refresh() {
  loading.value = true
  try {
    const res = await listShops()
    tableData.value = res.items
  } finally {
    loading.value = false
  }
}

async function create() {
  const name = createForm.value.name.trim()
  if (!name) return
  saving.value = true
  try {
    await createShop({ platformCode: createForm.value.platformCode, name })
    ElMessage.success('已新增')
    createForm.value.name = ''
    refresh()
  } finally {
    saving.value = false
  }
}

async function toggle(row: any) {
  await updateShop(row.id, { is_active: !row.is_active })
  ElMessage.success('已更新')
  refresh()
}

const renameVisible = ref(false)
const renameForm = ref({ id: undefined as number | undefined, name: '' })

function openRename(row: any) {
  renameForm.value = { id: row.id, name: row.name }
  renameVisible.value = true
}

async function doRename() {
  await updateShop(renameForm.value.id!, { name: renameForm.value.name })
  ElMessage.success('已修改')
  renameVisible.value = false
  refresh()
}

async function remove(row: any) {
  await ElMessageBox.confirm('确认删除该店铺？将自动停用。', '提示', { type: 'warning' })
  await deleteShop(row.id)
  ElMessage.success('已删除')
  refresh()
}

onMounted(async () => {
  const res = await fetchMeta()
  meta.value = { platforms: res.platforms }
  createForm.value.platformCode = res.platforms[0]?.code || 'shopee'
  await refresh()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  gap: 10px;
}

.left {
  display: flex;
  gap: 8px;
}
</style>
