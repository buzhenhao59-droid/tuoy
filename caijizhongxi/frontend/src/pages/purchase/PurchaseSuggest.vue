<template>
  <div class="purchase-suggest">
    <!-- 全局头部 -->
    <div class="header">
      <div class="title">采购建议</div>
      <el-link class="help" type="primary" underline="never" @click="onHelp"
        >查看帮助</el-link
      >
    </div>

    <!-- 标签切换栏 -->
    <el-tabs v-model="sourceTab" class="source-tabs" stretch>
      <el-tab-pane label="缺货建议" name="oos" />
      <el-tab-pane label="备货建议" name="stock" />
      <el-tab-pane label="1688 采购建议" name="a1688" />
    </el-tabs>

    <!-- 提示栏 -->
    <el-alert
      v-if="showTip"
      class="tip"
      type="warning"
      :closable="true"
      :show-icon="false"
      @close="showTip = false"
    >
      <template #default>
        <span class="tip-text"
          >筛选店铺仅影响订单需求量，不影响建议数量</span
        >
      </template>
    </el-alert>

    <!-- 1688 独有：授权提示（差异最大） -->
    <div v-if="is1688" class="a1688-auth">
      <div class="a1688-auth-text">1688 店铺授权后，可同步最新价格/库存并生成1688采购单</div>
      <el-button class="btn-primary" type="primary" @click="onAuthorize1688"
        >去授权</el-button
      >
    </div>

    <!-- 筛选区 -->
    <el-card class="card card-filters" shadow="never">
      <el-form :model="filters" label-width="70px" class="filters" inline>
        <el-form-item label="平台">
          <el-select v-model="filters.platform" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="平台A" value="a" />
            <el-option label="平台B" value="b" />
          </el-select>
        </el-form-item>

        <!-- 1688 独有：店铺显示“未授权店铺 + 去授权” -->
        <el-form-item label="店铺">
          <div v-if="is1688" class="shop-unauth">
            <el-tag type="info" effect="plain">未授权店铺</el-tag>
            <el-button class="btn-ghost" size="small" @click="onAuthorize1688"
              >去授权</el-button
            >
          </div>
          <el-select
            v-else
            v-model="filters.shop"
            placeholder="请选择"
            clearable
          >
            <el-option label="全部" value="" />
            <el-option label="店铺1" value="shop1" />
            <el-option label="店铺2" value="shop2" />
          </el-select>
        </el-form-item>

        <el-form-item label="收货仓库">
          <el-select v-model="filters.warehouse" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="上海仓" value="sh" />
            <el-option label="广州仓" value="gz" />
          </el-select>
        </el-form-item>

        <el-form-item label="供货商">
          <el-select v-model="filters.supplier" placeholder="请选择" clearable>
            <el-option label="全部" value="" />
            <el-option label="供货商A" value="sa" />
            <el-option label="供货商B" value="sb" />
          </el-select>
        </el-form-item>

        <el-form-item label="商品SKU">
          <el-input
            v-model="filters.sku"
            placeholder="请输入SKU"
            clearable
          />
        </el-form-item>

        <el-form-item label="中文名称">
          <el-input
            v-model="filters.cnName"
            placeholder="请输入中文名称"
            clearable
          />
        </el-form-item>

        <el-form-item label="可用库存" class="field-compact">
          <el-input
            v-model="filters.availableStock"
            placeholder="例如：>=10"
            clearable
          />
        </el-form-item>

        <el-form-item label="建议数量" class="field-compact">
          <el-input
            v-model="filters.suggestQty"
            placeholder="例如：>0"
            clearable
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

    <!-- 功能按钮区 -->
    <div class="actions">
      <div class="actions-left">
        <el-button class="btn-primary" type="primary" @click="onCreateOrder"
          >生成采购单</el-button
        >
        <el-button class="btn-ghost" @click="onEditQty">修改采购数量</el-button>

        <el-dropdown @command="onMoreCommand">
          <el-button class="btn-ghost">
            更多操作
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="batch">批量操作</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-dropdown @command="onMoreCommand">
          <el-button class="btn-ghost">
            设置安全库存
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="safety" @click="onSafetyStock"
                >设置安全库存</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>

      <div class="actions-right">
        <el-button class="btn-mini" @click="onGroupSupplier">按供货商</el-button>
        <el-button class="btn-mini" @click="onGroupSku">按SKU</el-button>
        <el-button class="btn-mini" @click="onSuggestSettings">建议设置</el-button>

        <el-dropdown @command="onMoreCommand">
          <el-button class="btn-mini btn-mini-drop">
            导出
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="export" @click="onExport"
                >导出</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>

        <el-dropdown @command="onMoreCommand">
          <el-button class="btn-mini btn-mini-drop">
            更新商品
            <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="update" @click="onUpdateGoods"
                >更新商品</el-dropdown-item
              >
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </div>

    <!-- 数据分类栏 -->
    <el-tabs v-model="statusTab" class="status-tabs" stretch>
      <el-tab-pane :label="`正常采购 (${normalCount})`" name="normal" />
      <el-tab-pane :label="`暂不采购 (${skipCount})`" name="skip" />
    </el-tabs>

    <!-- 数据列表区 -->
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
        <el-table-column prop="name" label="商品信息" min-width="260" />
        <el-table-column prop="supplier" label="供货商" min-width="160" />
        <el-table-column prop="purchasePrice" label="采购价" min-width="100" />
        <el-table-column prop="warehouse" label="仓库" min-width="120" />
        <el-table-column prop="availableStock" label="可用库存" min-width="100" />
        <el-table-column prop="inTransit" label="在途" min-width="80" />
        <el-table-column prop="orderDemand" label="订单需求量" min-width="110" />
        <el-table-column prop="sales7d" label="近7天销量" min-width="110" />
        <el-table-column prop="sales30d" label="近30天销量" min-width="110" />
        <el-table-column prop="suggestQty" label="建议数量" min-width="110" />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default>
            <el-button link type="primary" @click="onEditRow">编辑</el-button>
            <el-button link type="danger" @click="onDeleteRow">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页区 -->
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
import { computed, reactive, ref, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import { http } from "@/api/http";

const sourceTab = ref("oos");
const statusTab = ref("normal");
const showTip = ref(true);
const loading = ref(false);

const is1688 = computed(() => sourceTab.value === "a1688");

const filters = reactive({
  platform: "",
  shop: "",
  warehouse: "",
  supplier: "",
  sku: "",
  cnName: "",
  availableStock: "",
  suggestQty: ""
});

const page = ref(1);
const pageSize = ref(20);
const total = ref(0);

const tableData = ref([]);

const normalCount = ref(0);
const skipCount = ref(0);

async function fetchCounts() {
  try {
    const { data } = await http.get("/api/purchase/suggestions/counts/", {
      params: {
        source: sourceTab.value,
        ...filters
      }
    });
    normalCount.value = data?.normal ?? 0;
    skipCount.value = data?.skip ?? 0;
  } catch (e) {
    normalCount.value = 0;
    skipCount.value = 0;
  }
}

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await http.get("/api/purchase/suggestions/", {
      params: {
        source: sourceTab.value,
        status: statusTab.value,
        page: page.value,
        pageSize: pageSize.value,
        ...filters
      }
    });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载采购建议失败（请检查后端服务/登录状态）");
  } finally {
    loading.value = false;
  }
}

