<template>
  <div class="account-receipts">
    <div class="header">
      <div class="title">收款登记</div>
    </div>

    <!-- 筛选区 -->
    <el-card class="card card-filters" shadow="never">
      <el-form :model="filters" label-width="86px" class="filters" inline>
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item label="业务单号">
              <el-input
                v-model="filters.bizNo"
                placeholder="请输入"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="财务账户">
              <el-select
                v-model="filters.financeAccount"
                placeholder="请选择"
                clearable
              >
                <el-option label="全部" value="" />
                <el-option label="基本户" value="basic" />
                <el-option label="一般户" value="normal" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="收款类型">
              <el-select
                v-model="filters.receiptType"
                placeholder="请选择"
                clearable
              >
                <el-option label="全部" value="" />
                <el-option label="货款" value="goods" />
                <el-option label="服务费" value="service" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="关联业务">
              <el-input
                v-model="filters.relatedBiz"
                placeholder="请输入"
                clearable
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10" style="margin-top: 4px">
          <el-col :span="8">
            <el-form-item label="创建日期">
              <el-date-picker
                v-model="filters.createdRange"
                type="daterange"
                range-separator="-"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>

          <el-col :span="6">
            <el-form-item label="来源类型">
              <el-select
                v-model="filters.sourceType"
                placeholder="请选择"
                clearable
              >
                <el-option label="全部" value="" />
                <el-option label="系统生成" value="system" />
                <el-option label="手工录入" value="manual" />
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="4">
            <el-form-item class="filter-actions">
              <el-button class="btn-primary" type="primary" @click="onSearch"
                >搜索</el-button
              >
              <el-button class="btn-ghost" @click="onReset">重置</el-button>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <!-- 状态标签 + 按钮 -->
    <div class="status-actions">
      <el-tabs v-model="statusTab" class="status-tabs">
        <el-tab-pane :label="`全部 (${counts.all})`" name="all" />
        <el-tab-pane :label="`待收款 (${counts.to_receive})`" name="to_receive" />
        <el-tab-pane :label="`已到账 (${counts.received})`" name="received" />
      </el-tabs>

      <div class="actions">
        <el-button class="btn-primary" type="primary" @click="onCreate"
          >新增收款单</el-button
        >
      </div>
    </div>

    <!-- 表格 -->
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

        <el-table-column type="selection" width="44" />
        <el-table-column prop="receiptNo" label="单号" min-width="160" />
        <el-table-column prop="receiptType" label="收款类型" min-width="140" />
        <el-table-column
          prop="relatedBiz"
          label="关联业务"
          min-width="180"
        />
        <el-table-column
          prop="amount"
          label="收款金额(元)"
          min-width="160"
        >
          <template #default="{ row }">¥ {{ row.amount ?? "-" }}</template>
        </el-table-column>
        <el-table-column
          prop="createdAt"
          label="创建时间"
          min-width="180"
        />
        <el-table-column
          prop="sourceType"
          label="来源类型"
          min-width="140"
        />
        <el-table-column prop="status" label="状态" min-width="120" />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default>
            <el-button link type="primary" @click="onView">查看</el-button>
            <el-button link type="danger" @click="onDelete">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <div class="pager-left">
          <span class="pager-meta">全选</span>
          <el-button text class="pager-btn" @click="onInvertSelect"
            >反选</el-button
          >
          <span class="pager-split" />
          <span class="pager-meta">0条</span>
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
  to_receive: 0,
  received: 0
});

const filters = reactive({
  bizNo: "",
  financeAccount: "",
  receiptType: "",
  relatedBiz: "",
  createdRange: [],
  sourceType: ""
});

const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const tableData = ref([]);

function buildParams() {
  const [dateFrom, dateTo] = Array.isArray(filters.createdRange)
    ? filters.createdRange
    : [];
  return {
    status: statusTab.value,
    page: page.value,
    pageSize: pageSize.value,
    bizNo: filters.bizNo,
    financeAccount: filters.financeAccount,
    receiptType: filters.receiptType,
    relatedBiz: filters.relatedBiz,
    sourceType: filters.sourceType,
    dateFrom,
    dateTo
  };
}

async function fetchCounts() {
  try {
    const { data } = await http.get("/api/demo/account_receipts/counts/");
    Object.assign(counts, data || {});
  } catch (e) {
    Object.assign(counts, {
      all: 0,
      to_receive: 0,
      received: 0
    });
  }
}

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await http.get("/api/demo/account_receipts/", {
      params: buildParams()
    });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载收款登记失败（请检查后端服务/登录状态）");
  } finally {
    loading.value = false;
  }
}

async function refreshAll() {
  await Promise.all([fetchCounts(), fetchList()]);
}

function onSearch() {
  page.value = 1;
  refreshAll();
}

function onReset() {
  filters.bizNo = "";
  filters.financeAccount = "";
  filters.receiptType = "";
  filters.relatedBiz = "";
  filters.createdRange = [];
  filters.sourceType = "";
  page.value = 1;
  refreshAll();
}

function onCreate() {
  ElMessage.info("新增收款单（待接入）");
}

function onView() {
  ElMessage.info("查看（待接入详情抽屉）");
}

function onDelete() {
  ElMessage.info("删除（待接入工作流）");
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
.account-receipts {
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
  margin-bottom: 8px;
}

.filters :deep(.el-form-item__label) {
  color: #6b7280;
  padding-right: 8px;
}

.filters :deep(.el-input),
.filters :deep(.el-select),
.filters :deep(.el-input__wrapper),
.filters :deep(.el-select__wrapper),
.filters :deep(.el-date-editor) {
  width: 100%;
}

.filter-actions {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 10px;
}

.status-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 10px 0 4px;
}

.status-tabs :deep(.el-tabs__header) {
  margin: 0;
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

.actions {
  display: flex;
  align-items: center;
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

