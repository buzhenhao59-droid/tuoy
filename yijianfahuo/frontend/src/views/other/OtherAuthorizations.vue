<template>
  <div class="page">
    <el-card shadow="never">
      <div class="head">
        <h2>其他授权</h2>
        <el-button type="primary" @click="openForm()">新增授权项</el-button>
      </div>
      <el-form :inline="true" class="filters">
        <el-form-item label="类型">
          <el-input v-model="q.auth_type" clearable placeholder="物流 / 广告…" style="width: 140px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="q.status" clearable placeholder="全部" style="width: 120px">
            <el-option label="待完成" value="pending" />
            <el-option label="正常" value="ok" />
            <el-option label="异常" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="搜索">
          <el-input v-model="q.search" clearable placeholder="名称 / 凭证摘要" style="width: 200px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rows" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="title" label="名称" min-width="160" />
        <el-table-column prop="auth_type" label="授权类型" width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="otherStatusType(row.status)">{{ otherStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="credential_hint" label="凭证摘要" min-width="160" show-overflow-tooltip />
        <el-table-column label="更新时间" width="170">
          <template #default="{ row }">{{ row.updated_at?.replace("T", " ").slice(0, 19) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openForm(row)">编辑</el-button>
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

    <el-dialog v-model="visible" :title="form.id ? '编辑其他授权' : '新增其他授权'" width="560px">
      <el-form :model="form" label-width="110px">
        <el-form-item label="名称" required>
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="授权类型" required>
          <el-input v-model="form.auth_type" placeholder="如 物流、广告、支付" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="待完成" value="pending" />
            <el-option label="正常" value="ok" />
            <el-option label="异常" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="凭证摘要">
          <el-input v-model="form.credential_hint" placeholder="脱敏展示，如 ***尾号 9021" />
        </el-form-item>
        <el-form-item label="扩展 JSON">
          <el-input v-model="extraJson" type="textarea" rows="4" placeholder='可选，如 {"vendor":"xxx"}' />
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
import { computed, onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import http from "@/api/http.js";

const rows = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const q = reactive({ auth_type: "", status: "", search: "" });
const visible = ref(false);
const form = ref(empty());
const extraJson = ref("{}");

function empty() {
  return {
    id: null,
    title: "",
    auth_type: "",
    status: "pending",
    credential_hint: "",
    extra: {},
  };
}

function otherStatusText(s) {
  return { pending: "待完成", ok: "正常", error: "异常" }[s] || s;
}
function otherStatusType(s) {
  return { pending: "info", ok: "success", error: "danger" }[s] || "info";
}

async function load() {
  loading.value = true;
  try {
    const { data } = await http.get("/other-authorizations/", {
      params: {
        page: page.value,
        page_size: pageSize.value,
        auth_type: q.auth_type || undefined,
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
  if (row) {
    form.value = { ...row, extra: row.extra || {} };
    extraJson.value = JSON.stringify(row.extra || {}, null, 2);
  } else {
    form.value = empty();
    extraJson.value = "{}";
  }
  visible.value = true;
}

const parsedExtra = computed(() => {
  try {
    const o = JSON.parse(extraJson.value || "{}");
    return typeof o === "object" && o ? o : {};
  } catch {
    return null;
  }
});

async function save() {
  const f = form.value;
  if (!f.title?.trim() || !f.auth_type?.trim()) {
    ElMessage.warning("请填写名称与授权类型");
    return;
  }
  const ex = parsedExtra.value;
  if (ex === null) {
    ElMessage.warning("扩展 JSON 格式不正确");
    return;
  }
  const payload = {
    title: f.title.trim(),
    auth_type: f.auth_type.trim(),
    status: f.status,
    credential_hint: f.credential_hint,
    extra: ex,
  };
  if (f.id) {
    await http.patch(`/other-authorizations/${f.id}/`, payload);
  } else {
    await http.post("/other-authorizations/", payload);
  }
  ElMessage.success("已保存");
  visible.value = false;
  await load();
}

async function remove(row) {
  await ElMessageBox.confirm(`删除「${row.title}」？`, "确认", { type: "warning" });
  await http.delete(`/other-authorizations/${row.id}/`);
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
