export interface DashboardMetric {
  label: string
  value: string
  hint: string
}

export interface DashboardOverviewResponse {
  metrics: DashboardMetric[]
  trend: number[]
  todos: string[]
}

export interface CollectionTask {
  id: string
  platform: string
  keyword: string
  status: string
  collected: number
  pending: number
  updatedAt: string
}

export interface CollectionListResponse {
  summary: {
    all: number
    running: number
    pending_clean: number
    completed: number
  }
  items: CollectionTask[]
}

export interface CollectionDetailResponse {
  detail: {
    taskId: string
    platform: string
    keyword: string
    status: string
    collected: number
    pending: number
    startedAt: string | null
    finishedAt: string | null
    updatedAt: string
  }
  products: Array<{
    sourceProductId: string
    title: string
    platform: string
    price: string
    status: string
  }>
  logs: string[]
}

export interface OrderItem {
  orderNo: string
  platform: string
  shop: string
  status: string
  amount: string
  skuCount: number
  createdAt: string
}

export interface OrderListResponse {
  summary: {
    all: number
    waiting_assign: number
    waiting_ship: number
    abnormal: number
  }
  items: OrderItem[]
}

export interface OrderDetailResponse {
  detail: {
    orderNo: string
    platform: string
    shop: string
    status: string
    amount: string
    skuCount: number
    receiverName: string
    createdAt: string | null
    updatedAt: string
  }
  items: Array<{
    sku: string
    title: string
    qty: number
    amount: string
  }>
  timeline: string[]
}
