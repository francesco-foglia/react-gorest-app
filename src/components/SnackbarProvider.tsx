import CloseIcon from '@mui/icons-material/Close'
import IconButton from '@mui/material/IconButton'
import Snackbar from '@mui/material/Snackbar'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { SnackbarContext } from '../hooks/useSnackbar'

interface SnackbarState {
  key: number
  message: string
}

// No autoHideDuration: the snackbar stays open until dismissed or replaced.
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [snackbar, setSnackbar] = useState<SnackbarState | null>(null)

  const show = useCallback((message: string) => {
    setSnackbar({ key: Date.now(), message })
  }, [])

  const value = useMemo(() => ({ show }), [show])

  return (
    <SnackbarContext.Provider value={value}>
      {children}
      <Snackbar
        key={snackbar?.key}
        open={snackbar !== null}
        message={snackbar?.message}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        action={
          <IconButton size="small" color="inherit" aria-label="Close" onClick={() => setSnackbar(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        }
      />
    </SnackbarContext.Provider>
  )
}
