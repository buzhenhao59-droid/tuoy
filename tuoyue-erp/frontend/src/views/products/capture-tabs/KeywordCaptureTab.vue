<template>
  <div class="capture-form-tab">
    <div class="capture-form-tab__grid capture-form-tab__grid--2-1">
      <div class="capture-field-card">
        <div class="capture-field-card__title">关键词批量输入</div>
        <el-input
          v-model="keywordText"
          type="textarea"
          :rows="10"
          resize="none"
          placeholder="每行一个关键词，例如：portable blender、desk lamp、storage rack"
        />

        <div class="capture-preview-card capture-preview-card--soft">
          <div class="capture-preview-card__title">关键词队列</div>
          <div class="capture-preview-chip-list">
            <span v-for="word in keywordList" :key="word" class="capture-preview-chip">{{ word }}</span>
            <span v-if="keywordList.length === 0" class="capture-preview-empty">输入关键词后会自动生成预览</span>
          </div>
        </div>
      </div>

      <div class="capture-field-card">
        <div class="capture-field-card__title">关键词采集配置</div>
        <div class="capture-form-list">
          <el-select v-model="platform" placeholder="采集平台">
            <el-option label="1688" value="1688" />
            <el-option label="淘宝" value="淘宝" />
            <el-option label="拼多多" value="拼多多" />
          </el-select>
          <el-input-number v-model="limit" :min="10" :max="500" :step="10" placeholder="每词采集数量" />
          <el-select v-model="sortType" placeholder="排序方式">
            <el-option label="综合排序" value="default" />
            <el-option label="销量优先" value="sales" />
            <el-option label="新品优先" value="new" />
          </el-select>
          <el-checkbox v-model="dedupe">自动过滤重复商品</el-checkbox>
          <el-checkbox v-model="attachWordsToTitle">把关键词附加到生成标题</el-checkbox>
        </div>

        <div class="capture-summary-list">
          <div><span>预计任务数</span><strong>{{ keywordList.length }}</strong></div>
          <div><span>单词采集量</span><strong>{{ limit }}</strong></div>
          <div><span>预计候选商品</span><strong>{{ keywordList.length * limit }}</strong></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: {
    keywordText: string
    platform: string
    limit: number
    sortType: string
    dedupe: boolean
    attachWordsToTitle: boolean
  }
}>()

const emit = defineEmits<{
  'update:modelValue': [value: {
    keywordText: string
    platform: string
    limit: number
    sortType: string
    dedupe: boolean
    attachWordsToTitle: boolean
  }]
}>()

const form = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const keywordText = computed({
  get: () => form.value.keywordText,
  set: (value: string) => {
    form.value = { ...form.value, keywordText: value }
  }
})

const platform = computed({
  get: () => form.value.platform,
  set: (value: string) => {
    form.value = { ...form.value, platform: value }
  }
})

const limit = computed({
  get: () => form.value.limit,
  set: (value: number) => {
    form.value = { ...form.value, limit: value }
  }
})

const sortType = computed({
  get: () => form.value.sortType,
  set: (value: string) => {
    form.value = { ...form.value, sortType: value }
  }
})

const dedupe = computed({
  get: () => form.value.dedupe,
  set: (value: boolean) => {
    form.value = { ...form.value, dedupe: value }
  }
})

const attachWordsToTitle = computed({
  get: () => form.value.attachWordsToTitle,
  set: (value: boolean) => {
    form.value = { ...form.value, attachWordsToTitle: value }
  }
})

const keywordList = computed(() =>
  keywordText.value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
)
</script>
