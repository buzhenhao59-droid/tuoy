import { request, getAccessToken, getApiBaseUrl } from './http'

export interface OrderCounts {
  pending: number
  to_print: number
  shipping: number
  shipped: number
  voided: number
  after_sale: number
}

function post<T>(path: string, body?: object): Promise<T> {
  const token = getAccessToken()
  return fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    },
    body: JSON.stringify(body ?? {})
  }).then(async (response) => {
    const contentType = response.headers.get('content-type') || ''
    const isJson = contentType.includes('application/json')
    const data = isJson ? await response.json().catch(() => ({})) : await response.text().catch(() => '')
    if (!response.ok) {
      throw new Error((data as any).message || `Request failed with status ${response.status}`)
    }
    if (!isJson) {
      throw new Error(`Unexpected response (not JSON): ${String(data).slice(0, 120)}`)
    }
    return data as T
  })
}

export function fetchMeta() {
  return request<{
    platforms: any[]
    shops: any[]
    logistics_channels: any[]
    print_templates: any[]
  }>('/orders/meta/')
}

export function fetchOrderCounts(params?: Record<string, unknown>) {
  return request<{ counts: OrderCounts }>('/orders/counts/', params)
}

export function fetchOrders(params?: Record<string, unknown>) {
  return request<{ total: number; items: any[] }>('/orders/list/', params)
}

export function fetchOrderDetail(id: number) {
  return request<{ item: any }>(`/orders/${id}/`)
}

export function updateOrder(id: number, payload: Record<string, unknown>) {
  return post<{ message: string }>(`/orders/${id}/update/`, payload)
}

export function orderAction(action: string, ids: number[], extra: Record<string, unknown> = {}) {
  return post<{ message: string; html?: string }>('/orders/action/', { action, ids, ...extra })
}

export function scanCode(code: string, markShipped: boolean) {
  return post<{ item: any; message?: string }>('/orders/scan/', { code, markShipped })
}

export function listShops() {
  return request<{ items: any[] }>('/orders/shops/')
}

export function createShop(payload: Record<string, unknown>) {
  return post<{ message: string; item: any }>('/orders/shops/create/', payload)
}

export function updateShop(id: number, payload: Record<string, unknown>) {
  return post<{ message: string; item: any }>(`/orders/shops/${id}/update/`, payload)
}

export function deleteShop(id: number) {
  return post<{ message: string }>(`/orders/shops/${id}/delete/`)
}

export function listLogisticsChannels() {
  return request<{ items: any[] }>('/orders/logistics-channels/')
}

export function createLogisticsChannel(payload: Record<string, unknown>) {
  return post<{ message: string; item: any }>('/orders/logistics-channels/create/', payload)
}

export function updateLogisticsChannel(id: number, payload: Record<string, unknown>) {
  return post<{ message: string; item: any }>(`/orders/logistics-channels/${id}/update/`, payload)
}

export function deleteLogisticsChannel(id: number) {
  return post<{ message: string }>(`/orders/logistics-channels/${id}/delete/`)
}

export function listPrintTemplates() {
  return request<{ items: any[] }>('/orders/print-templates/')
}

export function createPrintTemplate(payload: Record<string, unknown>) {
  return post<{ message: string; item: any }>('/orders/print-templates/create/', payload)
}

export function updatePrintTemplate(id: number, payload: Record<string, unknown>) {
  return post<{ message: string; item: any }>(`/orders/print-templates/${id}/update/`, payload)
}

export function deletePrintTemplate(id: number) {
  return post<{ message: string }>(`/orders/print-templates/${id}/delete/`)
}
