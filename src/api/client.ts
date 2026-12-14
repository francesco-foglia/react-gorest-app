export const API_URL = 'https://gorest.co.in/public/v2'

export class ApiError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, body: unknown) {
    super(`Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.body = body
  }
}

export interface ApiResponse<T> {
  data: T
  headers: Headers
}

export interface PaginationInfo {
  total: number
  pages: number
  page: number
  limit: number
}

async function parseBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function request<T>(
  method: string,
  endpoint: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<ApiResponse<T>> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${sessionStorage.getItem('token')}`,
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  const response = await fetch(`${API_URL}/${endpoint}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  })

  const data = await parseBody(response)
  if (!response.ok) {
    throw new ApiError(response.status, data)
  }
  return { data: data as T, headers: response.headers }
}

export const api = {
  get<T>(endpoint: string, signal?: AbortSignal) {
    return request<T>('GET', endpoint, undefined, signal)
  },
  async post<T>(endpoint: string, data: unknown) {
    return (await request<T>('POST', endpoint, data)).data
  },
  async put<T>(endpoint: string, data: unknown) {
    return (await request<T>('PUT', endpoint, data)).data
  },
  async delete<T>(endpoint: string) {
    return (await request<T>('DELETE', endpoint)).data
  },
}

export function readPagination(headers: Headers): PaginationInfo {
  const read = (name: string) => Number(headers.get(name) ?? 0)
  return {
    total: read('X-Pagination-Total'),
    pages: read('X-Pagination-Pages'),
    page: read('X-Pagination-Page'),
    limit: read('X-Pagination-Limit'),
  }
}

export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === 'AbortError'
}
