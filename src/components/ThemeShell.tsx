import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/useTheme.tsx';

/**
 * Reusable three-sphere decorative background matching both Light and Dark
 * reference designs. Pure CSS circles, non-interactive, zero blur glow,
 * always positioned behind portal content.
 */
export const ThemeBackgroundSpheres: React.FC = () => (
  <div
    aria-hidden="true"
    className="gs-spheres fixed inset-0 pointer-events-none overflow-hidden z-0"
  >
    {/* Circle 1 — Top Right (large, partially outside viewport) */}
    <div className="gs-sphere gs-sphere-top-right" />
    {/* Circle 2 — Center (medium, softly behind central cards) */}
    <div className="gs-sphere gs-sphere-center" />
    {/* Circle 3 — Bottom Left (large, partially outside viewport) */}
    <div className="gs-sphere gs-sphere-bottom-left" />
  </div>
);

/**
 * Shared Light / Dark theme switcher placed in portal headers and public navs.
 * Immediate switch without page reload, persisted per authenticated user.
 */
export const ThemeSwitcher: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Theme switcher"
      className="gs-theme-switcher inline-flex items-center p-0.5 rounded-xl border transition-colors"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        title="Switch to Light Mode"
        className={`inline-flex items-center gap-1.5 rounded-[10px] text-[11px] font-semibold transition-all cursor-pointer ${
          compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5'
        } ${theme === 'light' ? 'gs-theme-btn-active' : 'gs-theme-btn-inactive'}`}
      >
        <Sun className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span className="hidden sm:inline">Light</span>}
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        title="Switch to Dark Mode"
        className={`inline-flex items-center gap-1.5 rounded-[10px] text-[11px] font-semibold transition-all cursor-pointer ${
          compact ? 'px-2 py-1.5' : 'px-2.5 py-1.5'
        } ${theme === 'dark' ? 'gs-theme-btn-active' : 'gs-theme-btn-inactive'}`}
      >
        <Moon className="w-3.5 h-3.5 shrink-0" />
        {!compact && <span className="hidden sm:inline">Dark</span>}
      </button>
    </div>
  );
};
