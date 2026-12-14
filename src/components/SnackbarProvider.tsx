import Button from '@mui/material/Button'
import Snackbar from '@mui/material/Snackbar'
import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { SnackbarContext } from '../hooks/useSnackbar'

interface SnackbarState {
  key: number
  message: string
}

// Like Angular Material's default, the snackbar stays open until dismissed or replaced.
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
        slotProps={{ content: { sx: { backgroundColor: '#424242', color: 'white' } } }}
        action={
          <Button size="small" onClick={() => setSnackbar(null)} aria-label="Close" sx={{ fontSize: 12 }}>
            ❌
          </Button>
        }
      />
    </SnackbarContext.Provider>
  )
}
