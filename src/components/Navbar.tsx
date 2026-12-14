import Button from '@mui/material/Button'
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { Spinner } from './Spinner'

const LOGOUT_DELAY_MS = 500

const ROUTES = [
  { path: '/users', title: 'Users' },
  { path: '/posts', title: 'Posts' },
]

const ACTIVE_LINK =
  '[&.active]:underline [&.active]:decoration-[#c2185b] [&.active]:decoration-[3px] [&.active]:underline-offset-[5px]'

export function Navbar() {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = () => {
    setLoggingOut(true)
    setTimeout(() => {
      logout()
      navigate('/login')
    }, LOGOUT_DELAY_MS)
  }

  return (
    <>
      <header className="w-full fixed top-0 left-0 z-[4] bg-[#202124] shadow-[0_1px_1px_rgba(255,255,255,0.15)]">
        <div className="2xl:container mx-auto">
          <nav className="py-3 px-[calc(5%-15px)]">
            <ul className="flex flex-wrap justify-start items-center tracking-[1px]">
              {ROUTES.map((route) => (
                <li key={route.path} className="mr-3">
                  <Button component={NavLink} to={route.path} color="inherit" className={ACTIVE_LINK}>
                    {route.title}
                  </Button>
                </li>
              ))}
              <li>
                <Button color="inherit" onClick={handleLogout}>
                  Logout
                </Button>
              </li>
            </ul>
          </nav>
        </div>
      </header>

      <Spinner show={loggingOut} zIndex="z-[3]" />
    </>
  )
}
