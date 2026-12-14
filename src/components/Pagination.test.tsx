import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

type DataProps = Omit<Parameters<typeof Pagination>[0], 'onPageChange' | 'onResultsPerPageChange'>

function renderPagination(overrides: Partial<DataProps> = {}) {
  const props = {
    itemCount: 20,
    loading: false,
    currentPage: 1,
    pages: 5,
    resultsPerPage: 20,
    total: 90,
    onPageChange: vi.fn(),
    onResultsPerPageChange: vi.fn(),
    ...overrides,
  }
  render(<Pagination {...props} />)
  return props
}

describe('Pagination', () => {
  it('shows the current page and the results range', () => {
    renderPagination({ currentPage: 2 })

    expect(screen.getByText(/2 of 5/)).toBeInTheDocument()
    expect(screen.getByText(/21 - 40 of 90/)).toBeInTheDocument()
  })

  it('ends the range at the total on the last page', () => {
    renderPagination({ currentPage: 5 })

    expect(screen.getByText(/81 - 90 of 90/)).toBeInTheDocument()
  })

  it('disables first and previous on the first page', () => {
    renderPagination({ currentPage: 1 })

    expect(screen.getByRole('button', { name: 'First page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Next page' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Last page' })).toBeEnabled()
  })

  it('disables next and last on the last page', () => {
    renderPagination({ currentPage: 5 })

    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Last page' })).toBeDisabled()
  })

  it('requests the right page from each navigation button', async () => {
    const user = userEvent.setup()
    const { onPageChange } = renderPagination({ currentPage: 3 })

    await user.click(screen.getByRole('button', { name: 'Next page' }))
    await user.click(screen.getByRole('button', { name: 'Previous page' }))
    await user.click(screen.getByRole('button', { name: 'First page' }))
    await user.click(screen.getByRole('button', { name: 'Last page' }))

    expect(onPageChange.mock.calls).toEqual([[4], [2], [1], [5]])
  })

  it('changes the number of results per page', async () => {
    const user = userEvent.setup()
    const { onResultsPerPageChange } = renderPagination()

    await user.click(screen.getByRole('combobox'))
    await user.click(screen.getByRole('option', { name: '40' }))

    expect(onResultsPerPageChange).toHaveBeenCalledWith(40)
  })

  it('shows "No results found" when there are no items', () => {
    renderPagination({ itemCount: 0, total: 0, pages: 0 })

    expect(screen.getByText('No results found')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next page' })).not.toBeInTheDocument()
  })

  it('shows nothing while the first page is loading', () => {
    const { container } = render(
      <Pagination
        itemCount={0}
        loading
        currentPage={1}
        pages={0}
        resultsPerPage={20}
        total={0}
        onPageChange={vi.fn()}
        onResultsPerPageChange={vi.fn()}
      />,
    )

    expect(container).toBeEmptyDOMElement()
  })
})
