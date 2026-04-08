import { request, getApiBaseUrl } from './http'

export interface CapturePlatformGroup {
  key: string
  label: string
}

export interface CapturePlatform {
  code: string
  name: string
  group: string
  category: string
  iconText: string
  authorized: boolean
  status: string
}

export interface CaptureTaskResult {
  id: number
  raw_url: string
  custom_title: string
  platform: string
  mode: string
  status: string
  status_label: string
  product_id: string
  progress: number
  error_message: string
  created_at: string
}

export interface CapturePlatformsResponse {
  groups: CapturePlatformGroup[]
  platforms: CapturePlatform[]
}

export interface CaptureSubmitPayload {
  items: Array<{ line: string; platform: string }>
  mode: 'claim' | 'publish'
  target_platform: string
  auto_claim: boolean
  respect_protocol: boolean
  capture_type?: 'link' | 'import' | 'keyword' | 'store'
  keywords?: string[]
  keyword_platform?: string
  keyword_limit?: number
  sort_type?: string
  stores?: string[]
  store_scope?: string
  store_limit?: number
}

export interface CaptureSubmitResponse {
  message: string
  created_count: number
  invalid_lines: string[]
  tasks: CaptureTaskResult[]
}

export interface CaptureProgressResponse {
  summary: {
    total: number
    active: number
    success: number
    failed: number
  }
  items: CaptureTaskResult[]
}

export function fetchCapturePlatforms() {
  return request<CapturePlatformsResponse>('/collections/capture/platforms/')
}

export async function submitCapture(payload: CaptureSubmitPayload) {
  const response = await fetch(`${getApiBaseUrl()}/collections/capture/submit/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`)
  }

  return data as CaptureSubmitResponse
}

export function fetchCaptureProgress(params?: Record<string, string>) {
  return request<CaptureProgressResponse>('/collections/capture/progress/', params)
}
