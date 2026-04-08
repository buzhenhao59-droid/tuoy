<template>
  <div class="receipt-records">
    <div class="header">
      <div class="title">签收记录</div>
      <el-link class="help" type="primary" underline="never" @click="onHelp"
        >查看帮助</el-link
      >
    </div>

    <!-- 查询区（两行筛选 + 查询/重置） -->
    <el-card class="card card-filters" shadow="never">
      <el-form :model="filters" label-width="86px" class="filters" inline>
        <el-row :gutter="10">
          <el-col :span="6">
            <el-form-item label="采购单号">
              <el-input
                v-model="filters.purchaseOrderNo"
                placeholder="请输入"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="运单号">
              <el-input v-model="filters.receiptNo" placeholder="请输入" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="供货商">
              <el-select v-model="filters.supplier" placeholder="请选择" clearable>
                <el-option label="全部" value="" />
                <el-option label="供货商A" value="sa" />
                <el-option label="供货商B" value="sb" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="签收仓库">
              <el-select v-model="filters.warehouse" placeholder="请选择" clearable>
                <el-option label="全部" value="" />
                <el-option label="上海仓" value="sh" />
                <el-option label="广州仓" value="gz" />
                <el-option label="义乌仓" value="yw" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="10" style="margin-top: 4px">
          <el-col :span="6">
            <el-form-item label="商品SKU">
              <el-input v-model="filters.sku" placeholder="请输入SKU" clearable />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="中文名称">
              <el-input
                v-model="filters.cnName"
                placeholder="请输入中文名称"
                clearable
              />
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="签收状态">
              <el-select v-model="filters.status" placeholder="请选择" clearable>
                <el-option label="全部" value="" />
                <el-option label="已签收" value="received" />
                <el-option label="未签收" value="unreceived" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="签收日期">
              <el-date-picker
                v-model="filters.dateRange"
                type="daterange"
                range-separator="~"
                start-placeholder="开始"
                end-placeholder="结束"
                value-format="YYYY-MM-DD"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item class="filter-actions">
          <el-button class="btn-primary" type="primary" @click="onSearch">搜索</el-button>
          <el-button class="btn-ghost" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 列表区 -->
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
        <el-table-column prop="receiptNo" label="运单号" min-width="180" />
        <el-table-column prop="purchaseOrderNo" label="采购单号" min-width="180" />
        <el-table-column prop="supplier" label="供货商" min-width="180" />
        <el-table-column prop="sku" label="商品SKU" min-width="140" />
        <el-table-column prop="cnName" label="中文名称" min-width="180" />
        <el-table-column prop="warehouse" label="签收仓库" min-width="120" />
        <el-table-column prop="receiveQty" label="签收数量" min-width="120" />
        <el-table-column prop="receivedAt" label="签收时间" min-width="160" />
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
const tableData = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(20);

const filters = reactive({
  purchaseOrderNo: "",
  receiptNo: "",
  supplier: "",
  warehouse: "",
  sku: "",
  cnName: "",
  status: "",
  dateRange: []
});

async function fetchList() {
  loading.value = true;
  try {
    const [dateFrom, dateTo] = Array.isArray(filters.dateRange)
      ? filters.dateRange
      : [];
    const { data } = await http.get("/api/receipt/records/", {
      params: {
        page: page.value,
        pageSize: pageSize.value,
        purchaseOrderNo: filters.purchaseOrderNo,
        receiptNo: filters.receiptNo,
        supplier: filters.supplier,
        warehouse: filters.warehouse,
        sku: filters.sku,
        cnName: filters.cnName,
        status: filters.status,
        dateFrom,
        dateTo
      }
    });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载签收记录失败（请检查后端服务/登录状态）");
  } finally {
    loading.value = false;
  }
}

function onHelp() {
  ElMessage.info("帮助文档入口（待接入）");
}

function onSearch() {
  page.value = 1;
  fetchList();
}

function onReset() {
  filters.purchaseOrderNo = "";
  filters.receiptNo = "";
  filters.supplier = "";
  filters.warehouse = "";
  filters.sku = "";
  filters.cnName = "";
  filters.status = "";
  filters.dateRange = [];
  page.value = 1;
  fetchList();
}

function onInvertSelect() {
  ElMessage.info("反选（待接入）");
}

watch(
  () => [page.value, pageSize.value],
  async () => {
    await fetchList();
  }
);

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.receipt-records {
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

