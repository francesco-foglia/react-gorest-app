import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Search } from './Search'

function ControlledSearch({ onChange }: { onChange: (value: string) => void }) {
  const [value, setValue] = useState('')
  return (
    <Search
      label="Search for the user by name"
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange(next)
      }}
    />
  )
}

describe('Search', () => {
  it('reports every change of the input', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ControlledSearch onChange={onChange} />)

    await user.type(screen.getByLabelText('Search for the user by name'), 'Jo')

    expect(onChange.mock.calls).toEqual([['J'], ['Jo']])
  })

  it('shows the clear button only when there is a value, and clears it', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    render(<ControlledSearch onChange={onChange} />)
    const input = screen.getByLabelText('Search for the user by name')

    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()

    await user.type(input, 'Jane')
    await user.click(screen.getByRole('button', { name: 'Clear' }))

    expect(onChange).toHaveBeenLastCalledWith('')
    expect(input).toHaveValue('')
    expect(screen.queryByRole('button', { name: 'Clear' })).not.toBeInTheDocument()
  })
})
