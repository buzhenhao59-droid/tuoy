<template>
  <div class="frame-shell" :class="{ 'frame-shell--frameless': frameless }">
    <div class="frame-surface" :class="{ 'frame-surface--frameless': frameless }">
      <div v-if="showFrameHead" class="frame-head">
        <div class="frame-title">{{ title }}</div>
        <div class="frame-actions">
          <el-button size="small" @click="reload">刷新</el-button>
          <el-button size="small" type="primary" plain @click="openInNewTab">新窗口打开</el-button>
        </div>
      </div>
      <div class="frame-card" :class="{ 'frame-card--frameless': frameless }">
        <iframe class="frame" :key="reloadKey" :src="src" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const reloadKey = ref(0)

const title = computed(() => String(route.meta?.title || ''))
const frameless = computed(() => Boolean(route.meta?.frameless))
const showFrameHead = computed(() => !Boolean(route.meta?.hideFrameHead))

function getToken() {
  try {
    return localStorage.getItem('access_token') || ''
  } catch {
    return ''
  }
}

const src = computed(() => {
  const raw = String(route.meta?.targetUrl || '')
  const token = getToken()
  try {
    const url = new URL(raw, window.location.origin)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') {
      return 'about:blank'
    }
    if (token) {
      url.searchParams.set('token', token)
    }
    return url.href
  } catch {
    return 'about:blank'
  }
})

function openInNewTab() {
  window.open(src.value, '_blank', 'noopener,noreferrer')
}

function reload() {
  reloadKey.value += 1
}
</script>

<style scoped>
.frame-shell {
  height: 100%;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.frame-surface {
  flex: 1;
  min-height: 0;
  background: #f5f7fa;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.frame-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.frame-title {
  font-weight: 900;
  color: rgba(15, 23, 42, 0.9);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.frame-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.frame-card {
  flex: 1;
  min-height: 0;
  background: #ffffff;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  padding: 12px;
  display: flex;
  flex-direction: column;
}

.frame-surface--frameless {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  gap: 0;
}

.frame-card--frameless {
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
}

.frame {
  flex: 1;
  min-height: 0;
  width: 100%;
  height: 100%;
  border: 0;
  display: block;
}
</style>