async function refreshAll() {
  await Promise.all([fetchCounts(), fetchList()]);
}

async function postAction(action, payload = {}) {
  try {
    await http.post("/api/purchase/suggestions/action/", {
      action,
      source: sourceTab.value,
      ids: [],
      payload
    });
    return true;
  } catch (e) {
    ElMessage.error("操作失败（请检查后端服务/登录状态）");
    return false;
  }
}

function onHelp() {
  ElMessage.info("帮助文档入口（待接入）");
}

function onSearch() {
  page.value = 1;
  refreshAll();
}

function onReset() {
  filters.platform = "";
  filters.shop = "";
  filters.warehouse = "";
  filters.supplier = "";
  filters.sku = "";
  filters.cnName = "";
  filters.availableStock = "";
  filters.suggestQty = "";
  page.value = 1;
  refreshAll();
}

async function onCreateOrder() {
  const ok = await postAction("create_order");
  if (ok) ElMessage.success("已提交：生成采购单");
}

async function onEditQty() {
  const ok = await postAction("edit_qty");
  if (ok) ElMessage.success("已提交：修改采购数量");
}

function onMoreCommand(cmd) {
  ElMessage.info(`更多操作：${cmd}`);
}

async function onSafetyStock() {
  const ok = await postAction("safety_stock");
  if (ok) ElMessage.success("已提交：设置安全库存");
}

