import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import TextField from '@mui/material/TextField'
import { useId, useState, type FormEvent } from 'react'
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
  const genderLabelId = useId()
  const statusLabelId = useId()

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
    <div className="2xl:container mx-auto">
      <div className="w-full min-h-[calc(100vh-60px)] mt-[60px] pt-12 pb-6 px-[5%] relative">
        <h1>Users</h1>

        <div className="my-10 max-w-[1000px]">
          <small>Add User</small>
          <form onSubmit={handleAddUser} noValidate className="flex flex-wrap items-end gap-y-2">
            <TextField
              className="w-full max-w-[250px] mr-2"
              label="Name"
              required
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />

            <TextField
              className="w-full max-w-[250px] mr-2"
              label="Email"
              type="email"
              required
              error={emailInvalid}
              value={draft.email}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            />

            <FormControl className="w-[180px] mr-2" required>
              <InputLabel id={genderLabelId}>Gender</InputLabel>
              <Select
                labelId={genderLabelId}
                value={draft.gender}
                onChange={(event) => setDraft({ ...draft, gender: event.target.value as UserDraft['gender'] })}
              >
                <MenuItem value="">&nbsp;</MenuItem>
                <MenuItem value="male">Male</MenuItem>
                <MenuItem value="female">Female</MenuItem>
              </Select>
            </FormControl>

            <FormControl className="w-[180px]" required>
              <InputLabel id={statusLabelId}>Status</InputLabel>
              <Select
                labelId={statusLabelId}
                value={draft.status}
                onChange={(event) => setDraft({ ...draft, status: event.target.value as UserDraft['status'] })}
              >
                <MenuItem value="">&nbsp;</MenuItem>
                <MenuItem value="active">Active</MenuItem>
                <MenuItem value="inactive">Inactive</MenuItem>
              </Select>
            </FormControl>

            <span className="mr-4"></span>
            <Button
              type="submit"
              variant="contained"
              aria-label="Add user"
              disabled={!isDraftValid || submitting}
              className="mb-3.5"
            >
              <AddIcon />
            </Button>
          </form>
        </div>

        <div className="flex flex-wrap justify-start items-start">
          <div className="w-full lg:w-1/2 max-w-[580px] py-4 pr-8">
            <Search label="Search for the user by name" value={searchName} onChange={handleSearchName} />
            <Search label="Search for the user by email" value={searchEmail} onChange={handleSearchEmail} />
          </div>

          <div className="w-full lg:w-1/2 max-w-[580px] py-4">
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
          </div>
        </div>

        {users.items.length > 0 && (
          <div className="mt-10">
            <ul>
              {users.items.map((user) => (
                <li key={user.id} className="mb-6 flex justify-start items-center">
                  <div className="flex">
                    <div className="m-auto mr-4 mb-[12px]">
                      <Button
                        variant="contained"
                        color="inherit"
                        aria-label={`Delete ${user.name}`}
                        disabled={deleting}
                        onClick={() => handleDeleteUser(user.id)}
                      >
                        <DeleteIcon />
                      </Button>
                    </div>
                  </div>
                  <div className="whitespace-break-spaces">
                    <Link to={`/users/${user.id}`} className="flex flex-wrap hover:underline underline-offset-2">
                      <p className="flex">
                        <span className="text-[#c2185b]">Name: </span>
                        <span className="break-all">{user.name} &nbsp; &nbsp;</span>
                      </p>
                      <p className="flex">
                        <span className="text-[#c2185b]">Email: </span>
                        <span className="break-all">{user.email}</span>
                      </p>
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        <Spinner show={users.loading} />
      </div>
    </div>
  )
}
