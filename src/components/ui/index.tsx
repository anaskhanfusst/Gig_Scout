import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, AlertCircle, RotateCcw, Users, X, Zap } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { authService } from '../../services/authService.ts';
import { resetDb } from '../../services/mockDb.ts';
import { isForceErrorEnabled, setForceErrorEnabled } from '../../services/delay.ts';
import { ThemeSwitcher } from '../ThemeShell.tsx';

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  light?: boolean;
}> = ({ children, tone = 'neutral' }) => {
  const toneStyle: Record<string, React.CSSProperties> = {
    neutral: {
      backgroundColor: 'var(--gs-surface-inner)',
      color: 'var(--gs-text-secondary)',
      borderColor: 'var(--gs-border)',
    },
    accent: {
      backgroundColor: 'var(--gs-accent)',
      color: 'var(--gs-accent-text)',
      borderColor: 'var(--gs-accent)',
    },
    success: {
      backgroundColor: 'var(--gs-success-bg)',
      color: 'var(--gs-success-text)',
      borderColor: 'var(--gs-success-border)',
    },
    warning: {
      backgroundColor: 'var(--gs-warning-bg)',
      color: 'var(--gs-warning-text)',
      borderColor: 'var(--gs-warning-border)',
    },
    danger: {
      backgroundColor: 'var(--gs-danger-bg)',
      color: 'var(--gs-danger-text)',
      borderColor: 'var(--gs-danger-border)',
    },
    info: {
      backgroundColor: 'var(--gs-info-bg)',
      color: 'var(--gs-info-text)',
      borderColor: 'var(--gs-info-border)',
    },
  };
  return (
    <span
      style={toneStyle[tone]}
      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap"
    >
      {children}
    </span>
  );
};

export const Avatar: React.FC<{ name: string; color?: string; size?: 'sm' | 'md' | 'lg' }> = ({ name, color = '#B24115', size = 'md' }) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const sz = size === 'sm' ? 'w-7 h-7 text-[10px]' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-9 h-9 text-xs';
  return (
    <div
      className={`${sz} rounded-full flex items-center justify-center font-bold text-white shrink-0 select-none`}
      style={{ backgroundColor: color }}
    >
      {initials || '?'}
    </div>
  );
};

export const RatingStars: React.FC<{ rating: number; count?: number; light?: boolean }> = ({ rating, count }) => (
  <span className="inline-flex items-center gap-1 text-xs">
    <Star className="w-3.5 h-3.5 fill-[var(--gs-accent)] text-[var(--gs-accent)]" />
    <span className="font-semibold text-[var(--gs-text-heading)]">{rating > 0 ? rating.toFixed(1) : 'New'}</span>
    {count !== undefined && <span className="text-[var(--gs-text-muted)]">({count})</span>}
  </span>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  light?: boolean;
}> = ({ icon, title, description, action }) => (
  <div className="rounded-2xl border border-dashed border-[var(--gs-border)] bg-[var(--gs-surface)] p-10 text-center flex flex-col items-center gap-3">
    {icon && <div className="w-11 h-11 rounded-xl flex items-center justify-center bg-[var(--gs-surface-inner)] text-[var(--gs-accent)]">{icon}</div>}
    <h3 className="text-sm font-semibold text-[var(--gs-text-heading)]">{title}</h3>
    <p className="text-xs max-w-md leading-relaxed text-[var(--gs-text-muted)]">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void; light?: boolean }> = ({ message, onRetry }) => (
  <div
    style={{
      backgroundColor: 'var(--gs-danger-bg)',
      borderColor: 'var(--gs-danger-border)',
      color: 'var(--gs-danger-text)',
    }}
    className="rounded-2xl border p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
  >
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
      <div>
        <div className="text-sm font-semibold">Something went wrong</div>
        <div className="text-xs opacity-85 mt-0.5">{message}</div>
      </div>
    </div>
    {onRetry && (
      <button onClick={onRetry} className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-red-600 text-white hover:bg-red-700 cursor-pointer shrink-0">
        Try again
      </button>
    )}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number; light?: boolean }> = ({ rows = 3 }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className="h-20 rounded-2xl animate-pulse border border-[var(--gs-border)] bg-[var(--gs-surface)]"
      />
    ))}
  </div>
);

