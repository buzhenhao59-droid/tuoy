<template>
  <div class="page-stack task-list-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">任务列表</div>
          <div class="panel-subtitle">查看并执行铺货/发货任务</div>
        </div>
        <el-button @click="refresh">刷新</el-button>
      </div>

      <el-tabs v-model="activeStatus" class="status-tabs" @tab-change="refresh">
        <el-tab-pane label="全部" name="all" />
        <el-tab-pane label="待执行" name="pending" />
        <el-tab-pane label="执行中" name="running" />
        <el-tab-pane label="成功" name="success" />
        <el-tab-pane label="失败" name="failed" />
      </el-tabs>

      <div class="toolbar-row">
        <div class="left">
          <el-select v-model="activeType" style="width: 160px" @change="refresh">
            <el-option label="全部类型" value="all" />
            <el-option label="一键铺货" value="publish" />
            <el-option label="一键发货" value="ship" />
          </el-select>
          <el-input
            v-model="keyword"
            clearable
            placeholder="搜索标题"
            style="width: 320px"
            @keyup.enter="refresh"
          />
        </div>
        <div class="right">
          <el-button type="primary" :disabled="!selectedIds.length" @click="batchRun">批量执行</el-button>
        </div>
      </div>
    </section>

    <section class="panel-section table-card">
      <el-table
        :data="items"
        v-loading="loading"
        style="width: 100%"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="46" />
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="task_type_label" label="类型" width="120" />
        <el-table-column prop="title" label="标题" min-width="220" />
        <el-table-column prop="status_label" label="状态" width="120" />
        <el-table-column prop="created_at" label="创建时间" width="180" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" type="primary" @click="runTask(row)">执行</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="refresh"
          @current-change="refresh"
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import http from "@/api/http";

const loading = ref(false);
const items = ref([]);
const activeType = ref("all");
const activeStatus = ref("all");
const keyword = ref("");
const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const selectedIds = ref([]);

async function refresh() {
  loading.value = true;
  try {
    const params = {
      page: page.value,
      page_size: pageSize.value,
    };
    if (activeType.value !== "all") params.task_type = activeType.value;
    if (activeStatus.value !== "all") params.status = activeStatus.value;
    if (keyword.value) params.search = keyword.value;

    const { data } = await http.get("/fulfillment/tasks/", { params });
    const rows = data?.results ?? data ?? [];
    items.value = Array.isArray(rows) ? rows : [];
    total.value = Number(data?.count ?? items.value.length ?? 0);
  } catch (e) {
    items.value = [];
    ElMessage.error(e?.message || "加载失败");
    total.value = 0;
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

function onSelectionChange(rows) {
  selectedIds.value = (rows || []).map((r) => r.id);
}

async function batchRun() {
  const ids = [...selectedIds.value];
  for (const id of ids) {
    try {
      await http.post(`/fulfillment/tasks/${id}/run/`);
    } catch {}
  }
  ElMessage.success("已提交执行");
  refresh();
}

onMounted(() => {
  refresh();
});
</script>

<style scoped>
.task-list-page {
  min-height: 0;
}

.table-card {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}
</style>
