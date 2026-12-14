import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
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
    <div className="w-full h-screen py-12 px-[5%] flex flex-col relative">
      <div className="w-full m-auto mb-0 flex flex-col justify-center items-center">
        <h1 className="mb-[50px]">React Gorest App</h1>
        <h2 className="mb-[50px]">Login</h2>
        <p className="mb-[50px]">
          Click{' '}
          <a
            href="https://gorest.co.in/consumer/login"
            target="_blank"
            rel="noopener noreferrer nofollow"
            className="text-[#c2185b] hover:underline"
          >
            here
          </a>{' '}
          to get your access token
        </p>
        {errorMessage && token.trim() !== '' && <p className="mb-[50px] text-[#f44336]">{errorMessage}</p>}
      </div>

      <div className="w-full m-auto mt-0 text-center">
        <form onSubmit={handleSubmit} noValidate>
          <TextField
            className="w-full max-w-[550px]"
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
                    <IconButton aria-label="Hide token" aria-pressed={hide} onClick={() => setHide(!hide)}>
                      {hide ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" variant="contained" disabled={!token} className="block mx-auto mt-[50px]">
            Login
          </Button>
        </form>
      </div>

      <Spinner show={loading} />
    </div>
  )
}
