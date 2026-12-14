import IconButton from '@mui/material/IconButton'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'

interface SearchProps {
  label: string
  value: string
  onChange: (value: string) => void
}

export function Search({ label, value, onChange }: SearchProps) {
  return (
    <div>
      <TextField
        className="w-full max-w-[500px]"
        label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        slotProps={{
          input: {
            endAdornment: value ? (
              <InputAdornment position="end">
                <IconButton aria-label="Clear" size="small" onClick={() => onChange('')}>
                  <small>&#x2715;</small>
                </IconButton>
              </InputAdornment>
            ) : null,
          },
        }}
      />
    </div>
  )
}
