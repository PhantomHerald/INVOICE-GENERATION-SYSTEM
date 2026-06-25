'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import AccountToast from './AccountToast';
import type { AccountBundle } from '@/lib/account/types';

type ToastState = { message: string; tone: 'success' | 'error' } | null;

type AccountContextValue = {
  bundle: AccountBundle;
  setBundle: React.Dispatch<React.SetStateAction<AccountBundle>>;
  showToast: (message: string, tone?: 'success' | 'error') => void;
  isSaving: boolean;
  setIsSaving: (value: boolean) => void;
};

const AccountContext = createContext<AccountContextValue | null>(null);

function scrollPageToTop() {
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
  window.scrollTo({ top: 0, left: 0, behavior });
}

export function AccountProvider({
  initialBundle,
  children,
}: {
  initialBundle: AccountBundle;
  children: ReactNode;
}) {
  const [bundle, setBundle] = useState(initialBundle);
  const [toast, setToast] = useState<ToastState>(null);
  const [isSaving, setIsSavingState] = useState(false);

  const setIsSaving = useCallback((value: boolean) => {
    if (value) scrollPageToTop();
    setIsSavingState(value);
  }, []);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    if (tone === 'success') scrollPageToTop();
    setToast({ message, tone });
    window.setTimeout(() => setToast(null), 3200);
  }, []);

  const value = useMemo(
    () => ({ bundle, setBundle, showToast, isSaving, setIsSaving }),
    [bundle, showToast, isSaving, setIsSaving],
  );

  return (
    <AccountContext.Provider value={value}>
      {children}
      {toast ? <AccountToast message={toast.message} tone={toast.tone} /> : null}
    </AccountContext.Provider>
  );
}

export function useAccount() {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error('useAccount must be used within AccountProvider');
  return ctx;
}