async function onGroupSupplier() {
  const ok = await postAction("group_supplier");
  if (ok) ElMessage.success("已提交：按供货商");
}

async function onGroupSku() {
  const ok = await postAction("group_sku");
  if (ok) ElMessage.success("已提交：按SKU");
}

async function onSuggestSettings() {
  const ok = await postAction("suggest_settings");
  if (ok) ElMessage.success("已提交：建议设置");
}

async function onExport() {
  const ok = await postAction("export");
  if (ok) {
    ElMessage.success(
      sourceTab.value === "a1688" ? "已提交：导出1688采购清单" : "已提交：导出"
    );
  }
}

async function onUpdateGoods() {
  const ok = await postAction("update_goods");
  if (ok) {
    ElMessage.success(
      sourceTab.value === "a1688"
        ? "已提交：同步1688最新价格/库存"
        : "已提交：更新商品"
    );
  }
}

async function onAuthorize1688() {
  const ok = await postAction("authorize_1688");
  if (ok) ElMessage.success("已提交：去授权1688店铺");
}

function onEditRow() {
  ElMessage.info("编辑（待接入）");
}

function onDeleteRow() {
  ElMessage.info("删除（待接入）");
}

function onSelectAll() {
  ElMessage.info("全选（待接入）");
}

function onInvertSelect() {
  ElMessage.info("反选（待接入）");
}

watch(
  () => sourceTab.value,
  async () => {
    page.value = 1;
    statusTab.value = "normal";
    await refreshAll();
  }
);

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
.purchase-suggest {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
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

.source-tabs :deep(.el-tabs__header) {
  margin: 0 0 10px;
  border-bottom: 0;
}

.status-tabs :deep(.el-tabs__header) {
  margin: 10px 0 10px;
  border-bottom: 0;
}

/* tabs 做成胶囊按钮（贴近截图） */
.source-tabs :deep(.el-tabs__nav-wrap::after),
.status-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.source-tabs :deep(.el-tabs__nav),
.status-tabs :deep(.el-tabs__nav) {
  border: 0;
}

.source-tabs :deep(.el-tabs__item),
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

.source-tabs :deep(.el-tabs__item.is-active),
.status-tabs :deep(.el-tabs__item.is-active) {
  border-color: #1890ff !important;
  background: #1890ff;
  color: #ffffff;
  font-weight: 600;
}

.source-tabs :deep(.el-tabs__active-bar),
.status-tabs :deep(.el-tabs__active-bar) {
  display: none;
}

.tip {
  margin: 8px 0 12px;
  border: 1px solid #ffe7cc;
  background: #fff4e5; /* 浅橙底色 */
}

.tip-text {
  color: #8b8f97; /* 浅灰文字 */
  font-size: 13px;
}

.card {
  border: 1px solid #f3f4f6;
  border-radius: 4px;
}

.card-table {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.card-filters :deep(.el-card__body) {
  padding: 12px 12px 4px;
}

.card-table :deep(.el-card__body) {
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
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
.filters :deep(.el-input__wrapper) {
  width: 200px;
}

.filters :deep(.el-input__wrapper),
.filters :deep(.el-select__wrapper) {
  border-radius: 4px;
}

.field-compact :deep(.el-input),
.field-compact :deep(.el-input__wrapper) {
  width: 160px;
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

.actions-left,
.actions-right {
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

.btn-mini {
  background: #ffffff;
  border-color: #1890ff;
  color: #1890ff;
  border-radius: 4px;
}

.btn-mini:hover {
  background: rgba(24, 144, 255, 0.06);
  border-color: #40a9ff;
  color: #40a9ff;
}

.btn-mini-drop :deep(.el-icon) {
  color: currentColor;
}

.pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding: 0 12px;
  margin-top: auto;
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

:deep(.table-header) {
  background: #f3f4f6; /* 表头浅灰底色 */
  color: #6b7280;
  font-weight: 600;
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

.card-table :deep(.el-table) {
  border-top: 1px solid #f3f4f6;
  flex: 1;
  min-height: 0;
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

.a1688-auth {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 4px;
  background: #ffffff;
  margin: 0 0 10px;
}

.a1688-auth-text {
  font-size: 13px;
  color: #6b7280;
}

.shop-unauth {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>

