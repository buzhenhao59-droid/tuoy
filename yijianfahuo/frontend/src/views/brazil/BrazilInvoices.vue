<template>
  <div class="page">
    <el-card shadow="never">
      <div class="head">
        <h2>海外发票</h2>
        <el-button type="primary" @click="openForm()">登记发票</el-button>
      </div>
      <el-form :inline="true" class="filters">
        <el-form-item label="店铺">
          <el-select v-model="q.store" clearable filterable placeholder="全部" style="width: 220px">
            <el-option v-for="s in storeOptions" :key="s.id" :label="`${s.name} (${s.site || '-'})`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="q.status" clearable placeholder="全部" style="width: 120px">
            <el-option label="草稿" value="draft" />
            <el-option label="已提交" value="submitted" />
            <el-option label="已付款" value="paid" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="rows" border stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="invoice_number" label="发票号" width="160" />
        <el-table-column prop="store_name" label="关联店铺" min-width="160" />
        <el-table-column prop="issue_date" label="开票日期" width="120" />
        <el-table-column label="金额" width="120">
          <template #default="{ row }">{{ row.amount }} {{ row.currency }}</template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="invStatusType(row.status)">{{ invStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="notes" label="备注" min-width="140" show-overflow-tooltip />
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

    <el-dialog v-model="visible" :title="form.id ? '编辑发票' : '登记发票'" width="520px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="关联店铺" required>
          <el-select v-model="form.store" filterable placeholder="选择店铺" style="width: 100%">
            <el-option v-for="s in storeOptions" :key="s.id" :label="`${s.name} (${s.site || '-'})`" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="发票号" required>
          <el-input v-model="form.invoice_number" />
        </el-form-item>
        <el-form-item label="开票日期" required>
          <el-date-picker v-model="form.issue_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="金额" required>
          <el-input-number v-model="form.amount" :min="0" :precision="2" :step="10" style="width: 100%" />
        </el-form-item>
        <el-form-item label="币种">
          <el-input v-model="form.currency" maxlength="8" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status" style="width: 100%">
            <el-option label="草稿" value="draft" />
            <el-option label="已提交" value="submitted" />
            <el-option label="已付款" value="paid" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.notes" type="textarea" rows="3" />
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
const storeOptions = ref([]);
const total = ref(0);
const page = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const q = reactive({ store: "", status: "" });
const visible = ref(false);
const form = ref(empty());

function empty() {
  return {
    id: null,
    store: null,
    invoice_number: "",
    issue_date: "",
    amount: 0,
    currency: "BRL",
    status: "draft",
    notes: "",
  };
}

function invStatusText(s) {
  return { draft: "草稿", submitted: "已提交", paid: "已付款" }[s] || s;
}
function invStatusType(s) {
  return { draft: "info", submitted: "warning", paid: "success" }[s] || "info";
}

async function loadStores() {
  const { data } = await http.get("/stores/", { params: { page_size: 500 } });
  storeOptions.value = data.results || data;
}

async function load() {
  loading.value = true;
  try {
    const { data } = await http.get("/brazil-invoices/", {
      params: {
        page: page.value,
        page_size: pageSize.value,
        store: q.store || undefined,
        status: q.status || undefined,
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
    form.value = {
      id: row.id,
      store: row.store,
      invoice_number: row.invoice_number,
      issue_date: row.issue_date,
      amount: Number(row.amount),
      currency: row.currency,
      status: row.status,
      notes: row.notes,
    };
  } else {
    form.value = empty();
  }
  visible.value = true;
}

async function save() {
  const f = form.value;
  if (!f.store || !f.invoice_number?.trim() || !f.issue_date) {
    ElMessage.warning("请填写店铺、发票号与日期");
    return;
  }
  const payload = {
    store: f.store,
    invoice_number: f.invoice_number.trim(),
    issue_date: f.issue_date,
    amount: f.amount,
    currency: f.currency || "BRL",
    status: f.status,
    notes: f.notes,
  };
  if (f.id) {
    await http.patch(`/brazil-invoices/${f.id}/`, payload);
  } else {
    await http.post("/brazil-invoices/", payload);
  }
  ElMessage.success("已保存");
  visible.value = false;
  await load();
}

async function remove(row) {
  await ElMessageBox.confirm(`删除发票「${row.invoice_number}」？`, "确认", { type: "warning" });
  await http.delete(`/brazil-invoices/${row.id}/`);
  ElMessage.success("已删除");
  await load();
}

onMounted(async () => {
  await loadStores();
  await load();
});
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
