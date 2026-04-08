<template>
  <div class="page-stack order-center-page">
    <section class="panel-section order-head">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">订单处理</div>
          <div class="panel-subtitle">筛选、交运、打印与发货</div>
        </div>
        <el-button @click="refresh">刷新</el-button>
      </div>

      <el-tabs v-model="activeTab" class="status-tabs" @tab-change="onTabChange">
        <el-tab-pane :label="`待处理 (${counts.pending})`" name="pending" />
        <el-tab-pane :label="`待打单 (${counts.to_print})`" name="to_print" />
        <el-tab-pane :label="`交运平台 (${counts.shipping})`" name="shipping" />
        <el-tab-pane :label="`已发货 (${counts.shipped})`" name="shipped" />
        <el-tab-pane :label="`已撤置 (${counts.voided})`" name="voided" />
      </el-tabs>

      <el-form :model="filters" inline class="order-filters">
        <el-form-item label="平台">
          <el-select v-model="filters.platform" style="width: 160px" @change="refresh">
            <el-option label="全部" value="all" />
            <el-option v-for="p in meta.platforms" :key="p.code" :label="p.name" :value="p.code" />
          </el-select>
        </el-form-item>
        <el-form-item label="店铺">
          <el-select v-model="filters.shopId" clearable style="width: 220px" @change="refresh">
            <el-option v-for="s in filteredShops" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input
            v-model="filters.keyword"
            placeholder="包裹号/订单号/运单号/客户"
            style="width: 380px"
            clearable
            @keyup.enter="refresh"
          >
            <template #append>
              <el-button @click="refresh">
                <el-icon><Search /></el-icon>
              </el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>

      <div class="action-bar">
        <div class="left">
          <el-button type="primary" :disabled="selectedIds.length === 0" @click="doApplyTracking">
            申请运单号
          </el-button>
          <el-button :disabled="selectedIds.length === 0" @click="openPrintDialog">打印面单</el-button>
          <el-button :disabled="selectedIds.length === 0" @click="doShip">标记已发货</el-button>
          <el-button :disabled="selectedIds.length === 0" type="danger" plain @click="doVoid">撤置订单</el-button>
          <el-button @click="doSync">同步订单</el-button>
        </div>
      </div>
    </section>

    <section class="panel-section table-card">
      <el-table
        :data="tableData"
        v-loading="loading"
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column label="产品信息" min-width="320">
          <template #default="{ row }">
            <div v-for="item in row.items" :key="item.id || item.sku" class="product-line">
              <el-image :src="item.image" class="img" fit="cover" />
              <div class="prod">
                <div class="name">{{ item.name }}</div>
                <div class="sub">SKU: {{ item.sku }} ｜ 数量: x{{ item.qty }}</div>
              </div>
            </div>
            <div class="order-nos">
              <el-tag size="small" type="info">系统单号：{{ row.order_no }}</el-tag>
              <el-tag size="small" type="info">外部单号：{{ row.external_order_no || '-' }}</el-tag>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="店铺/平台" width="200">
          <template #default="{ row }">
            <div class="kv">
              <div class="v">{{ row.shop_name }}</div>
              <div class="k">{{ row.platform }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="金额" width="120">
          <template #default="{ row }">
            <div class="amount">{{ row.currency }} {{ row.total_amount }}</div>
          </template>
        </el-table-column>

        <el-table-column label="收件人" width="180">
          <template #default="{ row }">
            <div class="kv">
              <div class="v">{{ row.recipient_name }}</div>
              <div class="k">{{ row.recipient_phone || '-' }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="包裹/物流" min-width="220">
          <template #default="{ row }">
            <div class="kv">
              <div class="v">{{ row.logistics_no || '-' }}</div>
              <div class="k">{{ row.tracking_no || '暂无运单号' }}</div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="下单时间" width="180">
          <template #default="{ row }">
            <div class="time">{{ row.ordered_at }}</div>
          </template>
        </el-table-column>

        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button link @click="quickApplyTracking(row.id)">运单号</el-button>
            <el-button link @click="quickPrint(row.id)">打印</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="refresh"
          @current-change="refresh"
        />
      </div>
    </section>

    <el-drawer v-model="detailVisible" title="订单详情" size="520px">
      <div v-if="detailLoading" class="drawer-loading">
        <el-skeleton :rows="10" animated />
      </div>
      <div v-else-if="detail">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="系统单号">{{ detail.order_no }}</el-descriptions-item>
          <el-descriptions-item label="外部单号">{{ detail.external_order_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">{{ statusLabel(detail.status) }}</el-descriptions-item>
          <el-descriptions-item label="平台/店铺">{{ detail.platform }} / {{ detail.shop_name }}</el-descriptions-item>
          <el-descriptions-item label="收件人">{{ detail.recipient_name }}</el-descriptions-item>
          <el-descriptions-item label="电话">{{ detail.recipient_phone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="地址">{{ detail.address || '-' }}</el-descriptions-item>
          <el-descriptions-item label="包裹号">{{ detail.logistics_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="运单号">{{ detail.tracking_no || '-' }}</el-descriptions-item>
          <el-descriptions-item label="备注">{{ detail.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="drawer-actions">
          <el-button :disabled="!detail.id" @click="setStatus(detail.id, 'to_print')">转待打单</el-button>
          <el-button :disabled="!detail.id" @click="setStatus(detail.id, 'shipping')">转交运平台</el-button>
          <el-button type="primary" :disabled="!detail.id" @click="setStatus(detail.id, 'shipped')">转已发货</el-button>
        </div>
      </div>
    </el-drawer>

    <el-dialog v-model="printDialogVisible" title="打印面单" width="520px">
      <el-form :model="printForm" label-width="90px">
        <el-form-item label="模板">
          <el-select v-model="printForm.templateId" style="width: 320px">
            <el-option v-for="t in meta.print_templates" :key="t.id" :label="t.name" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="提示">
          <el-alert
            title="将生成可打印 HTML，并自动弹出打印窗口。"
            type="info"
            :closable="false"
            show-icon
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="printDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="doPrint">生成并打印</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import {
  fetchMeta,
  fetchOrderCounts,
  fetchOrderDetail,
  fetchOrders,
  orderAction,
  updateOrder
} from '@/api/order-center'

const activeTab = ref('pending')
const loading = ref(false)
const tableData = ref<any[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const selectedIds = ref<number[]>([])

const meta = ref({ platforms: [], shops: [], logistics_channels: [], print_templates: [] } as any)
const counts = ref({ pending: 0, to_print: 0, shipping: 0, shipped: 0, voided: 0, after_sale: 0 })
const filters = ref({ platform: 'all', shopId: undefined as number | undefined, keyword: '' })

const detailVisible = ref(false)
const detailLoading = ref(false)
const detail = ref<any>(null)

const printDialogVisible = ref(false)
const printForm = ref({ templateId: undefined as number | undefined })

const filteredShops = computed(() => {
  if (filters.value.platform === 'all') return meta.value.shops
  const p = meta.value.platforms.find((x: any) => x.code === filters.value.platform)
  if (!p) return meta.value.shops
  return meta.value.shops.filter((s: any) => s.platform_id === p.id)
})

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

async function loadMeta() {
  const res = await fetchMeta()
  meta.value = res
  if (!printForm.value.templateId && res.print_templates.length > 0) {
    printForm.value.templateId = res.print_templates[0].id
  }
}

async function loadCounts() {
  const res = await fetchOrderCounts({
    platform: filters.value.platform,
    shopId: filters.value.shopId,
    keyword: filters.value.keyword
  })
  counts.value = res.counts
}

async function loadOrders() {
  loading.value = true
  try {
    const res = await fetchOrders({
      status: activeTab.value,
      platform: filters.value.platform,
      shopId: filters.value.shopId,
      keyword: filters.value.keyword,
      page: page.value,
      pageSize: pageSize.value
    })
    tableData.value = res.items
    total.value = res.total
  } finally {
    loading.value = false
  }
}

async function refresh() {
  selectedIds.value = []
  await Promise.all([loadCounts(), loadOrders()])
}

function onTabChange() {
  page.value = 1
  refresh()
}

function onSelectionChange(rows: any[]) {
  selectedIds.value = rows.map((r) => r.id)
}

async function doSync() {
  const res = await orderAction('sync', [], { count: 20 })
  ElMessage.success(res.message)
  refresh()
}

async function doApplyTracking() {
  const res = await orderAction('apply_tracking', selectedIds.value)
  ElMessage.success(res.message)
  refresh()
}

async function doShip() {
  const res = await orderAction('ship', selectedIds.value)
  ElMessage.success(res.message)
  refresh()
}

async function doVoid() {
  const res = await orderAction('void', selectedIds.value)
  ElMessage.success(res.message)
  refresh()
}

function openPrintDialog() {
  printDialogVisible.value = true
}

function writePrintHtml(html: string) {
  const w = window.open('', '_blank')
  if (!w) return
  w.document.open()
  w.document.write(html)
  w.document.close()
  w.focus()
  setTimeout(() => w.print(), 30)
}

async function doPrint() {
  const res = await orderAction('print', selectedIds.value, { templateId: printForm.value.templateId })
  ElMessage.success(res.message)
  if (res.html) writePrintHtml(res.html)
  printDialogVisible.value = false
  refresh()
}

async function quickApplyTracking(id: number) {
  const res = await orderAction('apply_tracking', [id])
  ElMessage.success(res.message)
  refresh()
}

async function quickPrint(id: number) {
  const res = await orderAction('print', [id], { templateId: printForm.value.templateId })
  ElMessage.success(res.message)
  if (res.html) writePrintHtml(res.html)
  refresh()
}

async function openDetail(id: number) {
  detailVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    const res = await fetchOrderDetail(id)
    detail.value = res.item
  } finally {
    detailLoading.value = false
  }
}

async function setStatus(id: number, status: string) {
  await updateOrder(id, { status })
  ElMessage.success('已更新状态')
  openDetail(id)
  refresh()
}

onMounted(async () => {
  await loadMeta()
  await refresh()
})
</script>

<style scoped>
.order-center-page {
  min-height: 0;
}

.table-card {
  background: #ffffff;
  border: 1px solid rgba(15, 23, 42, 0.08);
}

.table-card {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.table-card :deep(.el-card__body) {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.table-card :deep(.el-table) {
  flex: 1;
  min-height: 0;
}

.action-bar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.action-bar .left,
.action-bar .right {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.product-line {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}

.img {
  width: 44px;
  height: 44px;
  border-radius: 6px;
}

.name {
  font-size: 13px;
  line-height: 1.4;
  color: #111827;
}

.sub,
.kv .k,
.time {
  font-size: 12px;
  color: #6b7280;
}

.order-nos {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;
}

.kv .v {
  font-size: 13px;
  color: #111827;
}

.amount {
  font-weight: 700;
  color: #ef4444;
}

.pagination {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}

.drawer-actions {
  display: flex;
  gap: 8px;
  margin-top: 14px;
}
</style>
