<template>
  <router-view />
</template>

<script setup>
</script>

<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
:root {
  --app-bg: #f5f7fb;
  --app-surface: #ffffff;
  --app-border: rgba(15, 23, 42, 0.08);
  --app-text: #0f172a;
  --app-muted: #64748b;
  --app-primary: #1677ff;
  --el-color-primary: var(--app-primary);
  --el-border-radius-base: 10px;
  --el-border-radius-small: 8px;
  --el-border-radius-round: 999px;
}
html, body, #app { height: 100%; background: var(--app-bg); color: var(--app-text); font-family: Inter, "PingFang SC", "Microsoft YaHei", sans-serif; }
</style>
