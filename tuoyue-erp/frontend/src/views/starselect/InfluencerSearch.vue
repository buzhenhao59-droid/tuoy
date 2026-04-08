<template>
  <div class="page-stack influencer-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">达人检索</div>
          <div class="panel-subtitle">按标签、国家、语言、报价与平台等条件筛选达人</div>
        </div>
        <div class="toolbar-actions">
          <el-switch v-model="isShopSearch" active-text="带货达人" inactive-text="综合检索" />
          <el-select v-model="activeProjectId" placeholder="选择项目（可选）" clearable style="width: 220px">
            <el-option v-for="p in projects" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
          <el-button @click="openCreateProject">新建项目</el-button>
          <el-button type="primary" :loading="loading" @click="refresh">搜索</el-button>
        </div>
      </div>

      <el-form class="filter-form" inline>
        <el-form-item label="关键词">
          <el-input v-model="form.keyword" placeholder="用户名/昵称" clearable style="width: 260px" />
        </el-form-item>
        <el-form-item label="标签">
          <el-select v-model="form.tagIds" multiple filterable clearable placeholder="选择标签" style="width: 320px">
            <el-option v-for="t in tags" :key="t.id" :label="t.display_name || t.tag_key" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="国家">
          <el-input v-model="form.countriesCsv" placeholder="US,ID" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="语言">
          <el-input v-model="form.languagesCsv" placeholder="en,zh" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="平台">
          <el-input v-model="form.platformsCsv" placeholder="TikTok" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="类目">
          <el-input v-model="form.categoriesCsv" placeholder="逗号分隔" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="粉丝">
          <el-input-number v-model="form.minFollowers" :min="0" placeholder="最小" />
          <span class="range-split">-</span>
          <el-input-number v-model="form.maxFollowers" :min="0" placeholder="最大" />
        </el-form-item>
        <el-form-item label="互动率">
          <el-input-number v-model="form.minEngagementRate" :min="0" :max="1" :step="0.01" placeholder="≥" />
          <span class="range-split">-</span>
          <el-input-number v-model="form.maxEngagementRate" :min="0" :max="1" :step="0.01" placeholder="≤" />
        </el-form-item>
        <el-form-item label="增长率">
          <el-input-number v-model="form.minGrowthRate" :min="-1" :max="5" :step="0.01" placeholder="≥" />
          <span class="range-split">-</span>
          <el-input-number v-model="form.maxGrowthRate" :min="-1" :max="5" :step="0.01" placeholder="≤" />
        </el-form-item>
        <el-form-item label="报价(USD)">
          <el-input-number v-model="form.minQuote" :min="0" placeholder="≥" />
          <span class="range-split">-</span>
          <el-input-number v-model="form.maxQuote" :min="0" placeholder="≤" />
        </el-form-item>
        <el-form-item label="排序">
          <el-select v-model="form.sortBy" placeholder="字段" style="width: 200px">
            <el-option label="雇佣价值(30d)" value="employment_value_score_30d" />
            <el-option label="粉丝数" value="follower_count_latest" />
            <el-option label="互动率(30d)" value="engagement_rate_avg_30d" />
            <el-option label="增长率(30d)" value="follower_growth_rate_30d" />
            <el-option label="活跃分(30d)" value="active_score_30d" />
            <el-option label="粉丝质量分" value="follower_quality_score" />
            <el-option label="最低报价" value="quote_min_usd" />
            <el-option label="最高报价" value="quote_max_usd" />
            <el-option label="更新时间" value="updated_at" />
          </el-select>
          <el-select v-model="form.sortOrder" placeholder="方向" style="width: 120px">
            <el-option label="降序" value="desc" />
            <el-option label="升序" value="asc" />
          </el-select>
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section list">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title panel-title--sm">达人列表</div>
          <div class="panel-subtitle">共 {{ total }} 条</div>
        </div>
      </div>

      <el-table :data="items" class="list-table" v-loading="loading">
        <el-table-column label="达人" min-width="260">
          <template #default="{ row }">
            <div class="inf-cell">
              <div class="avatar">
                <img v-if="row.avatar_url" :src="row.avatar_url" alt="" />
                <div v-else class="avatar-fallback">{{ row.display_name?.slice(0, 1) || row.username?.slice(0, 1) }}</div>
              </div>
              <div class="inf-meta">
                <router-link class="inf-name" :to="`/starselect/influencers/${row.id}`">{{ row.display_name || '-' }}</router-link>
                <div class="inf-sub">@{{ row.username || '-' }}</div>
                <div class="inf-tags">
                  <el-tag v-for="t in row.tags?.slice(0, 3) || []" :key="t.id" size="small">{{ t.display_name || t.tag_key }}</el-tag>
                </div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="粉丝" width="120">
          <template #default="{ row }">{{ formatInt(row.metrics_30d_latest?.follower_count_latest) }}</template>
        </el-table-column>
        <el-table-column label="互动率(30d)" width="140">
          <template #default="{ row }">{{ formatPct(row.metrics_30d_latest?.engagement_rate_avg_30d) }}</template>
        </el-table-column>
        <el-table-column label="增长率(30d)" width="140">
          <template #default="{ row }">{{ formatPct(row.metrics_30d_latest?.follower_growth_rate_30d) }}</template>
        </el-table-column>
        <el-table-column label="报价(USD)" width="160">
          <template #default="{ row }">{{ formatRange(row.quote_min_usd, row.quote_max_usd) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button size="small" type="primary" :disabled="!activeProjectId" @click="addToProject(row)">加入项目</el-button>
            <el-button size="small" @click="copyUsername(row)">复制</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          layout="prev, pager, next, sizes, total"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :current-page="page"
          :total="total"
          @update:page-size="onSizeChange"
          @update:current-page="onPageChange"
        />
      </div>
    </section>

    <el-dialog v-model="createProjectVisible" title="新建项目" width="520px">
      <el-form :model="projectForm" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="projectForm.name" placeholder="项目名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="projectForm.description" type="textarea" :rows="3" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createProjectVisible = false">取消</el-button>
        <el-button type="primary" :loading="creatingProject" @click="submitProject">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

