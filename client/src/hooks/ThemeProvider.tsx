
import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ThemeContext } from './useTheme'
import type { Theme } from './useTheme'

// Read the saved preference; otherwise, follow the operating system.
function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'system'

  const savedTheme = window.localStorage.getItem('theme')

  return savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : 'system'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')

    // Resolve the selected preference and apply it to the entire application.
    const applyTheme = () => {
      const shouldUseDark =
        theme === 'dark' || (theme === 'system' && mediaQuery.matches)

      document.documentElement.classList.toggle('dark', shouldUseDark)
      document.documentElement.style.colorScheme = shouldUseDark ? 'dark' : 'light'
    }

    applyTheme()

    // Listen for operating-system changes only when System is selected.
    if (theme === 'system') {
      mediaQuery.addEventListener('change', applyTheme)

      return () => mediaQuery.removeEventListener('change', applyTheme)
    }
  }, [theme])

  const changeTheme = (newTheme: Theme) => {
    setTheme(newTheme)

    // Removing the saved preference allows the system setting to take over.
    if (newTheme === 'system') {
      window.localStorage.removeItem('theme')
    } else {
      window.localStorage.setItem('theme', newTheme)
    }
  }

  const value = useMemo(() => ({ theme, changeTheme }), [theme])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
