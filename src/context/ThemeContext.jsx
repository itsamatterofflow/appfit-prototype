/**
 * ThemeContext: light/dark mode.
 * Follows the OS setting until the user picks one; the choice is saved in localStorage.
 * The attribute is first set by the inline script in index.html (no flash on load);
 * this context keeps it in sync afterwards.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getTheme, setTheme as saveTheme } from '../utils/storage';

const ThemeContext = createContext(null);
const media = () => window.matchMedia('(prefers-color-scheme: dark)');

export function ThemeProvider({ children }) {
  const [choice, setChoice] = useState(() => getTheme()); // 'light' | 'dark' | null (system)
  const [systemDark, setSystemDark] = useState(() => media().matches);

  useEffect(() => {
    const mq = media();
    const onChange = (e) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const theme = choice || (systemDark ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#030315' : '#1b246c');
  }, [theme]);

  const setTheme = useCallback((next) => {
    saveTheme(next);
    setChoice(next);
  }, []);
  const toggle = useCallback(
    () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    [theme, setTheme],
  );

  const value = useMemo(
    () => ({ theme, choice, setTheme, toggle }),
    [theme, choice, setTheme, toggle],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
