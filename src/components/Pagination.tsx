import ChevronLeftIcon from '@mui/icons-material/ChevronLeft'
import ChevronRightIcon from '@mui/icons-material/ChevronRight'
import FirstPageIcon from '@mui/icons-material/FirstPage'
import LastPageIcon from '@mui/icons-material/LastPage'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'

const RESULTS_PER_PAGE_OPTIONS = [20, 40, 60, 80, 100]

interface PaginationProps {
  itemCount: number
  loading: boolean
  currentPage: number
  pages: number
  resultsPerPage: number
  total: number
  onPageChange: (page: number) => void
  onResultsPerPageChange: (resultsPerPage: number) => void
}

function paginationResults(currentPage: number, pages: number, resultsPerPage: number, total: number) {
  const first = currentPage === 1 ? 1 : (currentPage - 1) * resultsPerPage + 1
  const last = currentPage !== pages ? currentPage * resultsPerPage : total
  return `${first} - ${last} of ${total}`
}

export function Pagination({
  itemCount,
  loading,
  currentPage,
  pages,
  resultsPerPage,
  total,
  onPageChange,
  onResultsPerPageChange,
}: PaginationProps) {
  if (itemCount === 0) {
    return loading ? null : <Typography>No results found</Typography>
  }

  const isFirst = currentPage === 1
  const isLast = currentPage === pages

  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
      <TextField
        select
        size="small"
        className="w-36"
        label="Items per page"
        value={resultsPerPage}
        onChange={(event) => onResultsPerPageChange(Number(event.target.value))}
      >
        {RESULTS_PER_PAGE_OPTIONS.map((value) => (
          <MenuItem key={value} value={value}>
            {value}
          </MenuItem>
        ))}
      </TextField>

      <div>
        <Typography variant="body2">
          Page: {currentPage} of {pages}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Results: {paginationResults(currentPage, pages, resultsPerPage, total)}
        </Typography>
      </div>

      <div className="flex">
        <IconButton aria-label="First page" disabled={isFirst} onClick={() => onPageChange(1)}>
          <FirstPageIcon />
        </IconButton>
        <IconButton
          aria-label="Previous page"
          disabled={isFirst}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        >
          <ChevronLeftIcon />
        </IconButton>
        <IconButton
          aria-label="Next page"
          disabled={isLast}
          onClick={() => onPageChange(Math.min(pages, currentPage + 1))}
        >
          <ChevronRightIcon />
        </IconButton>
        <IconButton aria-label="Last page" disabled={isLast} onClick={() => onPageChange(pages)}>
          <LastPageIcon />
        </IconButton>
      </div>
    </div>
  )
}
