import CircularProgress from '@mui/material/CircularProgress'

interface SpinnerProps {
  show: boolean
  zIndex?: 'z-[1]' | 'z-[3]'
}

export function Spinner({ show, zIndex = 'z-[1]' }: SpinnerProps) {
  if (!show) return null
  return (
    <div className={`fixed top-0 left-0 ${zIndex} w-full h-screen flex justify-center items-center`}>
      <CircularProgress size={100} thickness={4.4} aria-label="Loading" />
    </div>
  )
}
