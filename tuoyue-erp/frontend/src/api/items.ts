import { request, getAccessToken, getApiBaseUrl } from './http'

const API_ROOT = `${getApiBaseUrl()}/warehouse_items`

function buildUrl(path: string) {
  return `${API_ROOT}${path}`
}

function buildAuthHeaders(extra?: Record<string, string>) {
  const token = getAccessToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra ?? {})
  }
}

function del<T>(path: string): Promise<T> {
  return fetch(buildUrl(path), {
    method: 'DELETE',
    headers: buildAuthHeaders()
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
    return ((data as any).data ?? data) as T
  })
}

function post<T>(path: string, body?: object): Promise<T> {
  return fetch(buildUrl(path), {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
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
    return ((data as any).data ?? data) as T
  })
}

function put<T>(path: string, body?: object): Promise<T> {
  return fetch(buildUrl(path), {
    method: 'PUT',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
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
    return ((data as any).data ?? data) as T
  })
}

async function getWrapped<T>(path: string, params?: Record<string, unknown>) {
  const result = await request<{ data?: T }>(`/warehouse_items${path}`, params)
  return ((result as any)?.data?.data ?? (result as any)?.data ?? result) as T
}

export interface ItemItem {
  id: number
  code: string
  name: string
  spec?: string
  unit?: string
  category?: number | null
  category_name?: string
  default_supplier?: number | null
  default_supplier_name?: string
  min_stock?: number
}

export interface SupplierItem {
  id: number
  name: string
  contact?: string
  phone?: string
  address?: string
}

export interface CategoryItem {
  id: number
  name: string
  parent?: number | null
  order?: number
  children?: CategoryItem[]
}

export interface PagedResult<T> {
  count: number
  results: T[]
}

export function getItemList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<ItemItem>>('/', params)
}

export function getItemDetail(id: number | string) {
  return getWrapped<ItemItem>(`/${id}/`)
}

export function createItem(payload: Record<string, unknown>) {
  return post<ItemItem>('/', payload)
}

export function updateItem(id: number | string, payload: Record<string, unknown>) {
  return put<ItemItem>(`/${id}/`, payload)
}

export function deleteItem(id: number) {
  return del<{ message?: string }>(`/${id}/`)
}

export function getSupplierList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<SupplierItem>>('/suppliers/', params)
}

export function createSupplier(payload: Partial<SupplierItem>) {
  return post<SupplierItem>('/suppliers/', payload)
}

export function updateSupplier(id: number, payload: Partial<SupplierItem>) {
  return put<SupplierItem>(`/suppliers/${id}/`, payload)
}

export function deleteSupplier(id: number) {
  return del<{ message?: string }>(`/suppliers/${id}/`)
}

export function getCategoryTree() {
  return getWrapped<CategoryItem[]>('/categories/tree/')
}

export function getCategoryList(params?: Record<string, unknown>) {
  return getWrapped<PagedResult<CategoryItem>>('/categories/', params)
}

export function createCategory(payload: Partial<CategoryItem>) {
  return post<CategoryItem>('/categories/', payload)
}

export function updateCategory(id: number, payload: Partial<CategoryItem>) {
  return put<CategoryItem>(`/categories/${id}/`, payload)
}

export function deleteCategory(id: number) {
  return del<{ message?: string }>(`/categories/${id}/`)
}
