// Default to relative path so Vite proxy / reverse-proxy can handle it
const API_BASE_URL = String(import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')

type RequestOptions = RequestInit & {
  params?: Record<string, unknown>
}

async function parseResponse(response: Response) {
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`)
  }

  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    return response.json()
  }

  return response.blob()
}

const request = {
  async get(path: string, options: RequestOptions = {}) {
    const url = new URL(`${API_BASE_URL}${path}`)
    const { params, ...init } = options

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, String(value))
        }
      })
    }

    const response = await fetch(url.toString(), {
      method: 'GET',
      ...init
    })

    const data = await parseResponse(response)
    return { data }
  }
}

export default request
