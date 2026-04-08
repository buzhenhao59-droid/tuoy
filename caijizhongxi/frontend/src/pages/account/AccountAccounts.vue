<template>
  <div class="account-accounts">
    <div class="header">
      <div class="title">账号管理</div>
      <div class="actions">
        <el-button class="btn-primary" type="primary" @click="onAdd"
          >新增账号</el-button
        >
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

        <el-table-column prop="accountType" label="账号类型" min-width="180" />
        <el-table-column prop="invoicer" label="开票人" min-width="160" />
        <el-table-column prop="invoiceType" label="开票卡类型" min-width="180" />
        <el-table-column prop="cardType" label="全部" min-width="140" />
        <el-table-column prop="statsStatus" label="统计状态" min-width="160" />

        <el-table-column label="操作" fixed="right" width="120">
          <template #default>
            <el-button link type="primary" @click="onEdit">编辑</el-button>
            <el-button link type="danger" @click="onDelete">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { http } from "@/api/http";

const loading = ref(false);
const tableData = ref([]);

async function fetchList() {
  loading.value = true;
  try {
    // 当前后端接口暂未实现，先复用 demo 结构展示页面。
    const resp = await http.get("/api/demo/account_accounts/");
    tableData.value =
      resp?.data?.items ?? resp?.data?.list ?? resp?.data ?? [];
  } catch (e) {
    tableData.value = [];
    ElMessage.error("加载账号管理失败（请检查后端服务/登录状态）");
  } finally {
    loading.value = false;
  }
}

function onAdd() {
  ElMessage.info("新增账号（待接入）");
}

function onEdit() {
  ElMessage.info("编辑（待接入）");
}

function onDelete() {
  ElMessage.info("删除（待接入）");
}

onMounted(() => {
  fetchList();
});
</script>

<style scoped>
.account-accounts {
  background: #ffffff;
}

.header {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 8px;
}

.title {
  font-size: 18px;
  font-weight: 700;
  color: #111827;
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

.card {
  border: 1px solid #f3f4f6;
  border-radius: 4px;
}

.card-table :deep(.el-card__body) {
  padding: 0 0 12px;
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
</style>

