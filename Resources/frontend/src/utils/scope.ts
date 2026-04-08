export type Scope = { platformCode: string; shopId: string }

const STORAGE_KEY = 'resources_scope'

export function loadScope(): Scope {
  try {
    const url = new URL(window.location.href)
    const platformCode = String(url.searchParams.get('platform') || url.searchParams.get('platform_code') || '')
    const shopId = String(url.searchParams.get('shopId') || url.searchParams.get('shop_id') || '')
    if (platformCode || shopId) {
      const scope = { platformCode, shopId }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scope))
      return scope
    }
  } catch {}
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw) as Scope
  } catch {}
  return { platformCode: '', shopId: '' }
}

export function saveScope(scope: Scope) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scope))
  } catch {}
}

