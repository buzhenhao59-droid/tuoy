<template>
  <div class="page">
    <div class="header">
      <div v-if="!isEmbedded" class="title">图片素材</div>
      <div class="actions">
        <el-input v-model="keyword" placeholder="搜索名称" clearable style="width: 220px" />
        <el-input v-model="scope.platformCode" placeholder="平台代码(可选)" clearable style="width: 160px" />
        <el-input v-model="scope.shopId" placeholder="店铺ID(可选)" clearable style="width: 160px" />
        <el-upload
          :show-file-list="false"
          :auto-upload="false"
          accept="image/*"
          multiple
          :on-change="onSelect"
        >
          <el-button type="primary">上传图片</el-button>
        </el-upload>
      </div>
    </div>

    <el-card shadow="never" class="card">
      <div v-if="filtered.length === 0" class="empty">
        <el-empty description="暂无图片素材" />
      </div>
      <div v-else class="grid">
        <div v-for="item in filtered" :key="item.id" class="tile">
          <img class="thumb" :src="item.url" :alt="item.name" />
          <div class="meta">
            <div class="name" :title="item.name">{{ item.name }}</div>
            <div class="sub">
              <span>{{ formatBytes(item.size) }}</span>
              <span class="dot">·</span>
              <span>{{ formatTime(item.created_at) }}</span>
            </div>
          </div>
          <div class="ops">
            <el-button size="small" @click="copyLink(item)">复制</el-button>
            <el-button size="small" type="danger" @click="remove(item.id)">删除</el-button>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'
import { loadScope, saveScope } from '@/utils/scope'

type ImageItem = {
  id: string
  name: string
  size: number
  url: string
  created_at: string
}

const keyword = ref('')
const items = ref<ImageItem[]>([])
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
      kind: 'image',
      page_size: 200,
      platform_code: scope.value.platformCode || undefined,
      shop_id: scope.value.shopId || undefined
    }
  })
  const list = res?.results ?? res ?? []
  items.value = list as ImageItem[]
}

async function onSelect(uploadFile: any) {
  const file: File | undefined = uploadFile?.raw
  if (!file) return
  const form = new FormData()
  form.append('file', file)
  form.append('kind', 'image')
  if (scope.value.platformCode) form.append('platform_code', scope.value.platformCode)
  if (scope.value.shopId) form.append('shop_id', scope.value.shopId)
  const created = await request.post('/api/resources/assets/upload/', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  items.value = [created as ImageItem, ...items.value]
  ElMessage.success('上传成功')
}

async function copyLink(item: ImageItem) {
  try {
    await navigator.clipboard.writeText(item.url)
    ElMessage.success('已复制')
  } catch {
    ElMessage.error('复制失败')
  }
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

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`
  const kb = size / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  const mb = kb / 1024
  return `${mb.toFixed(1)} MB`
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
.grid {
  flex: 1;
  min-height: 0;
  overflow: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}
.empty {
  flex: 1;
  min-height: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.tile {
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 14px;
  overflow: hidden;
  background: #fff;
}
.thumb {
  width: 100%;
  height: 140px;
  object-fit: cover;
  display: block;
  background: rgba(15, 23, 42, 0.04);
}
.meta {
  padding: 10px 10px 8px;
}
.name {
  font-weight: 800;
  color: #0f172a;
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.sub {
  margin-top: 6px;
  color: rgba(15, 23, 42, 0.55);
  font-size: 12px;
}
.dot {
  margin: 0 6px;
}
.ops {
  padding: 0 10px 10px;
  display: flex;
  gap: 8px;
}
.empty {
  padding: 12px 0;
}
</style>
