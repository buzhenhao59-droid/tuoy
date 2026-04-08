<template>
  <div class="receipt-stockin">
    <div class="header">
      <div class="title">签收入库</div>
      <el-link class="help" type="primary" underline="never" @click="onHelp"
        >查看帮助</el-link
      >
    </div>

    <el-card class="card card-search" shadow="never">
      <div class="search-row">
        <div class="label">查询单号：</div>
        <el-input
          v-model="query"
          class="query-input"
          placeholder="扫描输入运单号、采购单号"
          clearable
          @keyup.enter="onSearch"
        />
        <el-button class="btn-primary" type="primary" :loading="loading" @click="onSearch"
          >查询</el-button
        >
      </div>
    </el-card>

    <div class="empty-area">
      <div class="empty-text">请扫描或输入运单号/采购单号</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { http } from "@/api/http";

const query = ref("");
const loading = ref(false);

function onHelp() {
  ElMessage.info("帮助文档入口（待接入）");
}

async function onSearch() {
  loading.value = true;
  try {
    await http.get("/api/receipt/stock-in/query/", { params: { q: query.value } });
    if (!query.value) {
      ElMessage.info("请输入运单号或采购单号");
    } else {
      ElMessage.success("已查询（待接入入库明细）");
    }
  } catch (e) {
    ElMessage.error("查询失败（请检查后端服务/登录状态）");
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
.receipt-stockin {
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

.card-search :deep(.el-card__body) {
  padding: 14px 14px;
}

.search-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.label {
  color: #374151;
  font-size: 13px;
  white-space: nowrap;
}

.query-input {
  max-width: 420px;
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

.empty-area {
  height: 520px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #6b7280;
}

.empty-text {
  font-size: 14px;
}
</style>

