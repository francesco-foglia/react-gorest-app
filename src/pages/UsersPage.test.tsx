import { render, screen, waitFor } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SnackbarProvider } from '../components/SnackbarProvider'
import UsersPage from './UsersPage'

function stubFetch(addUserResponse: Promise<Response>) {
  const fetchMock = vi.fn((_url: string, init?: RequestInit) =>
    init?.method === 'POST' ? addUserResponse : Promise.resolve(new Response('[]')),
  )
  vi.stubGlobal('fetch', fetchMock)
  return () => fetchMock.mock.calls.filter(([, init]) => init?.method === 'POST')
}

function renderUsers() {
  render(
    <SnackbarProvider>
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    </SnackbarProvider>,
  )
}

async function fillForm(user: UserEvent) {
  await user.type(screen.getByLabelText(/^Name/), 'Ada')
  await user.type(screen.getByLabelText(/^Email/), 'ada@example.com')
  await user.click(screen.getByRole('combobox', { name: /^Gender/ }))
  await user.click(await screen.findByRole('option', { name: 'Female' }))
  await user.click(screen.getByRole('combobox', { name: /^Status/ }))
  await user.click(await screen.findByRole('option', { name: 'Active' }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('UsersPage', () => {
  it('sends a single request when the add button is double-clicked', { timeout: 20_000 }, async () => {
    const user = userEvent.setup()
    let respond!: (response: Response) => void
    const postCalls = stubFetch(new Promise((resolve) => (respond = resolve)))
    renderUsers()
    await fillForm(user)

    await user.dblClick(screen.getByRole('button', { name: 'Add user' }))

    expect(postCalls()).toHaveLength(1)
    expect(screen.getByRole('button', { name: 'Add user' })).toBeDisabled()

    respond(new Response('{}', { status: 201 }))
    expect(await screen.findByText('User added successfully')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Name/)).toHaveValue('')
  })

  it('keeps the form and allows a retry when the user cannot be added', { timeout: 20_000 }, async () => {
    const user = userEvent.setup()
    stubFetch(
      Promise.resolve(
        new Response(JSON.stringify([{ field: 'email', message: 'has already been taken' }]), { status: 422 }),
      ),
    )
    renderUsers()
    await fillForm(user)

    await user.click(screen.getByRole('button', { name: 'Add user' }))

    expect(await screen.findByText('User Email has already been taken')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Name/)).toHaveValue('Ada')
    await waitFor(() => expect(screen.getByRole('button', { name: 'Add user' })).toBeEnabled())
  })
})
