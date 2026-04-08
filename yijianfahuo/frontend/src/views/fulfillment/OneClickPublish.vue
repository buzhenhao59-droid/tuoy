<template>
  <div class="page-stack">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">一键铺货</div>
          <div class="panel-subtitle">创建铺货任务并在任务列表中执行</div>
        </div>
        <el-button type="primary" @click="createTask">创建任务</el-button>
      </div>

      <el-form :model="form" label-width="90px">
        <el-form-item label="任务标题">
          <el-input v-model="form.title" placeholder="例如：铺货批次 2026-04-05" />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="form.note" type="textarea" :rows="3" placeholder="选择货源/定价策略/刊登模板等" />
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section table-card">
      <div class="panel-header panel-header--dense">
        <div class="panel-title">最近任务</div>
        <el-button @click="refresh">刷新</el-button>
      </div>
      <el-table :data="items" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="title" label="标题" min-width="240" />
        <el-table-column prop="status_label" label="状态" width="120" />
        <el-table-column prop="created_at" label="创建时间" width="180" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="runTask(row)">执行</el-button>
          </template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import http from "@/api/http";

const form = reactive({
  title: "一键铺货任务",
  note: "",
});

const loading = ref(false);
const items = ref([]);

async function createTask() {
  try {
    await http.post("/fulfillment/tasks/create_publish/", {
      title: form.title,
      payload: { note: form.note },
    });
    ElMessage.success("已创建铺货任务");
    refresh();
  } catch (e) {
    ElMessage.error(e?.message || "创建失败");
  }
}

async function refresh() {
  loading.value = true;
  try {
    const { data } = await http.get("/fulfillment/tasks/", { params: { task_type: "publish" } });
    const rows = data?.results ?? data ?? [];
    items.value = Array.isArray(rows) ? rows : [];
  } catch (e) {
    items.value = [];
  } finally {
    loading.value = false;
  }
}

async function runTask(row) {
  try {
    await http.post(`/fulfillment/tasks/${row.id}/run/`);
    ElMessage.success("已执行");
    refresh();
  } catch (e) {
    ElMessage.error(e?.message || "执行失败");
  }
}

onMounted(() => {
  refresh();
});
</script>

<style scoped>
.table-card {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
</style>
