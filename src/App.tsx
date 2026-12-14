import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { Spinner } from './components/Spinner'

const UsersPage = lazy(() => import('./pages/UsersPage'))

export default function App() {
  return (
    <Suspense fallback={<Spinner show />}>
      <Routes>
        <Route path="/users" element={<UsersPage />} />
        <Route path="*" element={<Navigate to="/users" replace />} />
      </Routes>
    </Suspense>
  )
}
