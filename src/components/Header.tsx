import React from 'react';
import { Sparkles, Terminal, Bell, Play, Menu as MenuIcon } from 'lucide-react';
import { PlatformSettings } from '../types.ts';

interface HeaderProps {
  title: string;
  subtitle?: string;
  settings: PlatformSettings;
  onUpdateSettings: (newSettings: Partial<PlatformSettings>) => void;
  onOpenCommand: () => void;
  onStartRun: () => void;
  isRunActive: boolean;
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  settings,
  onUpdateSettings,
  onOpenCommand,
  onStartRun,
  isRunActive,
  onToggleMobileMenu
}) => {
  return (
    <header className="h-16 px-4 sm:px-8 border-b border-[#26211C] bg-[#12100E]/95 backdrop-blur-md flex items-center justify-between sticky top-0 z-20">
      {/* Title, Mobile Menu Trigger & Subtitle */}
      <div className="flex items-center gap-3 min-w-0">
        {onToggleMobileMenu && (
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-lg bg-[#1F1915] text-[#C4B5A5] hover:text-[#F4EBD9] border border-[#2B241D] cursor-pointer"
            aria-label="Open mobile navigation menu"
          >
            <MenuIcon className="w-4 h-4" />
          </button>
        )}

        <div className="truncate">
          <h1 className="text-base sm:text-lg font-semibold text-[#F4EBD9] tracking-tight truncate">{title}</h1>
          {subtitle && <p className="text-[11px] text-[#8C7F73] hidden sm:block truncate">{subtitle}</p>}
        </div>
      </div>

      {/* Action Zone */}
      <div className="flex items-center gap-2 sm:gap-4 shrink-0">
        {/* Currency Switcher (PKR / USD) */}
        <div className="flex items-center bg-[#1A1612] p-0.5 sm:p-1 rounded-lg border border-[#2B241D]">
          <button
            onClick={() => onUpdateSettings({ defaultCurrency: 'PKR' })}
            className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded transition-colors ${
              settings.defaultCurrency === 'PKR'
                ? 'bg-[#E07A5F] text-[#12100E] font-bold shadow-sm'
                : 'text-[#9E9084] hover:text-[#F4EBD9]'
            }`}
            title="Set default currency to Pakistani Rupee (PKR)"
          >
            PKR (₨)
          </button>
          <button
            onClick={() => onUpdateSettings({ defaultCurrency: 'USD' })}
            className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded transition-colors ${
              settings.defaultCurrency === 'USD'
                ? 'bg-[#E07A5F] text-[#12100E] font-bold shadow-sm'
                : 'text-[#9E9084] hover:text-[#F4EBD9]'
            }`}
            title="Set default currency to US Dollar (USD)"
          >
            USD ($)
          </button>
        </div>

        {/* Global AI Command Center Trigger */}
        <button
          onClick={onOpenCommand}
          className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#1F1915] border border-[#332A22] text-xs text-[#C4B5A5] hover:text-[#F4EBD9] hover:border-[#E07A5F]/50 transition-all shadow-sm"
        >
          <Terminal className="w-3.5 h-3.5 text-[#E07A5F]" />
          <span className="hidden sm:inline">Ask Gig Scout...</span>
          <kbd className="hidden md:inline-block ml-1 px-1.5 py-0.5 text-[10px] font-mono text-[#8C7F73] bg-[#14110E] rounded border border-[#26211C]">
            ⌘K
          </kbd>
        </button>

        {/* Primary Run Button */}
        <button
          onClick={onStartRun}
          disabled={isRunActive}
          className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            isRunActive
              ? 'bg-[#2B231D] text-[#C4B5A5] cursor-not-allowed border border-[#3D3228]'
              : 'bg-[#E07A5F] hover:bg-[#D46B50] text-[#12100E] shadow-sm shadow-[#E07A5F]/20'
          }`}
        >
          <Play className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current" />
          <span className="hidden sm:inline">{isRunActive ? 'Run in progress...' : 'Run Gig Scout ×2'}</span>
          <span className="sm:hidden">Run ×2</span>
        </button>
      </div>
    </header>
  );
};
