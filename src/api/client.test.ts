import { afterEach, describe, expect, it, vi } from 'vitest'
import { API_URL, ApiError, api, readPagination } from './client'

function stubFetch(status: number, body?: unknown, headers: Record<string, string> = {}) {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(body === undefined ? null : JSON.stringify(body), { status, headers }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('api client', () => {
  it('sends the session token as a Bearer token', async () => {
    sessionStorage.setItem('token', 'abc123')
    const fetchMock = stubFetch(200, [])

    await api.get('users')

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_URL}/users`,
      expect.objectContaining({ method: 'GET', headers: { Authorization: 'Bearer abc123' } }),
    )
  })

  it('returns the body and the response headers on GET', async () => {
    stubFetch(200, [{ id: 1 }], { 'X-Pagination-Total': '42' })

    const { data, headers } = await api.get<{ id: number }[]>('users')

    expect(data).toEqual([{ id: 1 }])
    expect(headers.get('X-Pagination-Total')).toBe('42')
  })

  it('sends JSON bodies on POST', async () => {
    const fetchMock = stubFetch(201, { id: 7, title: 'Hello' })

    const created = await api.post('users/1/posts', { title: 'Hello' })

    expect(created).toEqual({ id: 7, title: 'Hello' })
    const [, init] = fetchMock.mock.calls[0]
    expect(init.method).toBe('POST')
    expect(init.body).toBe(JSON.stringify({ title: 'Hello' }))
    expect(init.headers['Content-Type']).toBe('application/json')
  })

  it('handles empty 204 responses on DELETE', async () => {
    stubFetch(204)

    await expect(api.delete('users/1')).resolves.toBeNull()
  })

  it('throws an ApiError with status and body when the request fails', async () => {
    const errors = [{ field: 'email', message: 'has already been taken' }]
    stubFetch(422, errors)

    const failure = api.post('users', {})

    await expect(failure).rejects.toBeInstanceOf(ApiError)
    await expect(failure).rejects.toMatchObject({ status: 422, body: errors })
  })
})

describe('readPagination', () => {
  it('reads the X-Pagination headers as numbers', () => {
    const headers = new Headers({
      'X-Pagination-Total': '2966',
      'X-Pagination-Pages': '149',
      'X-Pagination-Page': '1',
      'X-Pagination-Limit': '20',
    })

    expect(readPagination(headers)).toEqual({ total: 2966, pages: 149, page: 1, limit: 20 })
  })

  it('defaults missing headers to zero', () => {
    expect(readPagination(new Headers())).toEqual({ total: 0, pages: 0, page: 0, limit: 0 })
  })
})
