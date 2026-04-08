<template>
  <div class="purchase-change-orders">
    <div class="header">
      <div class="title">采购变更单</div>
      <el-link class="help" type="primary" underline="never" @click="onHelp"
        >查看帮助</el-link
      >
    </div>

    <!-- 状态标签 -->
    <el-tabs v-model="statusTab" class="status-tabs" stretch>
      <el-tab-pane :label="`全部 (${counts.all})`" name="all" />
      <el-tab-pane :label="`待审核 (${counts.pending})`" name="pending" />
      <el-tab-pane :label="`已通过 (${counts.approved})`" name="approved" />
      <el-tab-pane :label="`已驳回 (${counts.rejected})`" name="rejected" />
    </el-tabs>

    <!-- 筛选区（两行） -->
    <el-card class="card card-filters" shadow="never">
      <el-form :model="filters" label-width="80px" class="filters" inline>
        <el-form-item label="空置仓库">
          <el-select v-model="filters.warehouse" placeholder="多个用逗号分隔, 双击输入更多" clearable>
            <el-option label="全部" value="" />
            <el-option label="上海仓" value="sh" />
            <el-option label="广州仓" value="gz" />
            <el-option label="义乌仓" value="yw" />
          </el-select>
        </el-form-item>

        <el-form-item label="采购单号">
          <el-input v-model="filters.orderNo" placeholder="多个用逗号分隔, 双击输入更多" clearable />
        </el-form-item>

        <el-form-item label="商品SKU">
          <el-input v-model="filters.sku" placeholder="多个用逗号分隔, 双击输入更多" clearable />
        </el-form-item>

        <el-form-item label="中文名">
          <el-input v-model="filters.cnName" placeholder="多个用逗号分隔, 双击输入更多" clearable />
        </el-form-item>

        <el-form-item label="仓库">
          <el-select v-model="filters.recvWarehouse" placeholder="包含任一关键词" clearable>
            <el-option label="全部" value="" />
            <el-option label="上海仓" value="sh" />
            <el-option label="广州仓" value="gz" />
          </el-select>
        </el-form-item>

        <el-form-item label="收货仓库">
          <el-select v-model="filters.supplier" placeholder="请选择, 支持搜索" clearable>
            <el-option label="全部" value="" />
            <el-option label="供货商A" value="sa" />
            <el-option label="供货商B" value="sb" />
          </el-select>
        </el-form-item>

        <el-form-item label="变更单号">
          <el-input v-model="filters.changeNo" placeholder="请输入" clearable />
        </el-form-item>

        <el-form-item label="采购员">
          <el-input v-model="filters.purchaser" placeholder="请输入" clearable />
        </el-form-item>

        <el-form-item label="创建日期">
          <el-date-picker
            v-model="filters.createdRange"
            type="daterange"
            range-separator="~"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>

        <el-form-item class="filter-actions">
          <el-button class="btn-primary" type="primary" @click="onSearch"
            >搜索</el-button
          >
          <el-button class="btn-ghost" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 列表 -->
    <el-card class="card card-table" shadow="never">
      <el-table
        :data="tableData"
        v-loading="loading"
        style="width: 100%"
        header-cell-class-name="table-header"
        empty-text="暂无数据"
      >
        <template #empty>
          <div class="table-empty">
            <div class="table-empty-icon" aria-hidden="true">
              <svg viewBox="0 0 64 64" width="64" height="64" fill="none">
                <path
                  d="M20 22.5 32 16l12 6.5v13.8c0 9.2-6.5 17.2-12 19-5.5-1.8-12-9.8-12-19V22.5Z"
                  stroke="#D1D5DB"
                  stroke-width="2"
                  stroke-linejoin="round"
                />
                <path
                  d="M26 30h12M26 36h12M26 42h8"
                  stroke="#D1D5DB"
                  stroke-width="2"
                  stroke-linecap="round"
                />
              </svg>
            </div>
            <div class="table-empty-text">暂无数据</div>
          </div>
        </template>

        <el-table-column prop="goods" label="商品信息" min-width="360" />
        <el-table-column prop="amountNew" label="采购金额（新增）" min-width="160" />
        <el-table-column prop="amountOld" label="采购金额（原始）" min-width="160" />
        <el-table-column prop="reason" label="变更原因" min-width="220" />
      </el-table>

      <div class="pager">
        <div class="pager-left">
          <span class="pager-meta">全选</span>
          <el-button text class="pager-btn" @click="onInvertSelect">反选</el-button>
          <span class="pager-split" />
          <span class="pager-meta">0%</span>
        </div>
        <el-pagination
          background
          layout="prev, pager, next, jumper, sizes"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          v-model:current-page="page"
          v-model:page-size="pageSize"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { http } from "@/api/http";

const loading = ref(false);
const statusTab = ref("all");
const counts = reactive({
  all: 0,
  pending: 0,
  approved: 0,
  rejected: 0
});

