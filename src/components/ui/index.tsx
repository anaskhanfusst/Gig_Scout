import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, AlertCircle, RotateCcw, Users, X, Zap } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.tsx';
import { useToast } from '../../hooks/useToast.tsx';
import { authService } from '../../services/authService.ts';
import { resetDb } from '../../services/mockDb.ts';
import { isForceErrorEnabled, setForceErrorEnabled } from '../../services/delay.ts';

export const Badge: React.FC<{
  children: React.ReactNode;
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
  light?: boolean;
}> = ({ children, tone = 'neutral', light }) => {
  const darkMap = {
    neutral: 'bg-[#2B241D] text-[#C4B5A5] border-[#3D3228]',
    accent: 'bg-[#E07A5F]/15 text-[#E07A5F] border-[#E07A5F]/30',
    success: 'bg-[#68D391]/15 text-[#68D391] border-[#68D391]/30',
    warning: 'bg-[#D4A373]/15 text-[#D4A373] border-[#D4A373]/30',
    danger: 'bg-red-500/15 text-red-300 border-red-500/30',
    info: 'bg-[#63B3ED]/15 text-[#63B3ED] border-[#63B3ED]/30',
  };
  const lightMap = {
    neutral: 'bg-[#F0E9DE] text-[#5C5146] border-[#DFD5C7]',
    accent: 'bg-[#E07A5F]/15 text-[#C2593F] border-[#E07A5F]/30',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-800 border-amber-200',
    danger: 'bg-red-50 text-red-700 border-red-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
  };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium border whitespace-nowrap ${(light ? lightMap : darkMap)[tone]}`}>
      {children}
    </span>
  );
};

export const Avatar: React.FC<{ name: string; color?: string; size?: 'sm' | 'md' | 'lg' }> = ({ name, color = '#E07A5F', size = 'md' }) => {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const sz = size === 'sm' ? 'w-7 h-7 text-[10px]' : size === 'lg' ? 'w-14 h-14 text-lg' : 'w-9 h-9 text-xs';
  return (
    <div
      className={`${sz} rounded-full flex items-center justify-center font-bold text-[#12100E] shrink-0 select-none`}
      style={{ backgroundColor: color }}
    >
      {initials || '?'}
    </div>
  );
};

export const RatingStars: React.FC<{ rating: number; count?: number; light?: boolean }> = ({ rating, count, light }) => (
  <span className="inline-flex items-center gap-1 text-xs">
    <Star className="w-3.5 h-3.5 fill-[#D4A373] text-[#D4A373]" />
    <span className={`font-semibold ${light ? 'text-[#2B241D]' : 'text-[#F4EBD9]'}`}>{rating > 0 ? rating.toFixed(1) : 'New'}</span>
    {count !== undefined && <span className={light ? 'text-[#7A6E62]' : 'text-[#8C7F73]'}>({count})</span>}
  </span>
);

