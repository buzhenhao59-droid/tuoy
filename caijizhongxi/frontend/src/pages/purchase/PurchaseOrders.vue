<template>
  <div class="purchase-orders">
    <div class="header">
      <div class="title">采购单</div>
      <el-link class="help" type="primary" underline="never" @click="onHelp"
        >查看帮助</el-link
      >
    </div>

    <!-- 状态标签 -->
    <el-tabs v-model="statusTab" class="status-tabs" stretch>
      <el-tab-pane :label="`全部 (${counts.all})`" name="all" />
      <el-tab-pane :label="`草稿箱 (${counts.draft})`" name="draft" />
      <el-tab-pane :label="`待提交 (${counts.to_submit})`" name="to_submit" />
      <el-tab-pane :label="`待收货 (${counts.to_receive})`" name="to_receive" />
      <el-tab-pane :label="`已完成 (${counts.done})`" name="done" />
      <el-tab-pane :label="`已取消/退款 (${counts.cancel})`" name="cancel" />
    </el-tabs>

    <!-- 筛选区 -->
    <el-card class="card card-filters" shadow="never">
      <el-form :model="filters" label-width="80px" class="filters" inline>
        <el-form-item label="采购单号">
          <el-input v-model="filters.orderNo" placeholder="多个用逗号分隔" clearable />
        </el-form-item>

        <el-form-item label="商品SKU">
          <el-input v-model="filters.sku" placeholder="多个用逗号分隔" clearable />
        </el-form-item>

        <el-form-item label="中文名称">
          <el-input v-model="filters.cnName" placeholder="多个用逗号分隔" clearable />
        </el-form-item>

        <el-form-item label="仓库">
          <el-select v-model="filters.warehouse" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="上海仓" value="sh" />
            <el-option label="广州仓" value="gz" />
            <el-option label="义乌仓" value="yw" />
          </el-select>
        </el-form-item>

        <el-form-item label="供货商">
          <el-select v-model="filters.supplier" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="供货商A" value="sa" />
            <el-option label="供货商B" value="sb" />
          </el-select>
        </el-form-item>

        <el-form-item label="物流单号">
          <el-input v-model="filters.logisticsNo" placeholder="请输入" clearable />
        </el-form-item>

        <el-form-item label="备注">
          <el-input v-model="filters.remark" placeholder="请输入" clearable />
        </el-form-item>

        <el-form-item label="采购员">
          <el-input v-model="filters.purchaser" placeholder="请输入" clearable />
        </el-form-item>

        <el-form-item label="创建日期">
          <el-date-picker
            v-model="filters.createdRange"
            type="daterange"
            range-separator="~"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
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

    <!-- 按钮区 -->
    <div class="actions">
      <div class="actions-left">
        <el-button class="btn-primary" type="primary" @click="onCreate"
          >创建采购单</el-button
        >

        <el-dropdown @command="onCommand">
          <el-button class="btn-ghost">
            批量打印
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="batch_print">批量打印</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-dropdown @command="onCommand">
          <el-button class="btn-ghost">
            导入导出
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="import">导入</el-dropdown-item>
              <el-dropdown-item command="export">导出</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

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

        <el-table-column type="selection" width="44" />
        <el-table-column label="商品信息" min-width="320">
          <template #default="{ row }">
            <div class="goods">
              <div class="goods-main">
                <div class="goods-title">{{ row.name || "-" }}</div>
                <div class="goods-sub">采购单号：{{ row.orderNo || "-" }}</div>
              </div>
              <el-link
                type="primary"
                :underline="false"
                class="goods-view"
                @click="onView(row)"
                >展开</el-link
              >
            </div>
          </template>
        </el-table-column>

        <el-table-column prop="amount" label="采购金额" min-width="140">
          <template #default="{ row }">¥ {{ row.amount ?? "-" }}</template>
        </el-table-column>
        <el-table-column prop="relatedOrderCount" label="关联订单总量" min-width="160" />
        <el-table-column label="收货进度" min-width="160">
          <template #default="{ row }">
            <span v-if="row.receiveProgress"
              >{{ row.receiveProgress.received }}/{{ row.receiveProgress.total }}</span
            >
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="160" />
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
import { ArrowDown } from "@element-plus/icons-vue";
import { http } from "@/api/http";

const loading = ref(false);
const statusTab = ref("all");
const counts = reactive({
  all: 0,
  draft: 0,
  to_submit: 0,
  to_receive: 0,
  done: 0,
  cancel: 0
});

const filters = reactive({
  orderNo: "",
  sku: "",
  cnName: "",
  warehouse: "",
  supplier: "",
  logisticsNo: "",
  remark: "",
  purchaser: "",
  createdRange: []
});

const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const tableData = ref([]);

async function fetchCounts() {
  try {
    const { data } = await http.get("/api/purchase/orders/counts/");
    Object.assign(counts, data || {});
  } catch (e) {
    Object.assign(counts, {
      all: 0,
      draft: 0,
      to_submit: 0,
      to_receive: 0,
      done: 0,
      cancel: 0
    });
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
    orderNo: filters.orderNo,
    sku: filters.sku,
    cnName: filters.cnName,
    warehouse: filters.warehouse,
    supplier: filters.supplier,
    logisticsNo: filters.logisticsNo,
    remark: filters.remark,
    purchaser: filters.purchaser,
    dateFrom,
    dateTo
  };
}

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await http.get("/api/purchase/orders/", { params: buildParams() });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载采购单失败（请检查后端服务/登录状态）");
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
  filters.orderNo = "";
  filters.sku = "";
  filters.cnName = "";
  filters.warehouse = "";
  filters.supplier = "";
  filters.logisticsNo = "";
  filters.remark = "";
  filters.purchaser = "";
  filters.createdRange = [];
  page.value = 1;
  refreshAll();
}

async function onCreate() {
  try {
    await http.post("/api/purchase/orders/action/", { action: "create", ids: [] });
    ElMessage.success("已提交：创建采购单");
  } catch (e) {
    ElMessage.error("操作失败（请检查后端服务/登录状态）");
  }
}

async function onCommand(cmd) {
  try {
    if (cmd === "batch_print") {
      await http.post("/api/purchase/orders/action/", { action: "batch_print", ids: [] });
      ElMessage.success("已提交：批量打印");
      return;
    }
    if (cmd === "import" || cmd === "export") {
      await http.post("/api/purchase/orders/action/", {
        action: "import_export",
        ids: [],
        payload: { type: cmd }
      });
      ElMessage.success(cmd === "import" ? "已提交：导入" : "已提交：导出");
      return;
    }
    ElMessage.info(`操作：${cmd}`);
  } catch (e) {
    ElMessage.error("操作失败（请检查后端服务/登录状态）");
  }
}

function onView() {
  ElMessage.info("展开（待接入详情抽屉）");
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
.purchase-orders {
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

/* tabs 胶囊按钮（与采购建议保持一致） */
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

.actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 10px 0 4px;
  flex-wrap: wrap;
}

.actions-left {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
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

.goods {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.goods-title {
  font-weight: 600;
  color: #111827;
  line-height: 18px;
}

.goods-sub {
  margin-top: 6px;
  font-size: 12px;
  color: #6b7280;
}

.goods-view {
  font-size: 12px;
  white-space: nowrap;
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

