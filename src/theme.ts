import { createTheme } from '@mui/material/styles'

export const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#c2185b' },
    secondary: { main: '#607d8b' },
    error: { main: '#f44336' },
    background: { default: '#292A2D', paper: '#424242' },
  },
  typography: {
    fontFamily: 'Roboto, "Helvetica Neue", sans-serif',
    button: { textTransform: 'none', letterSpacing: 'inherit', fontSize: 14, fontWeight: 500 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: 'none' },
      },
    },
    // The field geometry that mimics Angular Material's legacy form fields lives in index.css.
    MuiTextField: {
      defaultProps: { variant: 'standard' },
    },
    MuiFormControl: {
      defaultProps: { variant: 'standard' },
    },
    MuiButton: {
      styleOverrides: {
        root: { minWidth: 64 },
      },
    },
  },
})
