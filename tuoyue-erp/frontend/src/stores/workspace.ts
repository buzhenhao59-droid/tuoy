import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export interface WorkspaceTab {
  path: string
  title: string
}

const defaultTabs: WorkspaceTab[] = [{ path: '/dashboard', title: '实时看板' }]

export const useWorkspaceStore = defineStore('workspace', () => {
  const tabs = ref<WorkspaceTab[]>([...defaultTabs])
  const activePath = ref('/dashboard')

  const hasTab = computed(() => (path: string) => tabs.value.some((tab) => tab.path === path))

  function openTab(tab: WorkspaceTab) {
    if (!hasTab.value(tab.path)) {
      tabs.value.push(tab)
    }
    activePath.value = tab.path
  }

  function removeTab(path: string) {
    if (tabs.value.length === 1) {
      activePath.value = tabs.value[0].path
      return
    }

    const index = tabs.value.findIndex((tab) => tab.path === path)
    if (index === -1) {
      return
    }

    const wasActive = activePath.value === path
    tabs.value.splice(index, 1)

    if (wasActive) {
      const fallback = tabs.value[index - 1] ?? tabs.value[index] ?? tabs.value[0]
      activePath.value = fallback.path
    }
  }

  function setActivePath(path: string) {
    activePath.value = path
  }

  return {
    tabs,
    activePath,
    openTab,
    removeTab,
    setActivePath
  }
})
