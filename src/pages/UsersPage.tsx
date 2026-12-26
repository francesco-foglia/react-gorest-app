import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import IconButton from '@mui/material/IconButton'
import List from '@mui/material/List'
import ListItem from '@mui/material/ListItem'
import ListItemButton from '@mui/material/ListItemButton'
import ListItemText from '@mui/material/ListItemText'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, api } from '../api/client'
import type { ApiValidationError, NewUser, User } from '../api/types'
import { Pagination } from '../components/Pagination'
import { Search } from '../components/Search'
import { useSnackbar } from '../hooks/useSnackbar'
import { Spinner } from '../components/Spinner'
import { usePaginatedList } from '../hooks/usePaginatedList'
import { isValidEmail } from '../utils/validation'

type UserDraft = { [K in keyof NewUser]: NewUser[K] | '' }

const EMPTY_USER: UserDraft = { name: '', email: '', gender: '', status: '' }

function errorMessageForAddUser(error: unknown): string {
  if (error instanceof ApiError && Array.isArray(error.body)) {
    const [first] = error.body as ApiValidationError[]
    if (first?.message === 'has already been taken') {
      return `User Email ${first.message}`
    }
  }
  return 'Error adding user'
}

export default function UsersPage() {
  const { show } = useSnackbar()

  const [searchName, setSearchName] = useState('')
  const [searchEmail, setSearchEmail] = useState('')
  const [draft, setDraft] = useState<UserDraft>(EMPTY_USER)
  const [submitting, setSubmitting] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const users = usePaginatedList<User>(
    'users',
    { name: searchName.trim(), email: searchEmail.trim() },
    'Error getting users',
  )

  const emailInvalid = draft.email !== '' && !isValidEmail(draft.email)
  const isDraftValid =
    draft.name !== '' && draft.email !== '' && !emailInvalid && draft.gender !== '' && draft.status !== ''

  const handleSearchName = (value: string) => {
    setSearchName(value)
    users.setPage(1)
  }

  const handleSearchEmail = (value: string) => {
    setSearchEmail(value)
    users.setPage(1)
  }

  const handleAddUser = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!isDraftValid || submitting) return
    setSubmitting(true)
    try {
      await api.post<User>('users', draft)
      show('User added successfully')
      setDraft(EMPTY_USER)
      setSearchName('')
      setSearchEmail('')
      users.setPage(1)
      users.reload()
    } catch (error) {
      show(errorMessageForAddUser(error))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteUser = async (userId: number) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    setDeleting(true)
    try {
      await api.delete(`users/${userId}`)
      show('User deleted successfully')
      users.setPage(1)
      users.reload()
    } catch {
      show('Error deleting user')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <Container component="main" maxWidth="xl" className="py-8">
      <Typography variant="h4" component="h1" gutterBottom>
        Users
      </Typography>

      <Paper className="p-4 mb-8">
        <Typography variant="h6" component="h2" gutterBottom>
          Add User
        </Typography>
        <form
          onSubmit={handleAddUser}
          noValidate
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_2fr_1fr_1fr_auto] items-center gap-4"
        >
          <TextField
            label="Name"
            required
            value={draft.name}
            onChange={(event) => setDraft({ ...draft, name: event.target.value })}
          />
          <TextField
            label="Email"
            type="email"
            required
            error={emailInvalid}
            value={draft.email}
            onChange={(event) => setDraft({ ...draft, email: event.target.value })}
          />
          <TextField
            select
            label="Gender"
            required
            value={draft.gender}
            onChange={(event) => setDraft({ ...draft, gender: event.target.value as UserDraft['gender'] })}
          >
            <MenuItem value="">&nbsp;</MenuItem>
            <MenuItem value="male">Male</MenuItem>
            <MenuItem value="female">Female</MenuItem>
          </TextField>
          <TextField
            select
            label="Status"
            required
            value={draft.status}
            onChange={(event) => setDraft({ ...draft, status: event.target.value as UserDraft['status'] })}
          >
            <MenuItem value="">&nbsp;</MenuItem>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </TextField>
          <Button
            type="submit"
            variant="contained"
            startIcon={<AddIcon />}
            disabled={!isDraftValid || submitting}
            className="justify-self-start"
          >
            Add user
          </Button>
        </form>
      </Paper>

      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <Search label="Search for the user by name" value={searchName} onChange={handleSearchName} />
        <Search label="Search for the user by email" value={searchEmail} onChange={handleSearchEmail} />
      </div>

      <Pagination
        itemCount={users.items.length}
        loading={users.loading}
        currentPage={users.currentPage}
        pages={users.pages}
        resultsPerPage={users.resultsPerPage}
        total={users.total}
        onPageChange={users.setPage}
        onResultsPerPageChange={users.setResultsPerPage}
      />

      {users.items.length > 0 && (
        <Paper className="mt-4">
          <List disablePadding>
            {users.items.map((user, index) => (
              <ListItem
                key={user.id}
                disablePadding
                divider={index < users.items.length - 1}
                secondaryAction={
                  <IconButton
                    edge="end"
                    aria-label={`Delete ${user.name}`}
                    disabled={deleting}
                    onClick={() => handleDeleteUser(user.id)}
                  >
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemButton component={Link} to={`/users/${user.id}`}>
                  <ListItemText className="wrap-anywhere" primary={user.name} secondary={user.email} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Paper>
      )}

      <Spinner show={users.loading} />
    </Container>
  )
}
