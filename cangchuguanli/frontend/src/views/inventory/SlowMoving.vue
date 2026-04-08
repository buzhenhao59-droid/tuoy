<template>
  <div>
    <h2 class="page-title">滞销品分析</h2>
    <el-card>
      <el-form :inline="true" class="filter">
        <el-form-item label="统计周期">
          <el-select v-model="months" style="width:120px" @change="load">
            <el-option :value="3" label="近3个月" />
            <el-option :value="6" label="近6个月" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="load">查询</el-button>
        </el-form-item>
      </el-form>
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column type="index" label="序号" width="60" />
        <el-table-column prop="code" label="物品编码" width="120" />
        <el-table-column prop="name" label="物品名称" min-width="160" />
        <el-table-column prop="out_count" label="出库次数" width="100" />
      </el-table>
      <p class="tip">按出库次数升序排列，出库次数越少越滞销，便于清理积压库存。</p>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getSlowMoving } from '../../api/inventory'

const loading = ref(false)
const list = ref([])
const months = ref(6)

async function load() {
  loading.value = true
  try {
    const res = await getSlowMoving({ months: months.value })
    const d = res.data || res
    list.value = d.results || []
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.page-title { margin-bottom: 16px; font-size: 18px; }
.filter { margin-bottom: 16px; }
.tip { margin-top: 12px; color: #64748b; font-size: 13px; }
</style>
