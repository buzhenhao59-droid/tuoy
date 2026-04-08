<template>
  <div class="page">
    <el-card shadow="never" class="card-block">
      <el-tabs v-model="platformTab" @tab-change="onPlatformTabChange">
        <el-tab-pane label="全部平台" :name="'all'">
          <template #label>
            <span>全部平台 ({{ platformTotal }})</span>
          </template>
        </el-tab-pane>
        <el-tab-pane :name="'authorized'">
          <template #label>
            <span>已授权 ({{ authorizedPlatformCount }})</span>
          </template>
        </el-tab-pane>
        <el-tab-pane :name="'none'">
          <template #label>
            <span>未授权 ({{ notAuthorizedPlatformCount }})</span>
          </template>
        </el-tab-pane>
      </el-tabs>
      <div class="platform-grid">
        <PlatformTile
          v-for="p in filteredPlatforms"
          :key="p.id"
          :platform="p"
          @pick="onPickPlatform"
        />
      </div>
      <p class="hint">
        说明：同一平台可授权多个店铺；店铺需与货源账号正确关联后方可同步订单与库存。
      </p>
    </el-card>

    <div class="toolbar">
      <el-button type="success" @click="openAddStore()">添加授权店铺</el-button>
      <el-button type="primary" plain @click="groupManagerVisible = true">
        创建/管理分组
      </el-button>
      <el-button type="primary" plain @click="openBatchGroup" :disabled="!selectedIds.length">
        批量设置分组
      </el-button>
      <el-button type="primary" plain @click="openSortDialog">店铺排序</el-button>
      <el-dropdown trigger="click" @command="onMoreCommand">
        <el-button type="primary" plain>
          更多操作
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="export">导出当前列表(CSV)</el-dropdown-item>
            <el-dropdown-item command="reauth" :disabled="!selectedIds.length">
              标记需重新授权
            </el-dropdown-item>
            <el-dropdown-item command="delete" divided :disabled="!selectedIds.length">
              批量删除店铺
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      <el-link type="primary" class="help" @click="helpVisible = true">查看授权帮助</el-link>
    </div>

    <el-card shadow="never" class="card-block filters">
      <el-form :inline="true" :model="filters" @submit.prevent>
        <el-form-item label="店铺类型">
          <el-select v-model="filters.store_type" clearable placeholder="全部" style="width: 130px">
            <el-option label="普通店铺" value="regular" />
            <el-option label="全球店" value="global" />
          </el-select>
        </el-form-item>
        <el-form-item label="站点">
          <el-input v-model="filters.site" clearable placeholder="如 US / MY / BR" style="width: 120px" />
        </el-form-item>
        <el-form-item label="分组">
          <el-select v-model="filters.group" clearable placeholder="全部" style="width: 140px">
            <el-option
              v-for="g in groups"
              :key="g.id"
              :label="g.name"
              :value="g.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="授权状态">
          <el-select
            v-model="filters.authorization_status"
            clearable
            placeholder="全部"
            style="width: 130px"
          >
            <el-option label="待授权" value="pending" />
            <el-option label="已授权" value="authorized" />
            <el-option label="已过期" value="expired" />
            <el-option label="异常" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input
            v-model="filters.keyword"
            clearable
            placeholder="店铺名称 / 别名 / ID"
            style="width: 220px"
            @keyup.enter="loadStores"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadStores">搜索</el-button>
          <el-button @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-alert
      v-for="n in notifications"
      :key="n.id"
      type="warning"
      show-icon
      :closable="false"
      class="banner"
      :title="n.message"
    />

    <el-card shadow="never" class="card-block table-card">
      <el-tabs v-model="storeTypeTab" @tab-change="onStoreTypeTab">
        <el-tab-pane label="普通店铺" name="regular" />
        <el-tab-pane label="全球店铺" name="global" />
      </el-tabs>
      <div class="table-head">
        <span>
          共 {{ tableTotal }} 个店铺，其中
          <b>{{ dashboard.needs_reauthorization_count || 0 }}</b> 个需要重新授权
        </span>
        <el-checkbox v-model="onlyReauth" @change="loadStores">仅查看需重新授权的店铺</el-checkbox>
      </div>
      <el-table
        :data="stores"
        border
        stripe
        v-loading="loading"
        @selection-change="onSelectionChange"
        row-key="id"
      >
        <el-table-column type="selection" width="48" />
        <el-table-column type="index" label="序号" width="60" :index="indexMethod" />
        <el-table-column prop="name" label="店铺名称" min-width="160" />
        <el-table-column label="所属全球店" min-width="130">
          <template #default="{ row }">{{ row.global_store_name || "—" }}</template>
        </el-table-column>
        <el-table-column prop="site" label="站点" width="80" />
        <el-table-column prop="category_level" label="类目等级" width="100" />
        <el-table-column label="分组" width="110">
          <template #default="{ row }">{{ row.group_name || "—" }}</template>
        </el-table-column>
        <el-table-column prop="alias" label="店铺别名" width="120" />
        <el-table-column label="授权时间" width="170">
          <template #default="{ row }">
            {{ formatTime(row.authorization_time) }}
          </template>
        </el-table-column>
        <el-table-column label="授权状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusType(row.authorization_status)" size="small">
              {{ statusText(row.authorization_status) }}
            </el-tag>
            <el-tag v-if="row.needs_reauthorization" type="danger" size="small" class="tag-re">
              需重授
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.authorization_status === 'pending'"
              link
              type="primary"
              size="small"
              @click="completeAuth(row)"
            >
              完成授权
            </el-button>
            <el-button link type="primary" size="small" @click="editStore(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="removeOne(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pager">
        <span>已选 {{ selectedIds.length }} 个店铺</span>
        <el-pagination
          background
          layout="sizes, prev, pager, next, total"
          :total="tableTotal"
          v-model:page-size="pageSize"
          v-model:current-page="page"
          :page-sizes="[10, 20, 50, 100]"
          @size-change="loadStores"
          @current-change="loadStores"
        />
      </div>
    </el-card>

    <el-dialog v-model="storeVisible" :title="storeForm.id ? '编辑店铺' : '添加授权店铺'" width="520px">
      <el-form :model="storeForm" label-width="110px">
        <el-form-item label="平台" required>
          <el-select v-model="storeForm.platform" :disabled="!!storeForm.id || lockPlatform" placeholder="选择平台">
            <el-option v-for="p in platforms" :key="p.id" :label="p.name" :value="p.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="店铺名称" required>
          <el-input v-model="storeForm.name" />
        </el-form-item>
        <el-form-item label="平台店铺ID">
          <el-input v-model="storeForm.external_id" />
        </el-form-item>
        <el-form-item label="店铺类型">
          <el-radio-group v-model="storeForm.store_type">
            <el-radio label="regular">普通店铺</el-radio>
            <el-radio label="global">全球店</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="storeForm.store_type === 'regular'" label="所属全球店">
          <el-select v-model="storeForm.global_store" clearable placeholder="无" filterable style="width: 100%">
            <el-option
              v-for="s in globalStoreOptions"
              :key="s.id"
              :label="`${s.name} (${s.site || '-'})`"
              :value="s.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="站点">
          <el-input v-model="storeForm.site" />
        </el-form-item>
        <el-form-item label="类目等级">
          <el-input v-model="storeForm.category_level" />
        </el-form-item>
        <el-form-item label="分组">
          <el-select v-model="storeForm.group" clearable placeholder="无" style="width: 100%">
            <el-option v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="别名">
          <el-input v-model="storeForm.alias" />
        </el-form-item>
        <el-form-item label="授权状态">
          <el-select v-model="storeForm.authorization_status" style="width: 100%">
            <el-option label="待授权" value="pending" />
            <el-option label="已授权" value="authorized" />
            <el-option label="已过期" value="expired" />
            <el-option label="异常" value="error" />
          </el-select>
        </el-form-item>
        <el-form-item label="需重新授权">
          <el-switch v-model="storeForm.needs_reauthorization" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="storeVisible = false">取消</el-button>
        <el-button
          v-if="!storeForm.id"
          type="warning"
          @click="quickSimulateOAuth"
        >
          一键创建待授权(模拟OAuth)
        </el-button>
        <el-button type="primary" @click="saveStore">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="groupManagerVisible" title="创建/管理分组" width="640px">
      <div class="gm-toolbar">
        <el-input v-model="newGroupName" placeholder="新分组名称" style="width: 200px" />
        <el-button type="primary" @click="addGroup">新增分组</el-button>
      </div>
      <el-table :data="groups" border size="small">
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="store_count" label="店铺数" width="90" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="renameGroup(row)">重命名</el-button>
            <el-button link type="danger" size="small" @click="deleteGroup(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="batchGroupVisible" title="批量设置分组" width="400px">
      <el-select v-model="batchGroupId" clearable placeholder="清空分组" style="width: 100%">
        <el-option v-for="g in groups" :key="g.id" :label="g.name" :value="g.id" />
      </el-select>
      <template #footer>
        <el-button @click="batchGroupVisible = false">取消</el-button>
        <el-button type="primary" @click="submitBatchGroup">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="sortVisible" title="店铺排序" width="560px">
      <p class="sort-tip">使用上移/下移调整顺序，保存后调用接口批量写入 sort_order。</p>
      <el-table :data="sortRows" row-key="id" size="small" border>
        <el-table-column label="排序" width="120">
          <template #default="{ row, $index }">
            <el-button link type="primary" size="small" :disabled="$index === 0" @click="moveSort($index, -1)">
              上移
            </el-button>
            <el-button
              link
              type="primary"
              size="small"
              :disabled="$index === sortRows.length - 1"
              @click="moveSort($index, 1)"
            >
              下移
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="店铺" />
        <el-table-column prop="platform_name" label="平台" width="120" />
      </el-table>
      <template #footer>
        <el-button @click="sortVisible = false">取消</el-button>
        <el-button type="primary" @click="saveSort">保存排序</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="helpVisible" title="授权帮助" width="560px">
      <ol class="help-list">
        <li>点击平台图标可快速打开「添加授权店铺」并预选平台。</li>
        <li>「一键创建待授权」会调用后端模拟 OAuth 接口，写入待授权店铺记录。</li>
        <li>待授权店铺可在列表中点击「完成授权」写入演示令牌与过期时间。</li>
        <li>导出、批量分组、批量删除、标记重授权均走真实 API，非前端假数据。</li>
      </ol>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown } from "@element-plus/icons-vue";
