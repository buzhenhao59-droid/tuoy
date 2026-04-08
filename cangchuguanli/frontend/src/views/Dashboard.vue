<template>
  <div class="dashboard">
    <h2 class="page-title">首页</h2>
    <el-row :gutter="16" class="stats">
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <span class="label">今日入库</span>
            <span class="value">{{ dashboard.inbound_today ?? '-' }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <span class="label">今日出库</span>
            <span class="value">{{ dashboard.outbound_today ?? '-' }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item warning">
            <span class="label">低库存预警</span>
            <span class="value">{{ dashboard.low_stock_count ?? 0 }}</span>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="hover">
          <div class="stat-item">
            <span class="label">补货建议</span>
            <el-button link type="primary" @click="showLowStock">查看</el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
    <el-card class="chart-card">
      <template #header>近一周入库/出库趋势</template>
      <div ref="chartRef" style="height: 320px"></div>
    </el-card>
    <el-dialog v-model="lowStockVisible" title="低库存列表" width="600">
      <el-table :data="dashboard.low_stock_list" max-height="400">
        <el-table-column prop="code" label="物品编码" width="120" />
        <el-table-column prop="name" label="名称" />
        <el-table-column prop="min_stock" label="警戒线" width="100" />
        <el-table-column prop="current" label="当前库存" width="100" />
      </el-table>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import { getDashboard, getDashboardTrend } from '../api/inventory'

const dashboard = ref({})
const chartRef = ref(null)
const lowStockVisible = ref(false)

onMounted(async () => {
  const res = await getDashboard()
  dashboard.value = res.data || {}
  const trendRes = await getDashboardTrend()
  const trend = trendRes.data || {}
  if (chartRef.value && trend.days?.length) {
    const chart = echarts.init(chartRef.value)
    chart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['入库', '出库'] },
      xAxis: { type: 'category', data: trend.days },
      yAxis: { type: 'value' },
      series: [
        { name: '入库', type: 'line', data: trend.inbound || [], smooth: true, itemStyle: { color: '#67c23a' } },
        { name: '出库', type: 'line', data: trend.outbound || [], smooth: true, itemStyle: { color: '#e6a23c' } },
      ],
    })
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)
    onUnmounted(() => window.removeEventListener('resize', resize))
  }
})

function showLowStock() {
  lowStockVisible.value = true
}
</script>

<style scoped>
.dashboard { padding: 0; }
.page-title { margin-bottom: 16px; font-size: 18px; }
.stats { margin-bottom: 20px; }
.stat-item { display: flex; justify-content: space-between; align-items: center; }
.stat-item .label { color: #64748b; }
.stat-item .value { font-size: 24px; font-weight: 600; }
.stat-item.warning .value { color: #e6a23c; }
.chart-card { margin-top: 16px; }
</style>
