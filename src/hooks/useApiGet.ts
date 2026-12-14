import { useEffect, useState } from 'react'
import { api, isAbortError, type ApiResponse } from '../api/client'
import { useSnackbar } from './useSnackbar'

interface Settled<T> {
  key: string | null
  response: ApiResponse<T> | null
}

/**
 * GETs `endpoint` whenever it (or `reloadKey`) changes, aborting the previous request.
 * The last successful response is kept while a new one is loading or after an error.
 */
export function useApiGet<T>(endpoint: string, errorMessage: string, reloadKey = 0) {
  const { show } = useSnackbar()
  const requestKey = `${endpoint}#${reloadKey}`
  const [settled, setSettled] = useState<Settled<T>>({ key: null, response: null })

  useEffect(() => {
    const controller = new AbortController()

    api
      .get<T>(endpoint, controller.signal)
      .then((response) => setSettled({ key: requestKey, response }))
      .catch((error: unknown) => {
        if (isAbortError(error)) return
        show(errorMessage)
        setSettled((previous) => ({ key: requestKey, response: previous.response }))
      })

    return () => controller.abort()
  }, [endpoint, requestKey, errorMessage, show])

  return { response: settled.response, loading: settled.key !== requestKey }
}
