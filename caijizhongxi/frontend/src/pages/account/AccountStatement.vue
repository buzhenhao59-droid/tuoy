<template>
  <div class="account-statement">
    <div class="header">
      <div class="title">收支明细</div>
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
            <el-form-item label="业务分类">
              <el-select
                v-model="filters.bizCategory"
                placeholder="请选择"
                clearable
              >
                <el-option label="全部" value="" />
                <el-option label="采购" value="purchase" />
                <el-option label="收款" value="receipt" />
                <el-option label="其它" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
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
        </el-row>

        <el-row :gutter="10" style="margin-top: 4px">
          <el-col :span="10">
            <el-form-item label="金额区间">
              <div class="amount-range">
                <el-input
                  v-model="filters.amountMin"
                  placeholder="最小金额"
                  clearable
                />
                <span class="amount-separator">-</span>
                <el-input
                  v-model="filters.amountMax"
                  placeholder="最大金额"
                  clearable
                />
              </div>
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

    <!-- 状态标签 -->
    <div class="status-actions">
      <el-tabs v-model="typeTab" class="status-tabs">
        <el-tab-pane :label="`全部 (${counts.all})`" name="all" />
        <el-tab-pane :label="`收入 (${counts.income})`" name="income" />
        <el-tab-pane :label="`支出 (${counts.expense})`" name="expense" />
      </el-tabs>

      <div class="actions">
        <el-button class="btn-ghost" @click="onExport">导出</el-button>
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
        <el-table-column prop="bizNo" label="业务单号" min-width="160" />
        <el-table-column prop="bizCategory" label="业务分类" min-width="140" />
        <el-table-column prop="type" label="类型" min-width="100" />
        <el-table-column prop="accountName" label="账户" min-width="180" />
        <el-table-column prop="amount" label="金额(元)" min-width="140">
          <template #default="{ row }">
            ¥ {{ row.amount ?? "-" }}
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="180" />
      </el-table>

      <div class="pager">
        <div class="pager-left">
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
const typeTab = ref("all");
const counts = reactive({
  all: 0,
  income: 0,
  expense: 0
});

const filters = reactive({
  bizNo: "",
  financeAccount: "",
  bizCategory: "",
  createdRange: [],
  amountMin: "",
  amountMax: ""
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
    type: typeTab.value,
    page: page.value,
    pageSize: pageSize.value,
    bizNo: filters.bizNo,
    financeAccount: filters.financeAccount,
    bizCategory: filters.bizCategory,
    dateFrom,
    dateTo,
    amountMin: filters.amountMin,
    amountMax: filters.amountMax
  };
}

async function fetchCounts() {
  try {
    const { data } = await http.get("/api/demo/account_statement/counts/");
    Object.assign(counts, data || {});
  } catch (e) {
    Object.assign(counts, {
      all: 0,
      income: 0,
      expense: 0
    });
  }
}

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await http.get("/api/demo/account_statement/", {
      params: buildParams()
    });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载收支明细失败（请检查后端服务/登录状态）");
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
  filters.bizCategory = "";
  filters.createdRange = [];
  filters.amountMin = "";
  filters.amountMax = "";
  page.value = 1;
  refreshAll();
}

function onExport() {
  ElMessage.info("导出收支明细（待接入）");
}

watch(
  () => typeTab.value,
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
.account-statement {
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

.amount-range {
  display: flex;
  align-items: center;
  gap: 6px;
}

.amount-separator {
  color: #6b7280;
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

.pager-meta {
  color: #6b7280;
  font-size: 12px;
}
</style>

