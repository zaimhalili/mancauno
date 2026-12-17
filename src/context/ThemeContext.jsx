import { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContextValue'

function getSavedTheme() {
  try {
    return window.localStorage.getItem('mancauno-theme') === 'dark' ? 'dark' : 'light'
  } catch (error) {
    console.error('Could not read the saved theme preference.', error)
    return 'light'
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getSavedTheme)
  const [persistenceError, setPersistenceError] = useState('')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }, [theme])

  function updateTheme(nextTheme) {
    setTheme(nextTheme)
    setPersistenceError('')
    try {
      window.localStorage.setItem('mancauno-theme', nextTheme)
    } catch (error) {
      console.error('Could not save the theme preference.', error)
      setPersistenceError('Your theme changed for this session but could not be saved.')
    }
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme: updateTheme, persistenceError }}>
      {children}
    </ThemeContext.Provider>
  )
}
