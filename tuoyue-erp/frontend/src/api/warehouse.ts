import { request, getAccessToken, getApiBaseUrl } from './http'

const INVENTORY_ROOT = `${getApiBaseUrl()}/warehouse_inventory`
const WAREHOUSE_ROOT = `${getApiBaseUrl()}/warehouse_warehouse`

function buildInventoryUrl(path: string) {
  return `${INVENTORY_ROOT}${path}`
}

function buildWarehouseUrl(path: string) {
  return `${WAREHOUSE_ROOT}${path}`
}

function buildAuthHeaders(extra?: Record<string, string>) {
  const token = getAccessToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra ?? {})
  }
}

function post<T>(path: string, body?: object): Promise<T> {
  return fetch(buildInventoryUrl(path), {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body ?? {})
  }).then(async (response) => {
    const contentType = response.headers.get('content-type') || ''
    const isJson = contentType.includes('application/json')
    const payload = isJson ? await response.json().catch(() => ({})) : await response.text().catch(() => '')
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    if (!isJson) {
      throw new Error(`Unexpected response (not JSON): ${String(payload).slice(0, 120)}`)
    }
    return ((payload as any).data ?? payload) as T
  })
}

function put<T>(path: string, body?: object): Promise<T> {
  return fetch(buildInventoryUrl(path), {
    method: 'PUT',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(body ?? {})
  }).then(async (response) => {
    const contentType = response.headers.get('content-type') || ''
    const isJson = contentType.includes('application/json')
    const payload = isJson ? await response.json().catch(() => ({})) : await response.text().catch(() => '')
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    if (!isJson) {
      throw new Error(`Unexpected response (not JSON): ${String(payload).slice(0, 120)}`)
    }
    return ((payload as any).data ?? payload) as T
  })
}

function del<T>(path: string): Promise<T> {
  return fetch(buildInventoryUrl(path), {
    method: 'DELETE',
    headers: buildAuthHeaders()
  }).then(async (response) => {
    const contentType = response.headers.get('content-type') || ''
    const isJson = contentType.includes('application/json')
    const payload = isJson ? await response.json().catch(() => ({})) : await response.text().catch(() => '')
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    if (!isJson) {
      throw new Error(`Unexpected response (not JSON): ${String(payload).slice(0, 120)}`)
    }
    return ((payload as any).data ?? payload) as T
  })
}

async function getWrapped<T>(path: string, params?: Record<string, unknown>) {
  const result = await request<{ data?: T }>(`/warehouse_inventory${path}`, params)
  return ((result as any)?.data?.data ?? (result as any)?.data ?? result) as T
}

async function download(path: string) {
  const response = await fetch(buildInventoryUrl(path), { headers: buildAuthHeaders() })
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }
  return response.blob()
}

export interface WarehouseItem {
  id: number
  code: string
  name: string
}

export interface LocationItem {
  id: number
  warehouse: number
  warehouse_name: string
  area: string
  shelf: string
  level: string
  code?: string
}

export interface StockItem {
  id?: number
  item?: number
  item_code: string
  item_name: string
  location?: number
  location_code?: string
  quantity: number
  updated_at?: string
}

export interface StockLedgerItem {
  id: number
  item_code: string
  item_name: string
  location_code?: string
  change_type: 'in' | 'out'
  quantity_before: number
  quantity_change: number
  quantity_after: number
  operator_name?: string
  created_at: string
}

export interface OrderLine {
  id?: number
  item: number
  item_code?: string
  item_name?: string
  location: number
  location_code?: string
  quantity: number
}

export interface InboundOrderItem {
  id: number
  order_no: string
  supplier: number
  supplier_name?: string
  status: string
  items: OrderLine[]
  creator_name?: string
  remark?: string
  created_at?: string
  approved_at?: string | null
}

export interface OutboundOrderItem {
  id: number
  order_no: string
  customer: string
  status: string
  items: OrderLine[]
  creator_name?: string
  remark?: string
  created_at?: string
  approved_at?: string | null
}

export interface OperationLogItem {
  id: number
  operator_name?: string
  action: string
  model_name: string
  description: string
  created_at: string
}