const filters = reactive({
  warehouse: "",
  orderNo: "",
  sku: "",
  cnName: "",
  recvWarehouse: "",
  supplier: "",
  changeNo: "",
  purchaser: "",
  createdRange: []
});

const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const tableData = ref([]);

async function fetchCounts() {
  try {
    const { data } = await http.get("/api/purchase/change-orders/counts/");
    Object.assign(counts, data || {});
  } catch (e) {
    Object.assign(counts, { all: 0, pending: 0, approved: 0, rejected: 0 });
  }
}

function buildParams() {
  const [dateFrom, dateTo] = Array.isArray(filters.createdRange)
    ? filters.createdRange
    : [];
  return {
    status: statusTab.value,
    page: page.value,
    pageSize: pageSize.value,
    warehouse: filters.warehouse,
    supplier: filters.supplier,
    changeNo: filters.changeNo,
    orderNo: filters.orderNo,
    sku: filters.sku,
    cnName: filters.cnName,
    dateFrom,
    dateTo
  };
}

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await http.get("/api/purchase/change-orders/", {
      params: buildParams()
    });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载采购变更单失败（请检查后端服务/登录状态）");
  } finally {
    loading.value = false;
  }
}

async function refreshAll() {
  await Promise.all([fetchCounts(), fetchList()]);
}

function onHelp() {
  ElMessage.info("帮助文档入口（待接入）");
}

function onSearch() {
  page.value = 1;
  refreshAll();
}

function onReset() {
  filters.warehouse = "";
  filters.orderNo = "";
  filters.sku = "";
  filters.cnName = "";
  filters.recvWarehouse = "";
  filters.supplier = "";
  filters.changeNo = "";
  filters.purchaser = "";
  filters.createdRange = [];
  page.value = 1;
  refreshAll();
}

function onInvertSelect() {
  ElMessage.info("反选（待接入）");
}

watch(
  () => statusTab.value,
  async () => {
    page.value = 1;
    await fetchList();
  }
);

watch(
  () => [page.value, pageSize.value],
  async () => {
    await fetchList();
  }
);

onMounted(() => {
  refreshAll();
});
</script>

<style scoped>
.purchase-change-orders {
  background: #ffffff;
}

.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
}

.help {
  font-size: 13px;
}

/* tabs 胶囊按钮（统一风格） */
.status-tabs :deep(.el-tabs__header) {
  margin: 0 0 10px;
  border-bottom: 0;
}

.status-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.status-tabs :deep(.el-tabs__nav) {
  border: 0;
}

.status-tabs :deep(.el-tabs__item) {
  height: 28px;
  line-height: 28px;
  padding: 0 14px !important;
  border: 1px solid #e5e7eb !important;
  border-radius: 4px !important;
  margin-right: 8px;
  color: #6b7280;
  background: #ffffff;
}

.status-tabs :deep(.el-tabs__item.is-active) {
  border-color: #1890ff !important;
  background: #1890ff;
  color: #ffffff;
  font-weight: 600;
}

.status-tabs :deep(.el-tabs__active-bar) {
  display: none;
}

.card {
  border: 1px solid #f3f4f6;
  border-radius: 4px;
}

.card-filters :deep(.el-card__body) {
  padding: 12px 12px 4px;
}

.card-table :deep(.el-card__body) {
  padding: 0 0 12px;
}

.filters :deep(.el-form-item) {
  margin-bottom: 10px;
}

.filters :deep(.el-form-item__label) {
  color: #6b7280;
  padding-right: 8px;
}

.filters :deep(.el-input),
.filters :deep(.el-select),
.filters :deep(.el-input__wrapper),
.filters :deep(.el-date-editor) {
  width: 220px;
}

.filters :deep(.el-input__wrapper),
.filters :deep(.el-select__wrapper) {
  border-radius: 4px;
}

.filter-actions {
  margin-left: auto;
}

.btn-primary {
  background: #1890ff;
  border-color: #1890ff;
  border-radius: 4px;
}

.btn-primary:hover {
  background: #40a9ff;
  border-color: #40a9ff;
}

.btn-ghost {
  background: #ffffff;
  border-color: #e5e7eb;
  color: #374151;
  border-radius: 4px;
}

.btn-ghost:hover {
  border-color: #1890ff;
  color: #1890ff;
}

:deep(.table-header) {
  background: #f3f4f6;
  color: #6b7280;
  font-weight: 600;
}

.card-table :deep(.el-table) {
  border-top: 1px solid #f3f4f6;
}

.table-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  padding: 54px 0 60px;
  color: #9aa1a9;
}

.table-empty-text {
  margin-top: 10px;
  font-size: 12px;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding: 0 12px;
}

.pager-left {
  display: flex;
  gap: 6px;
  align-items: center;
}

.pager-btn {
  color: #9aa1a9;
}

.pager-btn:hover {
  color: #1890ff;
}

.pager-meta {
  color: #6b7280;
  font-size: 12px;
}

.pager-split {
  display: inline-block;
  width: 1px;
  height: 12px;
  background: #e5e7eb;
  margin: 0 6px;
}
</style>

