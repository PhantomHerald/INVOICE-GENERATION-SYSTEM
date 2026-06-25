'use client';

import { CheckCircle2, XCircle } from 'lucide-react';

export default function AccountToast({
  message,
  tone,
}: {
  message: string;
  tone: 'success' | 'error';
}) {
  return (
    <div className={`account-toast account-toast--${tone}`} role="status" aria-live="polite">
      {tone === 'success' ? (
        <CheckCircle2 size={18} strokeWidth={2.2} aria-hidden />
      ) : (
        <XCircle size={18} strokeWidth={2.2} aria-hidden />
      )}
      <span>{message}</span>
    </div>
  );
}
