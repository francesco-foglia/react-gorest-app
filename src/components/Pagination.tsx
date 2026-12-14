import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import FirstPageIcon from '@mui/icons-material/FirstPage'
import LastPageIcon from '@mui/icons-material/LastPage'
import Button from '@mui/material/Button'
import FormControl from '@mui/material/FormControl'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import { useId } from 'react'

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
  const labelId = useId()

  if (itemCount === 0) {
    return loading ? null : (
      <div className="mt-5">
        <p>No results found</p>
      </div>
    )
  }

  const isFirst = currentPage === 1
  const isLast = currentPage === pages

  return (
    <>
      <div className="flex flex-col sm:flex-row justify-start items-start">
        <div className="mr-8 mb-4">
          <FormControl className="w-[180px]">
            <InputLabel id={labelId}>Items per page:</InputLabel>
            <Select
              labelId={labelId}
              value={resultsPerPage}
              onChange={(event) => onResultsPerPageChange(Number(event.target.value))}
            >
              {RESULTS_PER_PAGE_OPTIONS.map((value) => (
                <MenuItem key={value} value={value}>
                  {value}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>

        <div className="mr-4 mb-4">
          <p>
            <span className="text-[#c2185b]">Page:</span> {currentPage} of {pages}
          </p>
          <div className="mb-2"></div>
          <p>
            <span className="text-[#c2185b]">Results:</span> {paginationResults(currentPage, pages, resultsPerPage, total)}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap justify-start items-start">
        <div className="w-[180px] mr-8 mb-4">
          <Button variant="contained" aria-label="First page" disabled={isFirst} onClick={() => onPageChange(1)}>
            <FirstPageIcon />
          </Button>
          <span className="mr-4"></span>
          <Button variant="contained" aria-label="Last page" disabled={isLast} onClick={() => onPageChange(pages)}>
            <LastPageIcon />
          </Button>
        </div>

        <div className="mr-4 mb-4">
          <Button
            variant="contained"
            aria-label="Previous page"
            disabled={isFirst}
            onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          >
            <ArrowBackIcon />
          </Button>
          <span className="mr-4"></span>
          <Button
            variant="contained"
            aria-label="Next page"
            disabled={isLast}
            onClick={() => onPageChange(Math.min(pages, currentPage + 1))}
          >
            <ArrowForwardIcon />
          </Button>
        </div>
      </div>
    </>
  )
}
