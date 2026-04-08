<template>
  <div class="page-stack">
    <section class="panel-section scan-card">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">扫描发货</div>
          <div class="panel-subtitle">扫码枪输入订单号/包裹号/运单号，快速完成发货流转</div>
        </div>
      </div>
      <el-form :model="form" inline @submit.prevent>
        <el-form-item label="扫描">
          <el-input
            v-model="form.code"
            placeholder="扫码枪输入：订单号/包裹号/运单号"
            style="width: 420px"
            @keyup.enter="doScan"
          />
        </el-form-item>
        <el-form-item>
          <el-switch v-model="form.markShipped" active-text="自动标记已发货" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="doScan">确认</el-button>
          <el-button :disabled="logs.length === 0" @click="clearLogs">清空记录</el-button>
        </el-form-item>
      </el-form>

      <el-divider />

      <div class="result">
        <div class="panel-title panel-title--sm">最新结果</div>
        <div v-if="lastResult">
          <el-descriptions :column="2" border>
            <el-descriptions-item label="订单号">{{ lastResult.order_no }}</el-descriptions-item>
            <el-descriptions-item label="状态">{{ statusLabel(lastResult.status) }}</el-descriptions-item>
            <el-descriptions-item label="店铺">{{ lastResult.shop_name }}</el-descriptions-item>
            <el-descriptions-item label="平台">{{ lastResult.platform }}</el-descriptions-item>
            <el-descriptions-item label="收件人">{{ lastResult.recipient_name }}</el-descriptions-item>
            <el-descriptions-item label="运单号">{{ lastResult.tracking_no || '-' }}</el-descriptions-item>
          </el-descriptions>
        </div>
        <el-empty v-else description="等待扫描" />
      </div>
    </section>

    <section class="panel-section log-card">
      <div class="panel-title panel-title--sm">扫描记录</div>
      <el-table :data="logs" style="width: 100%" height="420">
        <el-table-column label="时间" width="180" prop="time" />
        <el-table-column label="内容" width="220" prop="code" />
        <el-table-column label="结果" min-width="260">
          <template #default="{ row }">
            <div v-if="row.ok" class="ok">
              <div>订单：{{ row.item.order_no }}</div>
              <div class="muted">状态：{{ statusLabel(row.item.status) }} ｜ 运单：{{ row.item.tracking_no || '-' }}</div>
            </div>
            <div v-else class="err">{{ row.message }}</div>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { scanCode } from '@/api/order-center'

const form = ref({ code: '', markShipped: true })
const loading = ref(false)
const lastResult = ref<any>(null)
const logs = ref<any[]>([])

function statusLabel(s: string) {
  return (
    {
      pending: '待处理',
      to_print: '待打单',
      shipping: '交运平台',
      shipped: '已发货',
      voided: '已撤置'
    }[s] || s
  )
}

function nowStr() {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

async function doScan() {
  const code = form.value.code.trim()
  if (!code) return
  loading.value = true
  try {
    const res = await scanCode(code, form.value.markShipped)
    lastResult.value = res.item
    logs.value.unshift({ ok: true, time: nowStr(), code, item: res.item })
    ElMessage.success(res.message || '扫描成功')
    form.value.code = ''
  } catch (e: any) {
    const message = e?.message || '扫描失败'
    logs.value.unshift({ ok: false, time: nowStr(), code, message })
  } finally {
    loading.value = false
  }
}

function clearLogs() {
  logs.value = []
  lastResult.value = null
}
</script>

<style scoped>
.scan-card :deep(.panel-title--sm),
.log-card :deep(.panel-title--sm) {
  margin-bottom: 10px;
}

.muted {
  font-size: 12px;
  color: #6b7280;
}

.ok {
  color: #111827;
}

.err {
  color: #ef4444;
}
</style>