import http from "@/api/http.js";
import PlatformTile from "@/components/PlatformTile.vue";

const platforms = ref([]);
const groups = ref([]);
const stores = ref([]);
const dashboard = ref({});
const notifications = ref([]);
const loading = ref(false);
const platformTab = ref("all");
const storeTypeTab = ref("regular");
const onlyReauth = ref(false);
const page = ref(1);
const pageSize = ref(10);
const tableTotal = ref(0);
const selectedRows = ref([]);
const selectedIds = computed(() => selectedRows.value.map((r) => r.id));

const filters = ref({
  store_type: "",
  site: "",
  group: "",
  authorization_status: "",
  keyword: "",
});

const storeVisible = ref(false);
const lockPlatform = ref(false);
const storeForm = ref(emptyStoreForm());
const groupManagerVisible = ref(false);
const newGroupName = ref("");
const batchGroupVisible = ref(false);
const batchGroupId = ref(null);
const sortVisible = ref(false);
const sortRows = ref([]);
const helpVisible = ref(false);

function emptyStoreForm() {
  return {
    id: null,
    platform: null,
    name: "",
    external_id: "",
    store_type: "regular",
    global_store: null,
    site: "",
    category_level: "",
    group: null,
    alias: "",
    authorization_status: "pending",
    needs_reauthorization: false,
  };
}

