
import { createContext, useContext } from 'react'

// These are the three appearance preferences supported by CarPool.
export type Theme = 'light' | 'dark' | 'system'

export type ThemeContextValue = {
  theme: Theme
  changeTheme: (newTheme: Theme) => void
}

// The provider supplies the active preference and the function to change it.
export const ThemeContext = createContext<ThemeContextValue | undefined>(
  undefined,
)

// Components use this hook to read and update the current theme.
export function useTheme() {
  const context = useContext(ThemeContext)

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }

  return context
}