export const EmptyState: React.FC<{
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
  light?: boolean;
}> = ({ icon, title, description, action, light }) => (
  <div className={`rounded-2xl border border-dashed p-10 text-center flex flex-col items-center gap-3 ${light ? 'border-[#D9CEBE] bg-[#FAF6F0]' : 'border-[#332A22] bg-[#181512]'}`}>
    {icon && <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${light ? 'bg-[#EFE7DA] text-[#C2593F]' : 'bg-[#241E19] text-[#E07A5F]'}`}>{icon}</div>}
    <h3 className={`text-sm font-semibold ${light ? 'text-[#2B241D]' : 'text-[#F4EBD9]'}`}>{title}</h3>
    <p className={`text-xs max-w-md leading-relaxed ${light ? 'text-[#6E6256]' : 'text-[#8C7F73]'}`}>{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{ message: string; onRetry?: () => void; light?: boolean }> = ({ message, onRetry, light }) => (
  <div className={`rounded-2xl border p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${light ? 'bg-red-50 border-red-200 text-red-800' : 'bg-[#241414] border-red-500/30 text-red-200'}`}>
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-red-400" />
      <div>
        <div className="text-sm font-semibold">Something went wrong</div>
        <div className="text-xs opacity-85 mt-0.5">{message}</div>
      </div>
    </div>
    {onRetry && (
      <button onClick={onRetry} className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-red-500 text-white hover:bg-red-600 cursor-pointer shrink-0">
        Try again
      </button>
    )}
  </div>
);

export const LoadingSkeleton: React.FC<{ rows?: number; light?: boolean }> = ({ rows = 3, light }) => (
  <div className="space-y-3">
    {Array.from({ length: rows }).map((_, i) => (
      <div
        key={i}
        className={`h-20 rounded-xl animate-pulse border ${light ? 'bg-[#EFE7DA] border-[#E4DACE]' : 'bg-[#1A1612] border-[#2B241D]'}`}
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
}> = ({ label, value, sub, onClick, light }) => {
  const cls = `rounded-xl border p-4 text-left transition-all ${
    light
      ? 'bg-white border-[#E4DACE] hover:border-[#E07A5F]/60 shadow-xs'
      : 'bg-[#181512] border-[#2B241D] hover:border-[#E07A5F]/40'
  } ${onClick ? 'cursor-pointer' : ''}`;
  const content = (
    <>
      <div className={`text-[11px] font-medium uppercase tracking-wide ${light ? 'text-[#7A6E62]' : 'text-[#8C7F73]'}`}>{label}</div>
      <div className={`text-2xl font-bold mt-1 ${light ? 'text-[#2B241D]' : 'text-[#F4EBD9]'}`}>{value}</div>
      {sub && <div className={`text-[11px] mt-1 ${light ? 'text-[#6E6256]' : 'text-[#9E9084]'}`}>{sub}</div>}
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
}> = ({ title, onClose, children, light, maxWidth = 'max-w-lg' }) => (
  <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
    <div className="fixed inset-0 bg-black/65 backdrop-blur-xs" onClick={onClose} />
    <div className={`relative w-full ${maxWidth} max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border shadow-2xl ${light ? 'bg-white border-[#E4DACE] text-[#2B241D]' : 'bg-[#181512] border-[#332A22] text-[#F4EBD9]'}`}>
      <div className={`sticky top-0 flex items-center justify-between px-5 py-4 border-b z-10 ${light ? 'bg-white border-[#ECE3D6]' : 'bg-[#181512] border-[#2B241D]'}`}>
        <h3 className="text-sm font-semibold">{title}</h3>
        <button onClick={onClose} className="p-1.5 rounded-lg opacity-70 hover:opacity-100 cursor-pointer" aria-label="Close modal">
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
        <div className="mb-2 w-72 rounded-2xl bg-[#181512] border border-[#3D3228] shadow-2xl p-3 text-[#F4EBD9]">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#E07A5F]">Demo Switcher</span>
            <button onClick={() => setOpen(false)} className="text-[#8C7F73] hover:text-[#F4EBD9] cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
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
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left text-xs cursor-pointer transition-colors ${
                    active ? 'bg-[#E07A5F]/20 text-[#F4EBD9] border border-[#E07A5F]/40' : 'hover:bg-[#241E19] text-[#C4B5A5]'
                  }`}
                >
                  <span className="truncate font-medium">{u.name}</span>
                  <span className="text-[10px] font-mono opacity-75 ml-2 shrink-0">{u.role.slice(0, 4)}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-2 pt-2 border-t border-[#2B241D] space-y-1.5">
            <label className="flex items-center justify-between text-[11px] text-[#C4B5A5] cursor-pointer px-1">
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
                className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#241E19] hover:bg-[#332A22] text-[11px] text-[#C4B5A5] cursor-pointer"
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
                  className="px-3 py-1.5 rounded-lg bg-[#241E19] hover:bg-red-500/20 text-[11px] text-red-300 cursor-pointer"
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
        className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-[#1F1915] border border-[#E07A5F]/50 text-[#F4EBD9] text-[11px] font-semibold shadow-xl hover:bg-[#29221C] cursor-pointer"
      >
        {forceErr ? <Zap className="w-3.5 h-3.5 text-red-400" /> : <Users className="w-3.5 h-3.5 text-[#E07A5F]" />}
        <span>{session ? `${session.user.name.split(' ')[0]} · ${session.user.role}` : 'Demo Mode'}</span>
      </button>
    </div>
  );
};