const platformTotal = computed(() => platforms.value.length);
const authorizedPlatformCount = computed(
  () => platforms.value.filter((p) => (p.authorized_count || 0) > 0).length
);
const notAuthorizedPlatformCount = computed(
  () => platforms.value.filter((p) => (p.authorized_count || 0) === 0).length
);

const filteredPlatforms = computed(() => {
  if (platformTab.value === "all") return platforms.value;
  if (platformTab.value === "authorized")
    return platforms.value.filter((p) => (p.authorized_count || 0) > 0);
  return platforms.value.filter((p) => (p.authorized_count || 0) === 0);
});

const globalStoreOptions = ref([]);

async function loadGlobals() {
  const { data } = await http.get("/stores/", {
    params: { store_type: "global", page_size: 200 },
  });
  globalStoreOptions.value = data.results || data;
}

async function loadPlatforms() {
  const { data } = await http.get("/platforms/");
  platforms.value = data.results || data;
}

async function loadGroups() {
  const { data } = await http.get("/groups/");
  groups.value = data.results || data;
}

async function loadDashboard() {
  const { data } = await http.get("/dashboard/");
  dashboard.value = data;
  notifications.value = (data.notifications || []).map((n, i) => ({
    id: n.id ?? i,
    message: n.message,
  }));
}

