'use client';

import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  confirmText: string;
  typedConfirm: string;
  onTypedConfirmChange: (value: string) => void;
  onConfirm: () => void;
  onClose: () => void;
  danger?: boolean;
  loading?: boolean;
};

export default function AccountConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  confirmText,
  typedConfirm,
  onTypedConfirmChange,
  onConfirm,
  onClose,
  danger = false,
  loading = false,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const canConfirm = typedConfirm === confirmText && !loading;

  return (
    <div className="account-modal" role="presentation" onMouseDown={onClose}>
      <div
        className={`account-modal__panel${danger ? ' account-modal__panel--danger' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-modal-title"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button type="button" className="account-modal__close" onClick={onClose} aria-label="Close">
          <X size={18} />
        </button>
        <h2 id="account-modal-title" className="account-modal__title">
          {title}
        </h2>
        <p className="account-modal__desc">{description}</p>
        <label className="account-field">
          <span className="account-field__label">{confirmLabel}</span>
          <input
            ref={inputRef}
            className="account-field__input"
            value={typedConfirm}
            onChange={(e) => onTypedConfirmChange(e.target.value)}
            placeholder={confirmText}
            autoComplete="off"
          />
        </label>
        <div className="account-modal__actions">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${danger ? 'account-btn-danger' : 'btn-primary'}`}
            disabled={!canConfirm}
            onClick={onConfirm}
          >
            {loading ? 'Processing…' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
