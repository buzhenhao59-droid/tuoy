<template>
  <div class="page-stack warehouse-slow-page">
    <section class="panel-section">
      <div class="panel-header panel-header--dense">
        <div>
          <div class="panel-title">滞销分析</div>
          <div class="panel-subtitle">按近 3 / 6 个月出库次数分析低动销商品</div>
        </div>
      </div>
      <el-form :inline="true" class="filter-bar">
        <el-form-item label="统计周期">
          <el-select v-model="months" style="width: 160px" @change="refresh">
            <el-option :value="3" label="近 3 个月" />
            <el-option :value="6" label="近 6 个月" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="refresh">查询</el-button>
        </el-form-item>
      </el-form>
    </section>

    <section class="panel-section table-section">
      <el-table v-loading="loading" :data="list" border stripe>
        <el-table-column type="index" label="#" width="60" />
        <el-table-column prop="code" label="商品编码" width="150" />
        <el-table-column prop="name" label="商品名称" min-width="220" />
        <el-table-column prop="out_count" label="出库次数" width="120" />
      </el-table>

      <p class="tip">按出库次数升序排列，越靠前说明近阶段越滞销。</p>
    </section>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { getSlowMoving } from '@/api/warehouse'

const loading = ref(false)
const list = ref<any[]>([])
const months = ref(6)

async function refresh() {
  loading.value = true
  try {
    const data = await getSlowMoving({ months: months.value })
    list.value = data.results || []
  } finally {
    loading.value = false
  }
}

onMounted(refresh)
</script>

<style scoped>
.warehouse-slow-page { height: 100%; min-height: 0; }
.filter-bar {
  margin-top: 6px;
}
.table-section { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: hidden; }
.table-section :deep(.el-table) { flex: 1; min-height: 0; }
.tip {
  margin-top: 12px;
  color: #64748b;
  font-size: 13px;
}
</style>
