import { request } from './http'
import type { DashboardOverviewResponse } from '@/types/api'

export function fetchDashboardOverview() {
  return request<DashboardOverviewResponse>('/dashboard/overview/')
}
