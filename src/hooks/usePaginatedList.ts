import { useCallback, useState } from 'react'
import { readPagination } from '../api/client'
import { useApiGet } from './useApiGet'

const DEFAULT_RESULTS_PER_PAGE = 20
const NO_ITEMS: never[] = []

export function usePaginatedList<T>(resource: string, filters: Record<string, string>, errorMessage: string) {
  const [currentPage, setCurrentPage] = useState(1)
  const [resultsPerPage, setResultsPerPageState] = useState(DEFAULT_RESULTS_PER_PAGE)
  const [reloadKey, setReloadKey] = useState(0)

  const query = new URLSearchParams({
    ...filters,
    page: String(currentPage),
    per_page: String(resultsPerPage),
  }).toString()

  const { response, loading } = useApiGet<T[]>(`${resource}?${query}`, errorMessage, reloadKey)
  const { total, pages } = response ? readPagination(response.headers) : { total: 0, pages: 0 }

  const setResultsPerPage = useCallback((value: number) => {
    setCurrentPage(1)
    setResultsPerPageState(value)
  }, [])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  return {
    items: response?.data ?? (NO_ITEMS as T[]),
    total,
    pages,
    currentPage,
    resultsPerPage,
    loading,
    setPage: setCurrentPage,
    setResultsPerPage,
    reload,
  }
}
