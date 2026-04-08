<template>
  <el-card class="page-card" shadow="never">
    <div class="page-title">{{ title }}</div>

    <div class="page-body">
      <el-empty v-if="items.length === 0" description="暂无数据" />
      <div v-else class="items">
        <div
          v-for="(it, idx) in items"
          :key="idx"
          class="item-line"
        >
          {{ it }}
        </div>
      </div>
    </div>

    <div class="debug" v-if="loading === false">
      <div>resource: {{ resource }}</div>
      <div v-if="error" class="error">error: {{ error }}</div>
    </div>
  </el-card>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useRoute } from "vue-router";
import { http } from "@/api/http";

const route = useRoute();

const title = computed(() => route.meta?.title || "");
const resource = computed(() => route.meta?.resource || "");

const items = ref([]);
const loading = ref(true);
const error = ref("");

async function load() {
  loading.value = true;
  error.value = "";
  items.value = [];
  try {
    const resp = await http.get(`/api/demo/${resource.value}/`);
    items.value = resp?.data?.items || [];
  } catch (e) {
    error.value = "加载失败";
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  load();
});
</script>

<style scoped>
.page-card {
  border: 1px solid #f3f4f6;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 12px;
  color: #111827;
}

.page-body {
  min-height: 240px;
}

.items {
  padding: 6px 0;
}

.item-line {
  padding: 8px 0;
  border-bottom: 1px dashed #e5e7eb;
  color: #374151;
}

.debug {
  margin-top: 18px;
  padding-top: 12px;
  border-top: 1px dashed #e5e7eb;
  color: #6b7280;
  font-size: 12px;
}

.error {
  color: #b91c1c;
}
</style>

