import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

type ToastKind = 'success' | 'error' | 'info';
interface ToastItem {
  id: number;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

let counter = 1;

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<ToastItem[]>([]);

  const toast = useCallback((message: string, kind: ToastKind = 'info') => {
    const id = counter++;
    setItems((prev) => [...prev, { id, message, kind }]);
    setTimeout(() => {
      setItems((prev) => prev.filter((x) => x.id !== id));
    }, 3600);
  }, []);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm pointer-events-none">
        {items.map((t) => (
          <div
            key={t.id}
            style={{
              backgroundColor: 'var(--gs-surface-solid)',
              color: 'var(--gs-text-heading)',
              borderColor:
                t.kind === 'success'
                  ? 'var(--gs-success-border)'
                  : t.kind === 'error'
                  ? 'var(--gs-danger-border)'
                  : 'var(--gs-accent-border)',
            }}
            className="pointer-events-auto flex items-start gap-2.5 px-4 py-3 rounded-xl border text-xs font-medium shadow-2xl"
          >
            {t.kind === 'success' ? (
              <CheckCircle2 style={{ color: 'var(--gs-success-text)' }} className="w-4 h-4 shrink-0 mt-0.5" />
            ) : t.kind === 'error' ? (
              <AlertCircle style={{ color: 'var(--gs-danger-text)' }} className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <Info style={{ color: 'var(--gs-accent)' }} className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span className="flex-1 leading-relaxed">{t.message}</span>
            <button
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
              className="opacity-60 hover:opacity-100 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
