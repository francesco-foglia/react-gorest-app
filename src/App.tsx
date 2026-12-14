import { lazy, Suspense } from 'react'
import { Navigate, Outlet, Route, Routes } from 'react-router'
import { RequireAuth } from './auth/RequireAuth'
import { Navbar } from './components/Navbar'
import { Spinner } from './components/Spinner'

const LoginPage = lazy(() => import('./pages/LoginPage'))
const UsersPage = lazy(() => import('./pages/UsersPage'))
const UserPage = lazy(() => import('./pages/UserPage'))
const PostsPage = lazy(() => import('./pages/PostsPage'))

function AuthenticatedLayout() {
  return (
    <RequireAuth>
      <Navbar />
      <Suspense fallback={<Spinner show />}>
        <Outlet />
      </Suspense>
    </RequireAuth>
  )
}

export default function App() {
  return (
    <Suspense fallback={<Spinner show />}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<AuthenticatedLayout />}>
          <Route path="/users" element={<UsersPage />} />
          <Route path="/users/:id" element={<UserPage />} />
          <Route path="/posts" element={<PostsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/users" replace />} />
      </Routes>
    </Suspense>
  )
}
