'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, UserPlus, X } from 'lucide-react';
import './AddClientModal.css';

type FormState = {
  name: string;
  company: string;
  email: string;
  phone: string;
  address: string;
};

const EMPTY_FORM: FormState = {
  name: '',
  company: '',
  email: '',
  phone: '',
  address: '',
};

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: (client: { id: string; name: string }) => void;
};

export default function AddClientModal({ open, onClose, onCreated }: Props) {
  const titleId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    setForm(EMPTY_FORM);
    setError(null);
    setSaving(false);
    const t = window.setTimeout(() => nameRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, saving]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setError(null);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Client name is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          company: form.company.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        id?: string;
        name?: string;
      };
      if (!res.ok) {
        setError(typeof data.message === 'string' ? data.message : 'Failed to save client.');
        return;
      }
      if (!data.id || !data.name) {
        setError('Failed to save client.');
        return;
      }
      onCreated({ id: data.id, name: data.name });
      onClose();
    } catch {
      setError('Network error. Try again.');
    } finally {
      setSaving(false);
    }
  }

  if (!open || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="add-client-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div
        className="add-client-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="add-client-modal__header">
          <div className="add-client-modal__header-left">
            <span className="add-client-modal__icon" aria-hidden>
              <UserPlus size={18} strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="add-client-modal__title" id={titleId}>
                Add new client
              </h2>
              <p className="add-client-modal__subtitle">
                Create a client profile for invoices and receipts.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="add-client-modal__close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            <X size={17} strokeWidth={2.2} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="add-client-modal__body">
            {error && (
              <p className="add-client-modal__error" role="alert">
                {error}
              </p>
            )}

            <div className="add-client-modal__field">
              <label htmlFor="add-client-name" className="add-client-modal__label">
                Client name <span className="add-client-modal__label-required">*</span>
              </label>
              <input
                ref={nameRef}
                id="add-client-name"
                type="text"
                className="add-client-modal__input"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Jane Mensah"
                required
                autoComplete="name"
                disabled={saving}
              />
            </div>

            <div className="add-client-modal__field">
              <label htmlFor="add-client-company" className="add-client-modal__label">
                Company name
              </label>
              <input
                id="add-client-company"
                type="text"
                className="add-client-modal__input"
                value={form.company}
                onChange={(e) => updateField('company', e.target.value)}
                placeholder="e.g. Acme Ltd."
                autoComplete="organization"
                disabled={saving}
              />
            </div>

            <div className="add-client-modal__row">
              <div className="add-client-modal__field">
                <label htmlFor="add-client-email" className="add-client-modal__label">
                  Email address
                </label>
                <input
                  id="add-client-email"
                  type="email"
                  className="add-client-modal__input"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="client@company.com"
                  autoComplete="email"
                  disabled={saving}
                />
              </div>
              <div className="add-client-modal__field">
                <label htmlFor="add-client-phone" className="add-client-modal__label">
                  Phone number
                </label>
                <input
                  id="add-client-phone"
                  type="tel"
                  className="add-client-modal__input"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+233 20 000 0000"
                  autoComplete="tel"
                  disabled={saving}
                />
              </div>
            </div>

            <div className="add-client-modal__field">
              <label htmlFor="add-client-address" className="add-client-modal__label">
                Billing address
              </label>
              <textarea
                id="add-client-address"
                className="add-client-modal__textarea"
                rows={3}
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="Street, city, region"
                disabled={saving}
              />
            </div>
          </div>

          <div className="add-client-modal__footer">
            <button
              type="button"
              className="add-client-modal__btn add-client-modal__btn--ghost"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="add-client-modal__btn add-client-modal__btn--primary"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 size={15} className="add-client-modal__spin" aria-hidden />
                  Saving…
                </>
              ) : (
                'Save client'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