import {
  addInfluencerToProject,
  createProject,
  listProjects,
  listTags,
  searchInfluencers,
  searchShopInfluencers,
  type Influencer,
  type Project,
  type StarTag
} from '@/api/starselect'

const loading = ref(false)
const creatingProject = ref(false)

const tags = ref<StarTag[]>([])
const projects = ref<Project[]>([])
const activeProjectId = ref<string>('')
const isShopSearch = ref(false)

const form = reactive({
  keyword: '',
  tagIds: [] as string[],
  countriesCsv: '',
  languagesCsv: '',
  platformsCsv: '',
  categoriesCsv: '',
  minFollowers: undefined as number | undefined,
  maxFollowers: undefined as number | undefined,
  minEngagementRate: undefined as number | undefined,
  maxEngagementRate: undefined as number | undefined,
  minGrowthRate: undefined as number | undefined,
  maxGrowthRate: undefined as number | undefined,
  minQuote: undefined as number | undefined,
  maxQuote: undefined as number | undefined,
  sortBy: 'employment_value_score_30d',
  sortOrder: 'desc' as 'asc' | 'desc'
})

const items = ref<Influencer[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)

const createProjectVisible = ref(false)
const projectForm = reactive({ name: '', description: '' })

function openCreateProject() {
  projectForm.name = ''
  projectForm.description = ''
  createProjectVisible.value = true
}

async function submitProject() {
  if (!projectForm.name.trim()) {
    ElMessage.warning('请输入项目名称')
    return
  }
  creatingProject.value = true
  try {
    const created = await createProject({ name: projectForm.name.trim(), description: projectForm.description })
    await loadProjects()
    activeProjectId.value = created.id
    createProjectVisible.value = false
    ElMessage.success('已创建项目')
  } catch (e: any) {
    ElMessage.error(e?.message || '创建失败')
  } finally {
    creatingProject.value = false
  }
}

async function loadTags() {
  tags.value = await listTags()
}

async function loadProjects() {
  const data = await listProjects({ page: 1, page_size: 200 })
  projects.value = data?.results ?? data?.items ?? data ?? []
}

function csvToArr(v: string) {
  return (v || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean)
}

async function refresh() {
  loading.value = true
  try {
    const platforms = csvToArr(form.platformsCsv)
    const data = isShopSearch.value
      ? await searchShopInfluencers({
          keyword: form.keyword,
          page: page.value,
          page_size: pageSize.value,
          minFollowers: form.minFollowers,
          maxFollowers: form.maxFollowers,
          platforms
        })
      : await searchInfluencers({
          keyword: form.keyword,
          page: page.value,
          page_size: pageSize.value,
          tagIds: form.tagIds,
          countries: csvToArr(form.countriesCsv),
          languages: csvToArr(form.languagesCsv),
          platforms,
          categories: csvToArr(form.categoriesCsv),
          minFollowers: form.minFollowers,
          maxFollowers: form.maxFollowers,
          minEngagementRate: form.minEngagementRate,
          maxEngagementRate: form.maxEngagementRate,
          minGrowthRate: form.minGrowthRate,
          maxGrowthRate: form.maxGrowthRate,
          minQuote: form.minQuote,
          maxQuote: form.maxQuote,
          sortBy: form.sortBy,
          sortOrder: form.sortOrder
        })
    items.value = data.items || []
    total.value = data.count || 0
  } catch (e: any) {
    items.value = []
    total.value = 0
    ElMessage.error(e?.message || '加载失败')
  } finally {
    loading.value = false
  }
}

function onPageChange(v: number) {
  page.value = v
  refresh()
}

function onSizeChange(v: number) {
  pageSize.value = v
  page.value = 1
  refresh()
}

async function addToProject(row: Influencer) {
  if (!activeProjectId.value) return
  try {
    await addInfluencerToProject(activeProjectId.value, row.id)
    ElMessage.success('已加入项目')
  } catch (e: any) {
    ElMessage.error(e?.message || '操作失败')
  }
}

async function copyUsername(row: Influencer) {
  const text = row.username ? `@${row.username}` : row.display_name || ''
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制')
  } catch {
    ElMessage.error('复制失败')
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
  await Promise.all([loadTags(), loadProjects()])
  refresh()
})

watch(isShopSearch, () => {
  page.value = 1
  refresh()
})
</script>

<style scoped>
.toolbar-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}
.influencer-page {
  height: 100%;
  min-height: 0;
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.range-split {
  padding: 0 8px;
  color: rgba(15, 23, 42, 0.35);
  font-weight: 700;
}

.list {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.list-table {
  flex: 1;
  min-height: 0;
}
.inf-cell {
  display: flex;
  gap: 10px;
  align-items: center;
}
.avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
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
  color: rgba(15, 23, 42, 0.6);
}
.inf-meta {
  min-width: 0;
}
.inf-name {
  display: inline-block;
  color: #0f172a;
  font-weight: 900;
  text-decoration: none;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.inf-sub {
  color: rgba(15, 23, 42, 0.55);
  font-size: 12px;
  margin-top: 2px;
}
.inf-tags {
  margin-top: 6px;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
.pager {
  display: flex;
  justify-content: flex-end;
  padding-top: 10px;
}
</style>
