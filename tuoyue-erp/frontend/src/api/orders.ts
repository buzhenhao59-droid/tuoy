import { request } from './http'
import type { OrderDetailResponse, OrderListResponse } from '@/types/api'

export interface OrderQuery {
  platform?: string
  status?: string
  keyword?: string
}

export function fetchOrders(params?: OrderQuery) {
  return request<OrderListResponse>('/orders/list/', params)
}

export function fetchOrderDetail(orderNo: string) {
  return request<OrderDetailResponse>(`/orders/list/${orderNo}/`)
}
