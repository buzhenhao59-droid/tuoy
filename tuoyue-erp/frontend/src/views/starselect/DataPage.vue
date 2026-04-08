<template>
  <div class="page-stack star-data-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">数据源</div>
          <div class="panel-subtitle">达人检索的数据导入与来源配置</div>
        </div>
      </div>

      <div class="hint">
        达人检索的数据可通过后端导入（建议先执行 init_starselect_demo 生成演示数据），或后续接入 TikTok API。
      </div>
      <div class="actions">
        <el-button type="primary" @click="showDemoCommand">查看演示初始化命令</el-button>
      </div>
    </section>

    <el-dialog v-model="visible" title="演示数据初始化命令" width="620px">
      <el-input
        type="textarea"
        :rows="5"
        readonly
        :model-value="cmd"
      />
      <template #footer>
        <el-button @click="visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const visible = ref(false)
const cmd = `cd /d D:\\PycharmProjects\\pythonProject1\\a\\tuoyue-erp\\backend\r\npython manage.py migrate\r\npython manage.py init_starselect_demo`

function showDemoCommand() {
  visible.value = true
}
</script>

<style scoped>
.star-data-page { height: 100%; min-height: 0; }
.hint {
  color: rgba(15, 23, 42, 0.75);
  line-height: 1.6;
}
.actions {
  margin-top: 12px;
}
</style>