export interface PagedResult<T> {
  count: number
  results: T[]
}

export function getWarehouseList(params?: Record<string, unknown>) {
  return request<PagedResult<WarehouseItem>>('/warehouse_warehouse/warehouses/', params)
}

export function createWarehouse(payload: Partial<WarehouseItem>) {
  return fetch(buildWarehouseUrl('/warehouses/create/'), {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload ?? {})
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    return ((payload as any).data ?? payload) as WarehouseItem
  })
}

export function updateWarehouse(id: number, payload: Partial<WarehouseItem>) {
  return fetch(buildWarehouseUrl(`/warehouses/${id}/update/`), {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload ?? {})
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    return ((payload as any).data ?? payload) as WarehouseItem
  })
}

export function deleteWarehouse(id: number) {
  return fetch(buildWarehouseUrl(`/warehouses/${id}/delete/`), {
    method: 'DELETE',
    headers: buildAuthHeaders()
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    return ((payload as any).data ?? payload) as { message?: string }
  })
}

export function getLocationList(params?: Record<string, unknown>) {
  return request<PagedResult<LocationItem>>('/warehouse_warehouse/locations/', params)
}

export function createLocation(payload: Partial<LocationItem>) {
  return fetch(buildWarehouseUrl('/locations/create/'), {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload ?? {})
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    return ((payload as any).data ?? payload) as LocationItem
  })
}

export function updateLocation(id: number, payload: Partial<LocationItem>) {
  return fetch(buildWarehouseUrl(`/locations/${id}/update/`), {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload ?? {})
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    return ((payload as any).data ?? payload) as LocationItem
  })
}

export function deleteLocation(id: number) {
  return fetch(buildWarehouseUrl(`/locations/${id}/delete/`), {
    method: 'DELETE',
    headers: buildAuthHeaders()
  }).then(async (response) => {
    const payload = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((payload as any).message || `Request failed with status ${response.status}`)
    }
    return ((payload as any).data ?? payload) as { message?: string }
  })
}

export function getStockList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<StockItem>>('/stock/', params)
}

export function getStockListByItem() {
  return getWrapped<PagedResult<StockItem>>('/stock/', { aggregate: 'item' })
}

export function getLedgerList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<StockLedgerItem>>('/ledger/', params)
}

export function getInboundList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<InboundOrderItem>>('/inbound/', params)
}

export function getInboundDetail(id: number) {
  return getWrapped<InboundOrderItem>(`/inbound/${id}/`)
}

export function createInbound(payload: Partial<InboundOrderItem>) {
  return post<InboundOrderItem>('/inbound/', payload)
}

export function updateInbound(id: number, payload: Partial<InboundOrderItem>) {
  return put<InboundOrderItem>(`/inbound/${id}/`, payload)
}

export function deleteInbound(id: number) {
  return del<{ message?: string }>(`/inbound/${id}/`)
}

export function approveInbound(id: number) {
  return post<InboundOrderItem>(`/inbound/${id}/approve/`)
}

export function getOutboundList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<OutboundOrderItem>>('/outbound/', params)
}

export function getOutboundDetail(id: number) {
  return getWrapped<OutboundOrderItem>(`/outbound/${id}/`)
}

export function createOutbound(payload: Partial<OutboundOrderItem>) {
  return post<OutboundOrderItem>('/outbound/', payload)
}

export function updateOutbound(id: number, payload: Partial<OutboundOrderItem>) {
  return put<OutboundOrderItem>(`/outbound/${id}/`, payload)
}

export function deleteOutbound(id: number) {
  return del<{ message?: string }>(`/outbound/${id}/`)
}

export function approveOutbound(id: number) {
  return post<OutboundOrderItem>(`/outbound/${id}/approve/`)
}

export function getOperationLogs(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<OperationLogItem>>('/operation-logs/', params)
}

export function getSlowMoving(params?: Record<string, unknown>) {
  return getWrapped<{ results: any[]; months: number }>('/slow-moving/', params)
}

export function exportStock() {
  return download('/export/stock/')
}

export function exportInbound() {
  return download('/export/inbound/')
}

export function exportOutbound() {
  return download('/export/outbound/')
}
