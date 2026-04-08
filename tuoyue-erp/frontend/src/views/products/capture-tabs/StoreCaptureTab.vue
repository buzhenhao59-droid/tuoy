<template>
  <div class="capture-form-tab">
    <div class="capture-form-tab__grid capture-form-tab__grid--2-1">
      <div class="capture-field-card">
        <div class="capture-field-card__title">整店链接</div>
        <div class="capture-form-list">
          <el-input v-model="singleStore" placeholder="请输入店铺首页链接 / 店铺ID" />
          <el-input v-model="batchStores" type="textarea" :rows="6" resize="none" placeholder="可一次输入多个店铺，每行一条" />
        </div>

        <div class="capture-preview-card capture-preview-card--soft">
          <div class="capture-preview-card__title">待采集店铺</div>
          <div class="capture-preview-list">
            <div v-for="(store, index) in storeList" :key="`${store}-${index}`" class="capture-preview-row">
              <span class="capture-preview-row__index">{{ index + 1 }}</span>
              <span class="capture-preview-row__main">{{ store }}</span>
              <span class="capture-preview-row__status is-success">已加入队列</span>
            </div>
            <div v-if="storeList.length === 0" class="capture-preview-empty">输入店铺链接或ID后在这里预览</div>
          </div>
        </div>
      </div>

      <div class="capture-field-card">
        <div class="capture-field-card__title">整店采集范围</div>
        <div class="capture-form-list">
          <el-select v-model="scope" placeholder="采集范围">
            <el-option label="全部商品" value="all" />
            <el-option label="上新商品" value="new" />
            <el-option label="热卖商品" value="hot" />
          </el-select>
          <el-input-number v-model="limit" :min="20" :max="1000" :step="20" placeholder="商品数量上限" />
          <el-checkbox v-model="autoPaging">自动翻页采集</el-checkbox>
          <el-checkbox v-model="dedupe">采集后自动去重</el-checkbox>
          <el-checkbox v-model="includeVariants">采集 SKU / 变体信息</el-checkbox>
        </div>

        <div class="capture-summary-list">
          <div><span>店铺数</span><strong>{{ storeList.length }}</strong></div>
          <div><span>单店上限</span><strong>{{ limit }}</strong></div>
          <div><span>理论最大商品量</span><strong>{{ storeList.length * limit }}</strong></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  modelValue: {
    singleStore: string
    batchStores: string
    scope: string
    limit: number
    autoPaging: boolean
    dedupe: boolean
    includeVariants: boolean
  }
}>()

const emit = defineEmits<{
  'update:modelValue': [value: {
    singleStore: string
    batchStores: string
    scope: string
    limit: number
    autoPaging: boolean
    dedupe: boolean
    includeVariants: boolean
  }]
}>()

const form = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const singleStore = computed({
  get: () => form.value.singleStore,
  set: (value: string) => {
    form.value = { ...form.value, singleStore: value }
  }
})

const batchStores = computed({
  get: () => form.value.batchStores,
  set: (value: string) => {
    form.value = { ...form.value, batchStores: value }
  }
})

const scope = computed({
  get: () => form.value.scope,
  set: (value: string) => {
    form.value = { ...form.value, scope: value }
  }
})

const limit = computed({
  get: () => form.value.limit,
  set: (value: number) => {
    form.value = { ...form.value, limit: value }
  }
})

const autoPaging = computed({
  get: () => form.value.autoPaging,
  set: (value: boolean) => {
    form.value = { ...form.value, autoPaging: value }
  }
})

const dedupe = computed({
  get: () => form.value.dedupe,
  set: (value: boolean) => {
    form.value = { ...form.value, dedupe: value }
  }
})

const includeVariants = computed({
  get: () => form.value.includeVariants,
  set: (value: boolean) => {
    form.value = { ...form.value, includeVariants: value }
  }
})

const storeList = computed(() => {
  const merged = [singleStore.value, ...batchStores.value.split('\n')]
  return merged.map((item) => item.trim()).filter(Boolean)
})
</script>
