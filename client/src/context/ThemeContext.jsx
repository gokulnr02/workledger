import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { CssBaseline, ThemeProvider as MuiThemeProvider, createTheme } from '@mui/material'
import { useAuth } from './AuthContext'

const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const { theme } = useAuth()
  const [mode, setMode] = useState(() => localStorage.getItem('workledger-appearance') || 'light')
  useEffect(() => {
    if (!theme) return
    const root = document.documentElement
    root.style.setProperty('--menu-background', theme.menuBackground)
    root.style.setProperty('--menu-text', theme.menuText)
    root.style.setProperty('--header-background', theme.headerBackground)
    root.style.setProperty('--header-text', theme.headerText)
    root.style.setProperty('--primary-color', theme.primaryColor)
    root.style.setProperty('--secondary-color', theme.secondaryColor)
    root.style.setProperty('--page-background', theme.pageBackground)
    root.style.setProperty('--text-color', theme.textColor)
  }, [theme])

  useEffect(() => {
    localStorage.setItem('workledger-appearance', mode)
  }, [mode])

  const toggleMode = () => setMode((current) => current === 'light' ? 'dark' : 'light')

  const muiTheme = useMemo(() => createTheme({
    shape: { borderRadius: 12 },
    typography: {
      fontFamily: '"Inter", "Manrope", "Segoe UI", sans-serif',
      h1: { fontSize: 28, lineHeight: 1.15, letterSpacing: '-0.03em', fontWeight: 800 },
      h2: { fontSize: 20, lineHeight: 1.25, letterSpacing: '-0.02em', fontWeight: 800 },
      h3: { fontSize: 17, lineHeight: 1.35, fontWeight: 800 },
      body1: { fontSize: 14, lineHeight: 1.55 },
      body2: { fontSize: 13, lineHeight: 1.5 },
      button: { textTransform: 'none', fontWeight: 700 },
    },
    palette: {
      mode,
      primary: { main: theme?.primaryColor || '#4F46E5' },
      secondary: { main: theme?.secondaryColor || '#10B981' },
      background: {
        default: mode === 'dark' ? '#0B1120' : (theme?.pageBackground || '#F8FAFC'),
        paper: mode === 'dark' ? '#111827' : '#FFFFFF',
      },
      text: {
        primary: mode === 'dark' ? '#F8FAFC' : (theme?.textColor || '#0F172A'),
        secondary: mode === 'dark' ? '#94A3B8' : '#64748B',
      },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 10, boxShadow: 'none', '&:hover': { boxShadow: 'none' } },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: { border: '1px solid rgba(148,163,184,.16)', borderRadius: 14, boxShadow: '0 8px 28px rgba(15,23,42,.055)' },
        },
      },
      MuiTextField: {
        defaultProps: { size: 'small' },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': { borderRadius: 10 },
          },
        },
      },
    },
  }), [theme, mode])

  return (
    <ThemeContext.Provider value={{ mode, toggleMode }}>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    </ThemeContext.Provider>
  )
}

export function useAppearance() {
  return useContext(ThemeContext)
}
