<template>
  <div class="page-stack">
    <section class="panel-section card">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">打印模板</div>
          <div class="panel-subtitle">配置面单/拣货单模板，支持占位符渲染与在线预览</div>
        </div>
      </div>
      <div class="toolbar">
        <div class="left">
          <el-input v-model="createForm.name" placeholder="模板名称" style="width: 220px" />
          <el-button type="primary" :loading="saving" @click="create">新增</el-button>
        </div>
        <div class="right">
          <el-button @click="refresh">刷新</el-button>
        </div>
      </div>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column label="名称" min-width="220" prop="name" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-tag size="small" :type="row.is_active ? 'success' : 'info'">{{ row.is_active ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
            <el-button link @click="toggle(row)">{{ row.is_active ? '停用' : '启用' }}</el-button>
            <el-button link @click="preview(row)">预览</el-button>
            <el-button link type="danger" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>

    <el-dialog v-model="editVisible" title="编辑打印模板" width="860px">
      <el-form :model="editForm" label-width="90px">
        <el-form-item label="名称" required>
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="editForm.is_active" />
        </el-form-item>
        <el-form-item label="HTML" required>
          <el-input v-model="editForm.template_html" type="textarea" :rows="14" />
        </el-form-item>
        <el-alert
          title="支持占位符：{{order_no}} {{shop_name}} {{recipient_name}} {{address}} {{tracking_no}}"
          type="info"
          :closable="false"
          show-icon
        />
      </el-form>
      <template #footer>
        <el-button @click="editVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="预览" width="860px">
      <div class="preview-wrap">
        <iframe class="preview" :srcdoc="previewHtml"></iframe>
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { createPrintTemplate, deletePrintTemplate, listPrintTemplates, updatePrintTemplate } from '@/api/order-center'

const loading = ref(false)
const saving = ref(false)
const tableData = ref<any[]>([])
const createForm = ref({ name: '' })

async function refresh() {
  loading.value = true
  try {
    const res = await listPrintTemplates()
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
    await createPrintTemplate({
      name,
      is_active: true,
      template_html:
        "<div style='font-family:Arial;padding:16px;border:1px solid #ddd;width:360px'>" +
        "<div style='font-size:16px;font-weight:700'>面单</div>" +
        "<div style='margin-top:8px'>订单号：{{order_no}}</div>" +
        "<div>店铺：{{shop_name}}</div>" +
        "<div>收件人：{{recipient_name}}</div>" +
        "<div>地址：{{address}}</div>" +
        "<div>运单号：{{tracking_no}}</div>" +
        '</div>'
    })
    ElMessage.success('已新增')
    createForm.value.name = ''
    refresh()
  } finally {
    saving.value = false
  }
}

async function toggle(row: any) {
  await updatePrintTemplate(row.id, { is_active: !row.is_active })
  ElMessage.success('已更新')
  refresh()
}

const editVisible = ref(false)
const editForm = ref({ id: undefined as number | undefined, name: '', is_active: true, template_html: '' })

function openEdit(row: any) {
  editForm.value = { ...row }
  editVisible.value = true
}

async function saveEdit() {
  await updatePrintTemplate(editForm.value.id!, {
    name: editForm.value.name,
    is_active: editForm.value.is_active,
    template_html: editForm.value.template_html
  })
  ElMessage.success('已保存')
  editVisible.value = false
  refresh()
}

const previewVisible = ref(false)
const previewHtml = ref('')

function preview(row: any) {
  const ctx: Record<string, string> = {
    order_no: 'ORDDEMO123',
    shop_name: 'Shopee旗舰店',
    recipient_name: '张三',
    address: '广东省深圳市南山区科技园',
    tracking_no: 'TRKDEMO123'
  }
  let html = row.template_html || ''
  for (const [k, v] of Object.entries(ctx)) {
    html = html.replaceAll(`{{${k}}}`, v)
  }
  previewHtml.value = `<html><body style="display:flex;gap:16px;flex-wrap:wrap">${html}</body></html>`
  previewVisible.value = true
}

async function remove(row: any) {
  await ElMessageBox.confirm('确认删除该模板？将自动停用。', '提示', { type: 'warning' })
  await deletePrintTemplate(row.id)
  ElMessage.success('已删除')
  refresh()
}

onMounted(async () => {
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

.preview-wrap {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  height: 520px;
}

.preview {
  width: 100%;
  height: 520px;
  border: none;
}
</style>
