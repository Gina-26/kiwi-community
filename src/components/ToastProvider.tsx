'use client';

import { createContext, useCallback, useContext, useState } from 'react';

type ToastFn = (msg: string) => void;

const ToastCtx = createContext<ToastFn>(() => {});

export const useToast = () => useContext(ToastCtx);

interface Toast { id: number; msg: string; visible: boolean }

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((msg: string) => {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, visible: true }]);

    // start fade-out at 2.5s, remove at 3s
    setTimeout(() => {
      setToasts((p) => p.map((t) => (t.id === id ? { ...t, visible: false } : t)));
    }, 2500);
    setTimeout(() => {
      setToasts((p) => p.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  return (
    <ToastCtx.Provider value={show}>
      {children}

      {/* Toast container */}
      <div
        style={{
          position: 'fixed',
          bottom: 28,
          right: 24,
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          gap: 8,
          pointerEvents: 'none',
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              background: 'rgba(15,12,41,0.95)',
              backdropFilter: 'blur(16px)',
              WebkitBackdropFilter: 'blur(16px)',
              color: '#ffffff',
              padding: '12px 20px',
              borderRadius: 12,
              fontSize: 14,
              fontWeight: 500,
              border: '1px solid rgba(255,255,255,0.18)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              opacity: t.visible ? 1 : 0,
              transform: t.visible ? 'translateY(0) scale(1)' : 'translateY(8px) scale(0.97)',
              transition: 'opacity 0.4s ease, transform 0.4s ease',
              minWidth: 180,
              maxWidth: 300,
            }}
          >
            {t.msg}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
