import { getAccessToken, getApiBaseUrl, request } from './http'

type ApiResp<T> = { code: number; data: T; message: string }

function unwrap<T>(resp: ApiResp<T>): T {
  return (resp as any)?.data as T
}

function buildAuthHeaders(extra?: Record<string, string>) {
  const token = getAccessToken()
  return {
    Accept: 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(extra ?? {})
  }
}

async function apiFetchJson<T>(path: string, init: RequestInit): Promise<T> {
  const base = getApiBaseUrl()
  const url = new URL(`${base}${path}`)
  const token = getAccessToken()
  if (token) {
    url.searchParams.set('token', token)
  }
  const resp = await fetch(url.toString(), init)
  const payload = (await resp.json().catch(() => ({}))) as any
  if (!resp.ok) throw new Error(payload?.message || `Request failed with status ${resp.status}`)
  return payload as T
}

export type StarTag = {
  id: string
  tag_key: string
  display_name: string
  language_code: string
  created_at: string
}

export type InfluencerMetrics30D = {
  platform: string
  follower_count_latest?: number
  follower_growth_rate_30d?: number
  engagement_rate_avg_30d?: number
  active_score_30d?: number
  follower_conversion_rate_30d?: number
  employment_value_score_30d?: number
  computed_at?: string
}

export type Influencer = {
  id: string
  username: string
  display_name: string
  avatar_url: string
  bio_text: string
  country_codes: string[]
  language_codes: string[]
  categories: string[]
  quote_min_usd?: number
  quote_max_usd?: number
  follower_quality_score?: number
  tags: StarTag[]
  metrics_30d_latest?: InfluencerMetrics30D
}

export type Project = {
  id: string
  name: string
  description: string
  status: string
  created_at: string
  updated_at: string
}

export async function listTags() {
  const resp = await request<ApiResp<{ items: StarTag[] }>>('/starselect/tags/')
  return unwrap(resp).items || []
}

export async function createTag(payload: { tag_key: string; display_name: string; language_code?: string }) {
  const data = await apiFetchJson<ApiResp<StarTag>>(`/starselect/tags/`, {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload)
  })
  return unwrap(data)
}

export async function deleteTag(id: string) {
  await apiFetchJson<ApiResp<any>>(`/starselect/tags/${id}/`, {
    method: 'DELETE',
    headers: buildAuthHeaders()
  })
}

export async function searchInfluencers(params: {
  keyword?: string
  page?: number
  page_size?: number
  tagIds?: string[]
  countries?: string[]
  languages?: string[]
  platforms?: string[]
  categories?: string[]
  minFollowers?: number
  maxFollowers?: number
  minEngagementRate?: number
  maxEngagementRate?: number
  minGrowthRate?: number
  maxGrowthRate?: number
  minQuote?: number
  maxQuote?: number
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}) {
  const resp = await request<ApiResp<{ items: Influencer[]; count: number; page: number; page_size: number }>>(
    '/starselect/influencers/search/',
    {
      ...params,
      tagIds: params.tagIds?.join(',') || '',
      countries: params.countries?.join(',') || '',
      languages: params.languages?.join(',') || '',
      platforms: params.platforms?.join(',') || '',
      categories: params.categories?.join(',') || ''
    }
  )
  return unwrap(resp)
}

export async function searchShopInfluencers(params: {
  keyword?: string
  page?: number
  page_size?: number
  minFollowers?: number
  maxFollowers?: number
  platforms?: string[]
}) {
  const resp = await request<ApiResp<{ items: Influencer[]; count: number; page: number; page_size: number }>>(
    '/starselect/influencers/shop/search/',
    {
      ...params,
      platforms: params.platforms?.join(',') || ''
    }
  )
  return unwrap(resp)
}

export async function getInfluencer(id: string) {
  const resp = await request<ApiResp<Influencer>>(`/starselect/influencers/${id}/`)
  return unwrap(resp)
}

export async function listProjects(params?: { page?: number; page_size?: number }) {
  const resp = await request<ApiResp<any>>('/starselect/projects/', params)
  return unwrap(resp)
}

export async function createProject(payload: { name: string; description?: string }) {
  const data = await apiFetchJson<ApiResp<Project>>(`/starselect/projects/`, {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload)
  })
  return unwrap(data)
}

export async function addInfluencerToProject(projectId: string, influencerId: string, note?: string) {
  const data = await apiFetchJson<ApiResp<any>>(`/starselect/projects/${projectId}/add_influencer/`, {
    method: 'POST',
    headers: buildAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ influencer_id: influencerId, note: note || '' })
  })
  return unwrap(data)
}

export async function listProjectInfluencers(projectId: string) {
  const resp = await request<ApiResp<{ items: any[] }>>(`/starselect/projects/${projectId}/influencers/`)
  return unwrap(resp)
}

export function exportProjectCsvUrl(projectId: string) {
  const base = getApiBaseUrl()
  const url = new URL(`${base}/starselect/projects/${projectId}/export_csv/`)
  const token = getAccessToken()
  if (token) url.searchParams.set('token', token)
  return url.toString()
}
