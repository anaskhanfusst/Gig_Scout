import React, { createContext, useContext, useEffect, useLayoutEffect, useState, useCallback } from 'react';
import { useAuth } from './useAuth.tsx';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const LAST_KEY = 'gigscout.theme.last';
const keyForUser = (userId?: string) => (userId ? `gigscout.theme.user.${userId}` : 'gigscout.theme.guest');

function readStoredTheme(userId?: string): ThemeMode {
  try {
    const userVal = localStorage.getItem(keyForUser(userId));
    if (userVal === 'light' || userVal === 'dark') return userVal;
    const lastVal = localStorage.getItem(LAST_KEY);
    if (lastVal === 'light' || lastVal === 'dark') return lastVal;
  } catch {
    // ignore storage errors
  }
  return 'light'; // Default theme is Light Mode
}

function applyThemeToDocument(mode: ThemeMode) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', mode);
  root.classList.toggle('dark', mode === 'dark');
  root.style.colorScheme = mode;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { session } = useAuth();
  const userId = session?.user.id;

  const [theme, setThemeState] = useState<ThemeMode>(() => readStoredTheme(userId));

  // Load independent user preference when active user changes
  useEffect(() => {
    const next = readStoredTheme(userId);
    setThemeState(next);
  }, [userId]);

  // Keep DOM synchronized before paint (no render-phase side effects)
  useIsoLayoutEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback(
    (mode: ThemeMode) => {
      setThemeState(mode);
      applyThemeToDocument(mode);
      try {
        localStorage.setItem(keyForUser(userId), mode);
        localStorage.setItem(LAST_KEY, mode);
      } catch {
        // ignore storage errors
      }
    },
    [userId]
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