export const StatCard: React.FC<{
  label: string;
  value: string | number;
  sub?: string;
  onClick?: () => void;
  light?: boolean;
  highlight?: boolean;
}> = ({ label, value, sub, onClick, highlight }) => {
  const cls = `rounded-2xl border p-4 text-left transition-all ${
    highlight
      ? 'gs-surface-contrast'
      : 'bg-[var(--gs-surface)] border-[var(--gs-border)] hover:border-[var(--gs-accent)]'
  } ${onClick ? 'cursor-pointer' : ''}`;
  const content = (
    <>
      <div className={`text-[11px] font-semibold uppercase tracking-wide ${highlight ? 'gs-contrast-muted' : 'text-[var(--gs-text-muted)]'}`}>{label}</div>
      <div className={`text-2xl font-bold mt-1.5 ${highlight ? '' : 'text-[var(--gs-text-heading)]'}`}>{value}</div>
      {sub && <div className={`text-[11px] mt-1 ${highlight ? 'gs-contrast-muted' : 'text-[var(--gs-text-muted)]'}`}>{sub}</div>}
    </>
  );
  return onClick ? (
    <button onClick={onClick} className={`w-full ${cls}`}>
      {content}
    </button>
  ) : (
    <div className={cls}>{content}</div>
  );
};

export const Modal: React.FC<{
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  light?: boolean;
  maxWidth?: string;
}> = ({ title, onClose, children, maxWidth = 'max-w-lg' }) => (
  <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
    <div className="fixed inset-0 bg-black/60" onClick={onClose} />
    <div className={`relative w-full ${maxWidth} max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl gs-surface-solid shadow-2xl`}>
      <div className="sticky top-0 flex items-center justify-between px-5 py-4 border-b border-[var(--gs-divider)] bg-[var(--gs-surface-solid)] z-10">
        <h3 className="text-sm font-bold text-[var(--gs-text-heading)]">{title}</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg text-[var(--gs-text-muted)] hover:text-[var(--gs-text-heading)] cursor-pointer" aria-label="Close modal">
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-5">{children}</div>
    </div>
  </div>
);

export const formatMoney = (amount: number, currency: string = 'PKR') => {
  if (currency === 'USD') return `$${amount.toLocaleString()}`;
  if (currency === 'GBP') return `£${amount.toLocaleString()}`;
  return `PKR ${amount.toLocaleString()}`;
};

/** Dev-only floating role switcher for testing cross-portal journeys quickly. */
export const DevRoleSwitcher: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [forceErr, setForceErr] = useState(() => isForceErrorEnabled());
  const { session, switchUser, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const accounts = authService.listSeedAccounts();

  return (
    <div className="fixed bottom-4 left-4 z-[90]">
      {open && (
        <div className="mb-2 w-72 rounded-2xl gs-surface-solid shadow-2xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono font-semibold uppercase tracking-wider gs-section-label">Demo Switcher</span>
            <button onClick={() => setOpen(false)} className="text-[var(--gs-text-muted)] hover:text-[var(--gs-text-heading)] cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-[var(--gs-divider)]">
            <span className="text-[11px] text-[var(--gs-text-secondary)]">Theme</span>
            <ThemeSwitcher />
          </div>
          <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
            {accounts.map((u) => {
              const active = session?.user.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => {
                    switchUser(u.id);
                    toast(`Switched to ${u.name} (${u.role})`, 'info');
                    navigate(authService.homePathForRole(u.role));
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-xl text-left text-xs cursor-pointer transition-colors ${
                    active ? 'gs-nav-item-active font-semibold' : 'gs-nav-item'
                  }`}
                >
                  <span className="truncate font-medium">{u.name}</span>
                  <span className="text-[10px] font-mono opacity-75 ml-2 shrink-0">{u.role.slice(0, 4)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 pt-2 border-t border-[var(--gs-divider)] space-y-1.5">
            <label className="flex items-center justify-between text-[11px] text-[var(--gs-text-secondary)] cursor-pointer px-1">
              <span>Simulate API errors</span>
              <input
                type="checkbox"
                checked={forceErr}
                onChange={(e) => {
                  setForceErr(e.target.checked);
                  setForceErrorEnabled(e.target.checked);
                  toast(e.target.checked ? 'Simulated errors ON' : 'Simulated errors OFF', 'info');
                }}
              />
            </label>
            <div className="flex gap-1.5">
              <button
                onClick={() => {
                  resetDb();
                  toast('Demo data reset to defaults', 'success');
                  setOpen(false);
                }}
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg gs-nav-item text-[11px] cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Reset data
              </button>
              {session && (
                <button
                  onClick={() => {
                    logout();
                    navigate('/login');
                    setOpen(false);
                  }}
                  style={{ backgroundColor: 'var(--gs-danger-bg)', color: 'var(--gs-danger-text)' }}
                  className="px-3 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer"
                >
                  Logout
                </button>
              )}
            </div>
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-3 py-2 rounded-full gs-surface-solid text-[11px] font-semibold shadow-lg hover:border-[var(--gs-accent)] cursor-pointer"
      >
        {forceErr ? <Zap className="w-3.5 h-3.5 text-red-500" /> : <Users className="w-3.5 h-3.5 text-[var(--gs-accent)]" />}
        <span>{session ? `${session.user.name.split(' ')[0]} · ${session.user.role}` : 'Demo Mode'}</span>
      </button>
    </div>
  );
};
