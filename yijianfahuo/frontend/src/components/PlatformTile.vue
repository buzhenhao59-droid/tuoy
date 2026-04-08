<template>
  <button type="button" class="tile" @click="$emit('pick', platform)">
    <div class="icon" :style="style">{{ initials }}</div>
    <div class="name">{{ platform.name }}</div>
    <div class="meta">
      <span v-if="platform.total_count">店 {{ platform.total_count }}</span>
      <span v-else class="muted">未添加</span>
    </div>
  </button>
</template>

<script setup>
import { computed } from "vue";

const props = defineProps({
  platform: { type: Object, required: true },
});

const palette = {
  tiktok: ["#000", "#25f4ee"],
  shopee: ["#ee4d2d", "#ff7337"],
  lazada: ["#0f146d", "#f85618"],
  temu: ["#ff6a00", "#ffb000"],
  shein: ["#000", "#cb2028"],
  ozon: ["#005bff", "#00a2ff"],
  aliexpress: ["#e43225", "#ff6a00"],
  amazon: ["#232f3e", "#ff9900"],
  shopify: ["#95bf47", "#5e8e3e"],
  default: ["#409eff", "#79bbff"],
};

const style = computed(() => {
  const g = palette[props.platform.code] || palette.default;
  return {
    background: `linear-gradient(135deg, ${g[0]}, ${g[1]})`,
  };
});

const initials = computed(() => {
  const n = props.platform.name || "";
  return n.slice(0, 2).toUpperCase();
});
</script>

<style scoped>
.tile {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 10px 8px;
  background: #fff;
  cursor: pointer;
  text-align: center;
  transition: box-shadow 0.15s, border-color 0.15s;
  width: 100%;
}
.tile:hover {
  border-color: #52c41a;
  box-shadow: 0 4px 12px rgba(82, 196, 26, 0.15);
}
.icon {
  width: 48px;
  height: 48px;
  margin: 0 auto 6px;
  border-radius: 10px;
  color: #fff;
  font-weight: 700;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.name {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  line-height: 1.3;
}
.meta {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
}
.muted {
  color: #c0c4cc;
}
</style>
