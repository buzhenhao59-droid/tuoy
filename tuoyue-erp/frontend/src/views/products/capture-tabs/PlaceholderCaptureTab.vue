<template>
  <div class="capture-placeholder-tab">
    <el-empty :description="`${title} 功能正在接入中`">
      <template #image>
        <div class="capture-placeholder-icon">{{ short }}</div>
      </template>
      <el-button type="primary">继续配置 {{ title }}</el-button>
    </el-empty>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  title: string
}>()

const short = computed(() => props.title.slice(0, 2))
</script>
