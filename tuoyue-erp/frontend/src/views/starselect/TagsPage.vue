<template>
  <div class="page-stack star-tags-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">标签管理</div>
          <div class="panel-subtitle">用于达人筛选维度配置</div>
        </div>
        <div class="toolbar-actions">
          <el-input v-model="form.tag_key" placeholder="tag_key" style="width: 180px" />
          <el-input v-model="form.display_name" placeholder="显示名" style="width: 180px" />
          <el-select v-model="form.language_code" style="width: 120px">
            <el-option label="zh" value="zh" />
            <el-option label="en" value="en" />
          </el-select>
          <el-button type="primary" :loading="creating" @click="create">新增</el-button>
        </div>
      </div>
    </section>

    <section class="panel-section table-section">
      <el-table :data="items" class="table" v-loading="loading">
        <el-table-column prop="display_name" label="名称" min-width="160" />
        <el-table-column prop="tag_key" label="Key" min-width="160" />
        <el-table-column prop="language_code" label="语言" width="100" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button size="small" type="danger" @click="remove(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage } from 'element-plus'

import { createTag, deleteTag, listTags, type StarTag } from '@/api/starselect'

const loading = ref(false)
const creating = ref(false)
const items = ref<StarTag[]>([])

const form = reactive({ tag_key: '', display_name: '', language_code: 'zh' })

async function refresh() {
  loading.value = true
  try {
    items.value = await listTags()
  } catch (e: any) {
    ElMessage.error(e?.message || '加载失败')
    items.value = []
  } finally {
    loading.value = false
  }
}

async function create() {
  if (!form.tag_key.trim() || !form.display_name.trim()) {
    ElMessage.warning('请输入 tag_key 和 显示名')
    return
  }
  creating.value = true
  try {
    await createTag({ tag_key: form.tag_key.trim(), display_name: form.display_name.trim(), language_code: form.language_code })
    form.tag_key = ''
    form.display_name = ''
    ElMessage.success('已新增')
    refresh()
  } catch (e: any) {
    ElMessage.error(e?.message || '新增失败')
  } finally {
    creating.value = false
  }
}

async function remove(id: string) {
  try {
    await deleteTag(id)
    ElMessage.success('已删除')
    refresh()
  } catch (e: any) {
    ElMessage.error(e?.message || '删除失败')
  }
}

onMounted(() => {
  refresh()
})
</script>

<style scoped>
.star-tags-page {
  height: 100%;
  min-height: 0;
}
.toolbar-actions {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.table-section {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.table {
  flex: 1;
  min-height: 0;
}
</style>