function buildStoreParams() {
  const p = {
    page: page.value,
    page_size: pageSize.value,
    store_type: storeTypeTab.value,
    needs_reauth_only: onlyReauth.value ? true : undefined,
  };
  if (filters.value.store_type) p.store_type = filters.value.store_type;
  if (filters.value.site) p.site = filters.value.site;
  if (filters.value.group) p.group = filters.value.group;
  if (filters.value.authorization_status) p.authorization_status = filters.value.authorization_status;
  if (filters.value.keyword) p.keyword = filters.value.keyword;
  return p;
}

async function loadStores() {
  loading.value = true;
  try {
    const { data } = await http.get("/stores/", { params: buildStoreParams() });
    stores.value = data.results || data;
    tableTotal.value = data.count != null ? data.count : stores.value.length;
  } finally {
    loading.value = false;
  }
}

function onPlatformTabChange() {
  /* grid only */
}

function onStoreTypeTab() {
  filters.value.store_type = "";
  page.value = 1;
  loadStores();
}

function resetFilters() {
  filters.value = {
    store_type: "",
    site: "",
    group: "",
    authorization_status: "",
    keyword: "",
  };
  page.value = 1;
  loadStores();
}

function indexMethod(i) {
  return (page.value - 1) * pageSize.value + i + 1;
}

function formatTime(v) {
  if (!v) return "—";
  return v.replace("T", " ").slice(0, 19);
}

function statusText(s) {
  const m = { pending: "待授权", authorized: "已授权", expired: "已过期", error: "异常" };
  return m[s] || s;
}

function statusType(s) {
  const m = { pending: "info", authorized: "success", expired: "warning", error: "danger" };
  return m[s] || "info";
}

function onSelectionChange(rows) {
  selectedRows.value = rows;
}

function onPickPlatform(p) {
  lockPlatform.value = true;
  storeForm.value = emptyStoreForm();
  storeForm.value.platform = p.id;
  storeVisible.value = true;
}

function openAddStore() {
  lockPlatform.value = false;
  storeForm.value = emptyStoreForm();
  storeVisible.value = true;
}

function editStore(row) {
  lockPlatform.value = true;
  storeForm.value = {
    id: row.id,
    platform: row.platform,
    name: row.name,
    external_id: row.external_id,
    store_type: row.store_type,
    global_store: row.global_store,
    site: row.site,
    category_level: row.category_level,
    group: row.group,
    alias: row.alias,
    authorization_status: row.authorization_status,
    needs_reauthorization: row.needs_reauthorization,
  };
  storeVisible.value = true;
}

async function saveStore() {
  const f = storeForm.value;
  if (!f.platform || !f.name?.trim()) {
    ElMessage.warning("请填写平台与店铺名称");
    return;
  }
  const payload = {
    platform: f.platform,
    name: f.name.trim(),
    external_id: f.external_id,
    store_type: f.store_type,
    global_store: f.global_store || null,
    site: f.site,
    category_level: f.category_level,
    group: f.group || null,
    alias: f.alias,
    authorization_status: f.authorization_status,
    needs_reauthorization: f.needs_reauthorization,
  };
  if (f.id) {
    await http.patch(`/stores/${f.id}/`, payload);
    ElMessage.success("已保存");
  } else {
    await http.post("/stores/", payload);
    ElMessage.success("已创建");
  }
  storeVisible.value = false;
  await Promise.all([loadStores(), loadPlatforms(), loadDashboard()]);
}

async function quickSimulateOAuth() {
  const f = storeForm.value;
  if (!f.platform) {
    ElMessage.warning("请选择平台");
    return;
  }
  const name = f.name?.trim() || undefined;
  await http.post(`/platforms/${f.platform}/simulate_oauth/`, {
    name,
    site: f.site,
    store_type: f.store_type,
    alias: f.alias,
  });
  ElMessage.success("已创建待授权店铺");
  storeVisible.value = false;
  await Promise.all([loadStores(), loadPlatforms(), loadDashboard()]);
}

async function completeAuth(row) {
  await http.post("/stores/complete_authorization/", { store_id: row.id, expires_days: 30 });
  ElMessage.success("授权完成（演示令牌已写入）");
  await Promise.all([loadStores(), loadPlatforms(), loadDashboard()]);
}

async function removeOne(row) {
  await ElMessageBox.confirm(`确定删除店铺「${row.name}」？`, "确认", { type: "warning" });
  await http.post("/stores/batch_delete/", { ids: [row.id] });
  ElMessage.success("已删除");
  await Promise.all([loadStores(), loadPlatforms(), loadDashboard()]);
}

