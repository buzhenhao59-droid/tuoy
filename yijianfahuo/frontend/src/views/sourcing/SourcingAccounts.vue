<template>
  <div class="page">
    <el-card shadow="never">
      <div class="head">
        <h2>货源账号</h2>
        <el-button type="primary" @click="openForm()">添加货源账号</el-button>
      </div>
      <el-form :inline="true" class="filters">
        <el-form-item label="平台">
          <el-input v-model="q.platform_code" clearable placeholder="平台代码" style="width: 140px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="q.status" clearable placeholder="全部" style="width: 120px">
            <el-option label="待授权" value="pending" />
            <el-option label="已授权" value="authorized" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input v-model="q.search" clearable placeholder="名称 / 登录账号" style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rows" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="账号名称" min-width="160" />
        <el-table-column prop="platform_code" label="平台" width="120" />
        <el-table-column prop="login_account" label="登录账号" width="160" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="sourcingStatusType(row.status)">{{ sourcingStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="授权时间" width="170">
          <template #default="{ row }">{{ row.authorized_at?.replace("T", " ").slice(0, 19) || "—" }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="140" show-overflow-tooltip />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openForm(row)">编辑</el-button>
            <el-button v-if="row.status !== 'authorized'" link type="success" size="small" @click="authorize(row)">
              标记已授权
            </el-button>
            <el-button link type="danger" size="small" @click="remove(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <el-pagination
          background
          layout="total, prev, pager, next, sizes"
          :total="total"
          v-model:page-size="pageSize"
          v-model:current-page="page"
          :page-sizes="[10, 20, 50]"
          @current-change="load"
          @size-change="load"
        />
      </div>
    </el-card>

    <el-dialog v-model="visible" :title="form.id ? '编辑货源账号' : '添加货源账号'" width="520px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="名称" required>
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="平台代码" required>
          <el-input v-model="form.platform_code" placeholder="如 1688、pinduoduo" />
        </el-form-item>
        <el-form-item label="登录账号">
          <el-input v-model="form.login_account" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="待授权" value="pending" />
            <el-option label="已授权" value="authorized" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="save">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import http from "@/api/http.js";

const rows = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const q = reactive({ platform_code: "", status: "", search: "" });
const visible = ref(false);
const form = ref(empty());

function empty() {
  return {
    id: null,
    name: "",
    platform_code: "",
    login_account: "",
    status: "pending",
    remark: "",
  };
}

function sourcingStatusText(s) {
  return { pending: "待授权", authorized: "已授权", expired: "已过期" }[s] || s;
}
function sourcingStatusType(s) {
  return { pending: "info", authorized: "success", expired: "warning" }[s] || "info";
}

async function load() {
  loading.value = true;
  try {
    const { data } = await http.get("/sourcing-accounts/", {
      params: {
        page: page.value,
        page_size: pageSize.value,
        platform_code: q.platform_code || undefined,
        status: q.status || undefined,
        search: q.search || undefined,
      },
    });
    rows.value = data.results || data;
    total.value = data.count ?? rows.value.length;
  } finally {
    loading.value = false;
  }
}

function openForm(row) {
  form.value = row
    ? { ...row }
    : empty();
  visible.value = true;
}

async function save() {
  const f = form.value;
  if (!f.name?.trim() || !f.platform_code?.trim()) {
    ElMessage.warning("请填写名称与平台代码");
    return;
  }
  const payload = {
    name: f.name.trim(),
    platform_code: f.platform_code.trim(),
    login_account: f.login_account,
    status: f.status,
    remark: f.remark,
  };
  if (f.id) {
    await http.patch(`/sourcing-accounts/${f.id}/`, payload);
  } else {
    await http.post("/sourcing-accounts/", payload);
  }
  ElMessage.success("已保存");
  visible.value = false;
  await load();
}

async function authorize(row) {
  await http.patch(`/sourcing-accounts/${row.id}/`, {
    status: "authorized",
    authorized_at: new Date().toISOString(),
  });
  ElMessage.success("已标记为已授权");
  await load();
}

async function remove(row) {
  await ElMessageBox.confirm(`删除「${row.name}」？`, "确认", { type: "warning" });
  await http.delete(`/sourcing-accounts/${row.id}/`);
  ElMessage.success("已删除");
  await load();
}

onMounted(load);
</script>

<style scoped>
.page {
  width: 100%;
  max-width: none;
  margin: 0;
}
.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}
.head h2 {
  margin: 0;
  font-size: 18px;
}
.filters {
  margin-bottom: 12px;
}
.pager {
  margin-top: 12px;
  display: flex;
  justify-content: flex-end;
}
</style>
