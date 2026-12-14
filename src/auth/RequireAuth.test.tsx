import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from './AuthProvider'
import { RequireAuth } from './RequireAuth'

function renderProtectedRoute() {
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/users']}>
        <Routes>
          <Route path="/login" element={<p>Login page</p>} />
          <Route
            path="/users"
            element={
              <RequireAuth>
                <p>Users page</p>
              </RequireAuth>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  )
}

describe('RequireAuth', () => {
  it('redirects to /login when the user is not logged in', () => {
    renderProtectedRoute()

    expect(screen.getByText('Login page')).toBeInTheDocument()
    expect(screen.queryByText('Users page')).not.toBeInTheDocument()
  })

  it('renders the protected page when the session is logged in', () => {
    sessionStorage.setItem('isLoggedIn', 'true')

    renderProtectedRoute()

    expect(screen.getByText('Users page')).toBeInTheDocument()
  })
})
