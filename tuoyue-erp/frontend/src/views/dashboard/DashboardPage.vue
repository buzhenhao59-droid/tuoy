<template>
  <div class="page-stack">
    <section v-if="loading" class="panel-section skeleton-block">正在加载看板数据...</section>

    <template v-else>
      <section class="dashboard-hero">
        <div class="panel-section">
          <div class="panel-header panel-header--dense">
            <div>
              <div class="panel-title">工作台</div>
              <div class="panel-subtitle">跨模块统一入口，快速进入核心流程</div>
            </div>
            <el-tag>V1</el-tag>
          </div>

          <el-alert
            title="提示：建议先完成授权与采购/仓库基础配置，再开始批量处理订单"
            type="info"
            :closable="false"
            show-icon
          />

          <div class="quick-grid">
            <el-button v-for="item in quickActions" :key="item.label" @click="router.push(item.path)">
              {{ item.label }}
            </el-button>
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-header panel-header--dense">
            <div>
              <div class="panel-title">待办清单</div>
              <div class="panel-subtitle">本日优先级提醒</div>
            </div>
            <el-button text type="primary">管理</el-button>
          </div>

          <el-timeline>
            <el-timeline-item
              v-for="item in todos"
              :key="item"
              type="primary"
              hollow
            >
              {{ item }}
            </el-timeline-item>
          </el-timeline>
        </div>
      </section>

      <section class="panel-section stat-grid">
        <StatCard
          v-for="item in metrics"
          :key="item.label"
          :label="item.label"
          :value="item.value"
          :hint="item.hint"
        />
      </section>

      <section class="dashboard-grid">
        <div class="panel-section">
          <div class="panel-header">
            <div>
              <div class="panel-title">订单趋势</div>
              <div class="panel-subtitle">近 7 个统计周期实时波动</div>
            </div>
            <el-tag type="success">实时</el-tag>
          </div>

          <div class="trend-bars">
            <div
              v-for="(value, index) in trend"
              :key="index"
              class="trend-bar__item"
            >
              <div class="trend-bar__value">{{ value }}</div>
              <div class="trend-bar">
                <div class="trend-bar__fill" :style="{ height: `${(value / maxTrendBase) * 100}%` }" />
              </div>
              <div class="trend-bar__label">T{{ index + 1 }}</div>
            </div>
          </div>
        </div>

        <div class="panel-section">
          <div class="panel-header">
            <div>
              <div class="panel-title">关键入口</div>
              <div class="panel-subtitle">高频操作快捷跳转</div>
            </div>
            <el-button text type="primary" @click="router.push('/orders')">进入订单</el-button>
          </div>

          <div class="entry-list">
            <button class="entry-item" type="button" @click="router.push('/orders')">
              <div class="entry-item__title">订单处理</div>
              <div class="entry-item__desc">筛选、打印、同步、发货</div>
            </button>
            <button class="entry-item" type="button" @click="router.push('/products/collection')">
              <div class="entry-item__title">产品采集</div>
              <div class="entry-item__desc">链接/关键词/店铺采集</div>
            </button>
            <button class="entry-item" type="button" @click="router.push('/warehouse')">
              <div class="entry-item__title">仓库入口</div>
              <div class="entry-item__desc">入库、出库、库存、流水</div>
            </button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import StatCard from '@/components/StatCard.vue'
import { fetchDashboardOverview } from '@/api/dashboard'
import type { DashboardMetric } from '@/types/api'

const router = useRouter()

const loading = ref(true)
const metrics = ref<DashboardMetric[]>([])
const trend = ref<number[]>([])
const todos = ref<string[]>([])

const maxTrendBase = computed(() => Math.max(...trend.value, 1) * 1.1)
const quickActions = [
  { label: '订单处理', path: '/orders' },
  { label: '产品采集', path: '/products/collection' },
  { label: '采集中心', path: '/capture' },
  { label: '仓库入口', path: '/warehouse' },
]

onMounted(async () => {
  try {
    const response = await fetchDashboardOverview()
    metrics.value = response.metrics
    trend.value = response.trend
    todos.value = response.todos
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard-hero {
  display: grid;
  grid-template-columns: 1.6fr 1fr;
  gap: 16px;
}

.quick-grid {
  margin-top: 14px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.entry-list {
  display: grid;
  gap: 10px;
}

.entry-item {
  width: 100%;
  text-align: left;
  border: 1px solid rgba(15, 23, 42, 0.08);
  background: #fff;
  border-radius: 14px;
  padding: 14px 14px;
  cursor: pointer;
}

.entry-item:hover {
  border-color: rgba(22, 119, 255, 0.35);
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.06);
}

.entry-item__title {
  font-weight: 800;
  color: #0f172a;
}

.entry-item__desc {
  margin-top: 6px;
  font-size: 12px;
  color: rgba(15, 23, 42, 0.56);
}
</style>
