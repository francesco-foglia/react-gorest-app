import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(() => sessionStorage.getItem('isLoggedIn') === 'true')

  const login = useCallback(() => {
    sessionStorage.setItem('isLoggedIn', 'true')
    setIsLoggedIn(true)
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem('isLoggedIn')
    sessionStorage.removeItem('token')
    setIsLoggedIn(false)
  }, [])

  const value = useMemo(() => ({ isLoggedIn, login, logout }), [isLoggedIn, login, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
