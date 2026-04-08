import { request } from './http'
import type { CollectionDetailResponse, CollectionListResponse } from '@/types/api'

export interface CollectionQuery {
  platform?: string
  status?: string
  keyword?: string
}

export function fetchCollectionTasks(params?: CollectionQuery) {
  return request<CollectionListResponse>('/collections/tasks/', params)
}

export function fetchCollectionDetail(id: string) {
  const pk = id.replace('P-', '')
  return request<CollectionDetailResponse>(`/collections/tasks/${Number(pk)}/`)
}
