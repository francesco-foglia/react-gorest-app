import AppBar from '@mui/material/AppBar'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import Toolbar from '@mui/material/Toolbar'
import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { Spinner } from './Spinner'

const LOGOUT_DELAY_MS = 500

const ROUTES = [
  { path: '/users', title: 'Users' },
  { path: '/posts', title: 'Posts' },
]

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
      <AppBar position="sticky">
        <Container maxWidth="xl">
          <Toolbar component="nav" disableGutters>
            <ul className="flex grow items-center gap-2">
              {ROUTES.map((route) => (
                <li key={route.path}>
                  <Button
                    component={NavLink}
                    to={route.path}
                    color="inherit"
                    sx={{ '&.active': { bgcolor: 'action.selected' } }}
                  >
                    {route.title}
                  </Button>
                </li>
              ))}
              <li className="ml-auto">
                <Button color="inherit" onClick={handleLogout}>
                  Logout
                </Button>
              </li>
            </ul>
          </Toolbar>
        </Container>
      </AppBar>

      <Spinner show={loggingOut} zIndex="z-[3]" />
    </>
  )
}
