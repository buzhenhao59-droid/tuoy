<template>
  <div class="page">
    <div class="header">
      <div v-if="!isEmbedded" class="title">文档模板</div>
      <div class="actions">
        <el-input v-model="keyword" placeholder="搜索名称" clearable style="width: 220px" />
        <el-input v-model="scope.platformCode" placeholder="平台代码(可选)" clearable style="width: 160px" />
        <el-input v-model="scope.shopId" placeholder="店铺ID(可选)" clearable style="width: 160px" />
        <el-upload :show-file-list="false" :auto-upload="false" accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf" multiple :on-change="onSelect">
          <el-button type="primary">添加模板</el-button>
        </el-upload>
      </div>
    </div>

    <el-card shadow="never" class="card">
      <el-table :data="filtered" style="width: 100%">
        <el-table-column prop="name" label="名称" min-width="260" />
        <el-table-column prop="ext" label="类型" width="120" />
        <el-table-column prop="created_at" label="创建时间" width="160">
          <template #default="{ row }">{{ formatTime(row.created_at) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="320">
          <template #default="{ row }">
            <el-button size="small" @click="copyLink(row)">复制</el-button>
            <el-button size="small" @click="download(row)">下载</el-button>
            <el-button size="small" @click="rename(row)">重命名</el-button>
            <el-button size="small" type="danger" @click="remove(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div v-if="filtered.length === 0" class="empty">
        <el-empty description="暂无模板" />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import request from '@/utils/request'
import { loadScope, saveScope } from '@/utils/scope'

type Item = { id: string; name: string; ext: string; created_at: string; url?: string }
function getExt(name: string) {
  const idx = name.lastIndexOf('.')
  return idx >= 0 ? name.slice(idx + 1).toUpperCase() : ''
}

const keyword = ref('')
const items = ref<Item[]>([])
const scope = ref(loadScope())
const isEmbedded = computed(() => {
  const embeddedParam = (() => {
    try {
      return new URL(window.location.href).searchParams.get('embedded') === '1'
    } catch {
      return false
    }
  })()
  let framed = false
  try {
    framed = window.self !== window.top
  } catch {
    framed = true
  }
  return embeddedParam || framed
})

const filtered = computed(() => {
  const k = keyword.value.trim().toLowerCase()
  if (!k) return items.value
  return items.value.filter((x) => x.name.toLowerCase().includes(k))
})

async function fetchList() {
  const res = await request.get('/api/resources/assets/', {
    params: {
      kind: 'template',
      page_size: 200,
      platform_code: scope.value.platformCode || undefined,
      shop_id: scope.value.shopId || undefined
    }
  })
  const list = res?.results ?? res ?? []
  items.value = (list as any[]).map((x) => ({ ...x, ext: getExt(x.name || '') })) as Item[]
}

async function onSelect(uploadFile: any) {
  const file: File | undefined = uploadFile?.raw
  if (!file) return
  const form = new FormData()
  form.append('file', file)
  form.append('kind', 'template')
  if (scope.value.platformCode) form.append('platform_code', scope.value.platformCode)
  if (scope.value.shopId) form.append('shop_id', scope.value.shopId)
  const created = await request.post('/api/resources/assets/upload/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  const next = { ...(created as any), ext: getExt((created as any)?.name || '') } as Item
  items.value = [next, ...items.value]
  ElMessage.success('上传成功')
}

async function rename(row: Item) {
  const value = await ElMessageBox.prompt('请输入新名称', '重命名', {
    inputValue: row.name,
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  }).then((r) => r.value).catch(() => '')
  if (!value) return
  const updated = await request.patch(`/api/resources/assets/${row.id}/`, { name: value })
  items.value = items.value.map((x) => (x.id === row.id ? { ...(updated as any), ext: getExt(value) } : x))
  ElMessage.success('已更新')
}

async function copyLink(row: Item) {
  const url = String((row as any).url || '')
  if (!url) return
  try {
    await navigator.clipboard.writeText(url)
    ElMessage.success('已复制')
  } catch {
    ElMessage.error('复制失败')
  }
}

function download(row: Item) {
  const url = String((row as any).url || '')
  if (!url) return
  window.open(url, '_blank', 'noopener,noreferrer')
}

async function remove(id: string) {
  await request.delete(`/api/resources/assets/${id}/`)
  items.value = items.value.filter((x) => x.id !== id)
  ElMessage.success('已删除')
}

function formatTime(value: string) {
  if (!value) return ''
  return value.slice(0, 10)
}

onMounted(() => {
  fetchList().catch(() => {})
})

watch(
  () => scope.value,
  (v) => {
    saveScope(v)
    fetchList().catch(() => {})
  },
  { deep: true }
)
</script>

<style scoped>
.page {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.title {
  font-size: 18px;
  font-weight: 800;
  color: #111827;
}
.actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.card {
  border: 1px solid rgba(15, 23, 42, 0.08);
  flex: 1;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.card :deep(.el-card__body) {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}
.card :deep(.el-table) {
  flex: 1;
  min-height: 0;
}
.empty {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
