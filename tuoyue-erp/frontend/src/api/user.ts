import { request, getApiBaseUrl } from './http'

function post<T>(path: string, body?: object): Promise<T> {
  return fetch(`${getApiBaseUrl()}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body ?? {})
  }).then(async (response) => {
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((data as any).message || `Request failed with status ${response.status}`)
    }
    return data as T
  })
}

function del<T>(path: string): Promise<T> {
  return fetch(`${getApiBaseUrl()}${path}`, {
    method: 'DELETE'
  }).then(async (response) => {
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
      throw new Error((data as any).message || `Request failed with status ${response.status}`)
    }
    return data as T
  })
}

export interface UserItem {
  id: number
  username: string
  role: string
  phone?: string
  is_active: boolean
  date_joined?: string
}

export interface PagedResult<T> {
  count: number
  results: T[]
}

export function getUserList(params?: Record<string, unknown>) {
  return request<PagedResult<UserItem>>('/warehouse_users/', params)
}

export function createUser(payload: Record<string, unknown>) {
  return post<UserItem>('/warehouse_users/', payload)
}

export function updateUser(id: number, payload: Record<string, unknown>) {
  return post<UserItem>(`/warehouse_users/${id}/`, payload)
}

export function deleteUser(id: number) {
  return del<{ message?: string }>(`/warehouse_users/${id}/`)
}
