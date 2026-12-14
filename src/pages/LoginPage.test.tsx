import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { API_URL } from '../api/client'
import { AuthProvider } from '../auth/AuthProvider'
import LoginPage from './LoginPage'

function stubFetch(status: number, body: unknown = []) {
  const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status }))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function renderLogin() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/users" element={<p>Users page</p>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('LoginPage', () => {
  it('keeps the login button disabled until a token is typed', async () => {
    const user = userEvent.setup()
    renderLogin()
    const loginButton = screen.getByRole('button', { name: 'Login' })

    expect(loginButton).toBeDisabled()
    await user.type(screen.getByLabelText(/^Token/), 'abc')
    expect(loginButton).toBeEnabled()
  })

  it('shows an error and forgets the token when it is rejected', async () => {
    const user = userEvent.setup()
    stubFetch(401, { message: 'Invalid token' })
    renderLogin()

    await user.type(screen.getByLabelText(/^Token/), 'wrong-token')
    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('Invalid token. Log in again')).toBeInTheDocument()
    expect(sessionStorage.getItem('token')).toBeNull()
    expect(sessionStorage.getItem('isLoggedIn')).toBeNull()
  })

  it('shows a generic error for other failures', async () => {
    const user = userEvent.setup()
    stubFetch(500)
    renderLogin()

    await user.type(screen.getByLabelText(/^Token/), 'some-token')
    await user.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('An error occurred while logging in')).toBeInTheDocument()
  })

  it('stores the trimmed token and navigates to /users without putting it in the URL', async () => {
    const user = userEvent.setup()
    const fetchMock = stubFetch(200)
    renderLogin()

    await user.type(screen.getByLabelText(/^Token/), '  good-token  {Enter}')

    expect(await screen.findByText('Users page')).toBeInTheDocument()
    expect(sessionStorage.getItem('token')).toBe('good-token')
    expect(sessionStorage.getItem('isLoggedIn')).toBe('true')
    expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/users`)
  })

  it('redirects to /users when already logged in', () => {
    sessionStorage.setItem('isLoggedIn', 'true')

    renderLogin()

    expect(screen.getByText('Users page')).toBeInTheDocument()
  })
})
