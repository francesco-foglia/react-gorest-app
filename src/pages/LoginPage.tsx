import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import Link from '@mui/material/Link'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router'
import { ApiError, api } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { Spinner } from '../components/Spinner'

export default function LoginPage() {
  const { isLoggedIn, login } = useAuth()
  const navigate = useNavigate()
  const [token, setToken] = useState('')
  const [hide, setHide] = useState(true)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  if (isLoggedIn) {
    return <Navigate to="/users" replace />
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!token) {
      setErrorMessage('Fill in the Token field')
      return
    }

    setLoading(true)
    sessionStorage.setItem('token', token.trim())

    try {
      await api.get('users')
      login()
      navigate('/users')
    } catch (error) {
      setErrorMessage(
        error instanceof ApiError && error.status === 401
          ? 'Invalid token. Log in again'
          : 'An error occurred while logging in',
      )
      sessionStorage.removeItem('token')
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen p-4 flex items-center justify-center">
      <Paper className="w-full max-w-md p-8">
        <Stack component="form" spacing={3} onSubmit={handleSubmit} noValidate>
          <div className="text-center">
            <Typography variant="h4" component="h1" gutterBottom>
              React Gorest App
            </Typography>
            <Typography variant="h6" component="h2">
              Login
            </Typography>
          </div>

          <Typography variant="body2" sx={{ textAlign: 'center' }}>
            Click{' '}
            <Link
              href="https://gorest.co.in/consumer/login"
              target="_blank"
              rel="noopener noreferrer nofollow"
            >
              here
            </Link>{' '}
            to get your access token
          </Typography>

          {errorMessage && token.trim() !== '' && <Alert severity="error">{errorMessage}</Alert>}

          <TextField
            label="Token"
            required
            type={hide ? 'password' : 'text'}
            value={token}
            onChange={(event) => setToken(event.target.value)}
            onClick={() => setErrorMessage('')}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label="Hide token" aria-pressed={hide} edge="end" onClick={() => setHide(!hide)}>
                      {hide ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" variant="contained" size="large" disabled={!token}>
            Login
          </Button>
        </Stack>
      </Paper>

      <Spinner show={loading} />
    </main>
  )
}
