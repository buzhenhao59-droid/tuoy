<template>
  <div class="page-stack influencer-detail-page" v-loading="loading">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div class="toolbar-left">
          <el-button text type="primary" @click="goBack">返回</el-button>
          <div>
            <div class="panel-title">达人详情</div>
            <div class="panel-subtitle">@{{ data?.username || '-' }}</div>
          </div>
        </div>
        <div class="toolbar-right">
          <el-select v-model="activeProjectId" placeholder="选择项目" style="width: 220px">
            <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
          <el-button type="primary" :disabled="!activeProjectId" @click="addToProject">加入项目</el-button>
        </div>
      </div>
    </section>

    <section class="panel-section">
      <div class="hero">
        <div class="avatar">
          <img v-if="data?.avatar_url" :src="data.avatar_url" alt="" />
          <div v-else class="avatar-fallback">{{ (data?.display_name || data?.username || '达').slice(0, 1) }}</div>
        </div>
        <div class="meta">
          <div class="name">{{ data?.display_name || '-' }}</div>
          <div class="sub">@{{ data?.username || '-' }}</div>
          <div class="tags">
            <el-tag v-for="t in data?.tags || []" :key="t.id" size="small">{{ t.display_name || t.tag_key }}</el-tag>
          </div>
        </div>
        <div class="stats">
          <div class="stat">
            <div class="stat-label">粉丝</div>
            <div class="stat-value">{{ formatInt(data?.metrics_30d_latest?.follower_count_latest) }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">互动率(30d)</div>
            <div class="stat-value">{{ formatPct(data?.metrics_30d_latest?.engagement_rate_avg_30d) }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">增长率(30d)</div>
            <div class="stat-value">{{ formatPct(data?.metrics_30d_latest?.follower_growth_rate_30d) }}</div>
          </div>
          <div class="stat">
            <div class="stat-label">报价(USD)</div>
            <div class="stat-value">{{ formatRange(data?.quote_min_usd, data?.quote_max_usd) }}</div>
          </div>
        </div>
      </div>

      <div class="section">
        <div class="section-title">简介</div>
        <div class="bio">{{ data?.bio_text || '-' }}</div>
      </div>

      <div class="section">
        <div class="section-title">基础信息</div>
        <div class="kv">
          <div class="kv-item">
            <div class="k">国家</div>
            <div class="v">{{ (data?.country_codes || []).join(', ') || '-' }}</div>
          </div>
          <div class="kv-item">
            <div class="k">语言</div>
            <div class="v">{{ (data?.language_codes || []).join(', ') || '-' }}</div>
          </div>
          <div class="kv-item">
            <div class="k">类目</div>
            <div class="v">{{ (data?.categories || []).join(', ') || '-' }}</div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { addInfluencerToProject, getInfluencer, listProjects, type Influencer, type Project } from '@/api/starselect'

const route = useRoute()
const router = useRouter()
const id = String(route.params.id || '')

const loading = ref(false)
const data = ref<Influencer | null>(null)
const projects = ref<Project[]>([])
const activeProjectId = ref<string>('')

function goBack() {
  router.back()
}

async function loadProjects() {
  const resp = await listProjects({ page: 1, page_size: 200 })
  projects.value = resp?.results ?? resp?.items ?? resp ?? []
  activeProjectId.value = projects.value?.[0]?.id || ''
}

async function load() {
  loading.value = true
  try {
    data.value = await getInfluencer(id)
  } catch (e: any) {
    ElMessage.error(e?.message || '加载失败')
    data.value = null
  } finally {
    loading.value = false
  }
}

async function addToProject() {
  if (!activeProjectId.value || !data.value) return
  try {
    await addInfluencerToProject(activeProjectId.value, data.value.id)
    ElMessage.success('已加入项目')
  } catch (e: any) {
    ElMessage.error(e?.message || '操作失败')
  }
}

function formatInt(v: any) {
  const n = Number(v)
  if (!Number.isFinite(n)) return '-'
  return n.toLocaleString()
}

function formatPct(v: any) {
  const n = Number(v)
  if (!Number.isFinite(n)) return '-'
  return `${(n * 100).toFixed(1)}%`
}

function formatRange(min?: number, max?: number) {
  if (min == null && max == null) return '-'
  if (min != null && max != null) return `${min}-${max}`
  if (min != null) return `${min}+`
  return `${max}`
}

onMounted(async () => {
  await loadProjects()
  await load()
})
</script>

<style scoped>
.influencer-detail-page { height: 100%; min-height: 0; }
.toolbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.toolbar-right { display: flex; align-items: center; gap: 10px; }
.hero {
  display: grid;
  grid-template-columns: 72px 1fr 320px;
  gap: 16px;
  align-items: start;
}
.avatar {
  width: 72px;
  height: 72px;
  border-radius: 18px;
  overflow: hidden;
  background: rgba(15, 23, 42, 0.04);
  display: grid;
  place-items: center;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.avatar-fallback {
  font-weight: 900;
  font-size: 24px;
  color: rgba(15, 23, 42, 0.6);
}
.name {
  font-size: 18px;
  font-weight: 900;
  color: #0f172a;
}
.sub {
  margin-top: 2px;
  color: rgba(15, 23, 42, 0.55);
  font-size: 12px;
}
.tags {
  margin-top: 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.stat {
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 12px;
  padding: 10px 12px;
  background: rgba(15, 23, 42, 0.02);
}
.stat-label {
  color: rgba(15, 23, 42, 0.55);
  font-size: 12px;
}
.stat-value {
  margin-top: 6px;
  font-weight: 900;
  color: #0f172a;
}
.section {
  margin-top: 16px;
}
.section-title {
  font-weight: 900;
  color: #0f172a;
  margin-bottom: 8px;
}
.bio {
  color: rgba(15, 23, 42, 0.75);
  line-height: 1.6;
}
.kv {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
.kv-item {
  border: 1px solid rgba(15, 23, 42, 0.08);
  border-radius: 12px;
  padding: 10px 12px;
}
.k {
  color: rgba(15, 23, 42, 0.55);
  font-size: 12px;
}
.v {
  margin-top: 6px;
  font-weight: 700;
  color: #0f172a;
}
</style>