async function addGroup() {
  const name = newGroupName.value.trim();
  if (!name) return;
  await http.post("/groups/", { name, sort_order: groups.value.length });
  newGroupName.value = "";
  ElMessage.success("已新增分组");
  await loadGroups();
}

async function renameGroup(row) {
  const { value } = await ElMessageBox.prompt("新名称", "重命名分组", {
    inputValue: row.name,
  });
  if (!value?.trim()) return;
  await http.patch(`/groups/${row.id}/`, { name: value.trim() });
  ElMessage.success("已更新");
  await loadGroups();
}

async function deleteGroup(row) {
  await ElMessageBox.confirm(`删除分组「${row.name}」？店铺将变为无分组`, "确认", {
    type: "warning",
  });
  await http.delete(`/groups/${row.id}/`);
  ElMessage.success("已删除");
  await loadGroups();
  await loadStores();
}

function openBatchGroup() {
  batchGroupId.value = null;
  batchGroupVisible.value = true;
}

async function submitBatchGroup() {
  await http.post("/stores/batch_set_group/", {
    ids: selectedIds.value,
    group_id: batchGroupId.value,
  });
  ElMessage.success("批量分组已更新");
  batchGroupVisible.value = false;
  await loadStores();
}

async function openSortDialog() {
  const { data } = await http.get("/stores/", {
    params: { ...buildStoreParams(), page: 1, page_size: 500 },
  });
  const list = data.results || data;
  sortRows.value = [...list].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
  sortVisible.value = true;
}

function moveSort(index, delta) {
  const arr = [...sortRows.value];
  const ni = index + delta;
  if (ni < 0 || ni >= arr.length) return;
  const t = arr[index];
  arr[index] = arr[ni];
  arr[ni] = t;
  sortRows.value = arr;
}

async function saveSort() {
  const ordered_ids = sortRows.value.map((r) => r.id);
  await http.post("/stores/update_sort/", { ordered_ids });
  ElMessage.success("排序已保存");
  sortVisible.value = false;
  await loadStores();
}

function exportQueryString() {
  const p = new URLSearchParams();
  const src = buildStoreParams();
  Object.entries(src).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  });
  p.delete("page");
  p.delete("page_size");
  return p.toString();
}

async function onMoreCommand(cmd) {
  if (cmd === "export") {
    const qs = exportQueryString();
    window.open(`/api/stores/export_csv/?${qs}`, "_blank");
    return;
  }
  if (cmd === "reauth") {
    await http.post("/stores/mark_reauthorize/", {
      ids: selectedIds.value,
      needs_reauthorization: true,
    });
    ElMessage.success("已标记");
    await loadStores();
    return;
  }
  if (cmd === "delete") {
    await ElMessageBox.confirm(`确定删除选中的 ${selectedIds.value.length} 个店铺？`, "确认", {
      type: "warning",
    });
    await http.post("/stores/batch_delete/", { ids: selectedIds.value });
    ElMessage.success("已删除");
    await Promise.all([loadStores(), loadPlatforms(), loadDashboard()]);
  }
}

watch(storeVisible, (v) => {
  if (v) loadGlobals();
  if (!v) lockPlatform.value = false;
});

onMounted(async () => {
  await Promise.all([loadPlatforms(), loadGroups(), loadDashboard()]);
  await loadStores();
});
</script>

<style scoped>
.page {
  width: 100%;
  max-width: none;
  margin: 0;
}
.card-block {
  margin-bottom: 14px;
}
.platform-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  margin-top: 8px;
}
.hint {
  margin: 12px 0 0;
  font-size: 12px;
  color: #909399;
  line-height: 1.5;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}
.help {
  margin-left: auto;
}
.filters :deep(.el-form-item) {
  margin-bottom: 8px;
}
.banner {
  margin-bottom: 12px;
}
.table-card :deep(.el-tabs__header) {
  margin-bottom: 8px;
}
.table-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
  font-size: 13px;
  color: #606266;
}
.tag-re {
  margin-left: 4px;
}
.pager {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 12px;
  flex-wrap: wrap;
  gap: 10px;
}
.gm-toolbar {
  display: flex;
  gap: 10px;
  margin-bottom: 12px;
}
.sort-tip {
  font-size: 13px;
  color: #909399;
  margin: 0 0 10px;
}
.help-list {
  margin: 0;
  padding-left: 18px;
  line-height: 1.7;
  font-size: 14px;
}
</style>
