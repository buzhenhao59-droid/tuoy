export function getApiBaseUrl() {
  // Default to relative path so Vite proxy / reverse-proxy can handle it
  return String(import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
}

export function getAccessToken() {
  try {
    return localStorage.getItem('access_token') || ''
  } catch {
    return ''
  }
}

function clearAuthStorage() {
  try {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user_profile')
  } catch {}
}

function redirectToLogins() {
  if (typeof window === 'undefined') return
  try {
    const currentPath = window.location.pathname + window.location.search + window.location.hash
    if (window.location.pathname === '/logins' || window.location.pathname === '/login') return
    const url = new URL('/logins', window.location.origin)
    url.searchParams.set('redirect', currentPath)
    window.location.replace(url.toString())
  } catch {}
}

function buildHeaders(extra?: Record<string, string>) {
  const token = getAccessToken()
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...extra
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }
  return headers
}

const API_BASE_URL = getApiBaseUrl()

export async function request<T>(path: string, params?: object): Promise<T> {
  const url = new URL(`${API_BASE_URL}${path}`)
  const token = getAccessToken()
  if (token) {
    url.searchParams.set('token', token)
  }

  if (params) {
    Object.entries(params as Record<string, unknown>).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    })
  }

  const response = await fetch(url.toString(), { headers: buildHeaders() })

  const contentType = response.headers.get('content-type') || ''
  const isJson = contentType.includes('application/json')

  if (!response.ok) {
    if (response.status === 401) {
      clearAuthStorage()
      redirectToLogins()
    }
    const payload = isJson ? await response.json().catch(() => ({})) : await response.text().catch(() => '')
    const message = isJson ? (payload as any)?.message : ''
    throw new Error(message || `Request failed with status ${response.status}`)
  }

  if (!isJson) {
    const text = await response.text().catch(() => '')
    throw new Error(`Unexpected response (not JSON): ${text.slice(0, 120)}`)
  }

  return response.json() as Promise<T>
}
