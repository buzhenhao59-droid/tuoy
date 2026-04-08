<template>
  <div class="capture-form-tab">
    <div class="capture-form-tab__grid capture-form-tab__grid--2">
      <div class="capture-field-card">
        <div class="capture-field-card__title">导入文件</div>
        <el-upload
          drag
          action="#"
          :auto-upload="false"
          :show-file-list="false"
          accept=".csv,.xlsx,.xls"
          class="capture-upload-box"
          @change="handleFileChange"
        >
          <el-icon class="capture-upload-box__icon"><UploadFilled /></el-icon>
          <div class="el-upload__text">拖拽文件到此处，或 <em>点击上传</em></div>
          <template #tip>
            <div class="el-upload__tip">支持 xlsx / csv，模板第一列为链接或产品ID，第二列可选自定义标题</div>
          </template>
        </el-upload>

        <div v-if="fileName" class="capture-upload-file">当前文件：{{ fileName }}</div>

        <el-input
          v-model="text"
          type="textarea"
          :rows="9"
          resize="none"
          placeholder="也可直接粘贴导入内容：每行一个链接/产品ID，第二列可用逗号或制表符跟自定义标题"
        />
      </div>

      <div class="capture-field-card">
        <div class="capture-field-card__title">导入设置</div>
        <div class="capture-form-list">
          <el-select v-model="templateType" placeholder="模板类型">
            <el-option label="标准链接模板" value="standard" />
            <el-option label="1688链接模板" value="1688" />
            <el-option label="混合采集模板" value="mix" />
          </el-select>
          <el-select v-model="dedupeMode" placeholder="重复数据处理">
            <el-option label="自动跳过" value="skip" />
            <el-option label="覆盖旧任务" value="overwrite" />
          </el-select>
          <el-checkbox v-model="autoStart">导入后自动开始采集</el-checkbox>
          <el-checkbox v-model="autoFillTitle">导入时自动补全标题</el-checkbox>
        </div>

        <div class="capture-preview-card">
          <div class="capture-preview-card__title">解析预览</div>
          <div class="capture-preview-metrics">
            <span>共 {{ summary.total }} 行</span>
            <span class="is-success">有效 {{ summary.valid }} 行</span>
            <span class="is-danger">异常 {{ summary.invalid }} 行</span>
          </div>
          <div class="capture-preview-list">
            <div v-for="(item, index) in previewRows" :key="`${item.raw}-${index}`" class="capture-preview-row">
              <span class="capture-preview-row__index">{{ index + 1 }}</span>
              <span class="capture-preview-row__main">{{ item.raw }}</span>
              <span class="capture-preview-row__status" :class="item.valid ? 'is-success' : 'is-danger'">
                {{ item.valid ? '可导入' : '格式异常' }}
              </span>
            </div>
            <div v-if="previewRows.length === 0" class="capture-preview-empty">上传或粘贴后会在这里显示解析结果</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { UploadFile } from 'element-plus'
import { UploadFilled } from '@element-plus/icons-vue'

const props = defineProps<{
  modelValue: string
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const templateType = ref('standard')
const dedupeMode = ref('skip')
const autoStart = ref(true)
const autoFillTitle = ref(true)
const fileName = ref('')

const text = computed({
  get: () => props.modelValue,
  set: (value: string) => emit('update:modelValue', value)
})

const urlPattern = /^https?:\/\/[^\s]+$/i
const productIdPattern = /^[A-Za-z0-9_-]{6,64}$/

const rows = computed(() =>
  text.value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const normalized = line.replace(/\t/g, ',')
      const [raw, title = ''] = normalized.split(',')
      const cleanRaw = raw?.trim() ?? ''
      return {
        raw: cleanRaw,
        title: title.trim(),
        valid: urlPattern.test(cleanRaw) || productIdPattern.test(cleanRaw)
      }
    })
)

const summary = computed(() => ({
  total: rows.value.length,
  valid: rows.value.filter((item: { valid: boolean }) => item.valid).length,
  invalid: rows.value.filter((item: { valid: boolean }) => !item.valid).length
}))

const previewRows = computed(() => rows.value.slice(0, 6))

function handleFileChange(file: UploadFile) {
  fileName.value = file.name
  const rawFile = file.raw
  if (!rawFile) return

  rawFile.text().then((content) => {
    text.value = content
  })
}
</script>
