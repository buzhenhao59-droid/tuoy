<template>
  <div class="page-stack star-projects-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">项目管理</div>
          <div class="panel-subtitle">用于达人分组管理与导出</div>
        </div>
        <div class="toolbar-actions">
          <el-button type="primary" @click="openCreate">新建项目</el-button>
        </div>
      </div>
    </section>

    <div class="grid">
      <section class="panel-section left">
        <div class="panel-header panel-header--dense">
          <div>
            <div class="panel-title panel-title--sm">项目列表</div>
          </div>
        </div>
        <el-table :data="projects" class="table" v-loading="loadingProjects" @row-click="selectProject">
          <el-table-column prop="name" label="项目" min-width="160" />
          <el-table-column prop="status" label="状态" width="120" />
        </el-table>
      </section>

      <section class="panel-section right">
        <div class="panel-header panel-header--dense">
          <div>
            <div class="panel-title panel-title--sm">{{ activeProject?.name || '请选择项目' }}</div>
            <div class="panel-subtitle">项目内达人列表</div>
          </div>
          <div class="right-actions">
            <el-button :disabled="!activeProject" @click="exportCsv">导出CSV</el-button>
            <el-button :disabled="!activeProject" @click="refreshItems">刷新</el-button>
          </div>
        </div>

        <el-table :data="items" class="table" v-loading="loadingItems">
          <el-table-column label="达人" min-width="240">
            <template #default="{ row }">
              <div class="inf">
                <div class="inf-name">{{ row.influencer?.display_name || '-' }}</div>
                <div class="inf-sub">@{{ row.influencer?.username || '-' }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="note" label="备注" min-width="180" />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <el-button size="small" type="primary" @click="goDetail(row)">详情</el-button>
            </template>
          </el-table-column>
        </el-table>
      </section>
    </div>

    <el-dialog v-model="createVisible" title="新建项目" width="520px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name" placeholder="项目名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createVisible = false">取消</el-button>
        <el-button type="primary" :loading="creating" @click="create">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'

import { createProject, exportProjectCsvUrl, listProjectInfluencers, listProjects, type Project } from '@/api/starselect'

const router = useRouter()

const loadingProjects = ref(false)
const loadingItems = ref(false)
const projects = ref<Project[]>([])
const activeProjectId = ref<string>('')
const items = ref<any[]>([])

const activeProject = computed(() => projects.value.find((p) => p.id === activeProjectId.value) || null)

const createVisible = ref(false)
const creating = ref(false)
const form = reactive({ name: '', description: '' })

function openCreate() {
  form.name = ''
  form.description = ''
  createVisible.value = true
}

async function loadProjects() {
  loadingProjects.value = true
  try {
    const data = await listProjects({ page: 1, page_size: 200 })
    projects.value = data?.results ?? data?.items ?? data ?? []
    if (!activeProjectId.value && projects.value.length) {
      activeProjectId.value = projects.value[0].id
      refreshItems()
    }
  } catch (e: any) {
    ElMessage.error(e?.message || '加载失败')
    projects.value = []
  } finally {
    loadingProjects.value = false
  }
}

async function refreshItems() {
  if (!activeProjectId.value) return
  loadingItems.value = true
  try {
    const data = await listProjectInfluencers(activeProjectId.value)
    items.value = data.items || []
  } catch (e: any) {
    ElMessage.error(e?.message || '加载失败')
    items.value = []
  } finally {
    loadingItems.value = false
  }
}

async function selectProject(row: Project) {
  activeProjectId.value = row.id
  refreshItems()
}

async function create() {
  if (!form.name.trim()) {
    ElMessage.warning('请输入项目名称')
    return
  }
  creating.value = true
  try {
    const created = await createProject({ name: form.name.trim(), description: form.description })
    createVisible.value = false
    await loadProjects()
    activeProjectId.value = created.id
    refreshItems()
    ElMessage.success('已创建')
  } catch (e: any) {
    ElMessage.error(e?.message || '创建失败')
  } finally {
    creating.value = false
  }
}

function exportCsv() {
  if (!activeProjectId.value) return
  window.open(exportProjectCsvUrl(activeProjectId.value), '_blank', 'noopener,noreferrer')
}

function goDetail(row: any) {
  const influencerId = row?.influencer?.id
  if (!influencerId) return
  router.push(`/starselect/influencers/${influencerId}`)
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.star-projects-page { height: 100%; min-height: 0; }
.grid {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: 360px minmax(0, 1fr);
  gap: 16px;
}
.left,
.right {
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.right-actions {
  display: flex;
  gap: 8px;
}
.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}
.table {
  flex: 1;
  min-height: 0;
}
.inf-name {
  font-weight: 900;
  color: #0f172a;
}
.inf-sub {
  margin-top: 2px;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.55);
}
</style>
