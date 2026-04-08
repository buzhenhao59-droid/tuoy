<template>
  <div class="capture-input-wrap">
    <el-input
      :model-value="modelValue"
      type="textarea"
      :rows="10"
      resize="none"
      :placeholder="placeholder"
      @update:model-value="$emit('update:modelValue', $event)"
    />
    <div class="capture-input__meta">
      <span>已识别 {{ validCount }} 条有效内容</span>
      <span v-if="invalidCount > 0" class="capture-input__error">{{ invalidCount }} 条格式待修正</span>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: string
  placeholder: string
  validCount: number
  invalidCount: number
}>()

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>
