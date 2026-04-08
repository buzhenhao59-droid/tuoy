<template>
  <div class="supply-buyers">
    <div class="header">
      <div class="title">采购方管理</div>
      <el-link class="help" type="primary" underline="never" @click="onHelp"
        >查看帮助</el-link
      >
    </div>

    <el-card class="card card-filters" shadow="never">
      <el-form :model="filters" label-width="80px" class="filters" inline>
        <el-form-item label="公司名称">
          <el-input v-model="filters.name" placeholder="请输入" clearable />
        </el-form-item>
        <el-form-item class="filter-actions">
          <el-button class="btn-primary" type="primary" @click="onSearch"
            >搜索</el-button
          >
          <el-button class="btn-ghost" @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <div class="actions">
      <div class="actions-left">
        <el-button class="btn-primary" type="primary" @click="onCreate"
          >添加采购方</el-button
        >
        <el-button class="btn-ghost" @click="onBatchDelete">批量删除</el-button>
      </div>
    </div>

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
        <el-table-column prop="name" label="公司名称" min-width="200" />
        <el-table-column prop="contact" label="联系人" min-width="140" />
        <el-table-column prop="phone" label="联系电话" min-width="160" />
        <el-table-column prop="address" label="地址" min-width="220" />
        <el-table-column prop="email" label="电子邮箱" min-width="200" />
        <el-table-column label="操作" fixed="right" width="120">
          <template #default>
            <el-button link type="primary" @click="onEdit">编辑</el-button>
            <el-button link type="danger" @click="onDelete">删除</el-button>
          </template>
        </el-table-column>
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
  name: ""
});

async function fetchList() {
  loading.value = true;
  try {
    const { data } = await http.get("/api/supply/buyers/", {
      params: { page: page.value, pageSize: pageSize.value, ...filters }
    });
    tableData.value = data?.items ?? [];
    total.value = data?.total ?? 0;
  } catch (e) {
    tableData.value = [];
    total.value = 0;
    ElMessage.error("加载采购方失败（请检查后端服务/登录状态）");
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
  filters.name = "";
  page.value = 1;
  fetchList();
}

async function postAction(action) {
  try {
    await http.post("/api/supply/buyers/action/", { action, ids: [], payload: {} });
    return true;
  } catch (e) {
    ElMessage.error("操作失败（请检查后端服务/登录状态）");
    return false;
  }
}

async function onCreate() {
  const ok = await postAction("create");
  if (ok) ElMessage.success("已提交：添加采购方");
}
async function onBatchDelete() {
  const ok = await postAction("batch_delete");
  if (ok) ElMessage.success("已提交：批量删除");
}

function onEdit() {
  ElMessage.info("编辑（待接入）");
}
function onDelete() {
  ElMessage.info("删除（待接入）");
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
.supply-buyers {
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

.filter-actions {
  margin-left: auto;
  display: flex;
  gap: 10px;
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
  gap: 10px;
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

