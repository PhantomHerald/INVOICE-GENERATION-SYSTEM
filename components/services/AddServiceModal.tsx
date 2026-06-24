'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Loader2, PlusCircle, X } from 'lucide-react';
import { SERVICE_CATEGORIES } from '@/lib/serviceCategories';
import '../clients/AddClientModal.css';

type PricingType = 'fixed' | 'hourly';

type FormState = {
  name: string;
  category: string;
  description: string;
  price: string;
  pricingType: PricingType;
};

const EMPTY_FORM: FormState = {
  name: '',
  category: '',
  description: '',
  price: '',
  pricingType: 'fixed',
};

type Props = {
  open: boolean;
  onClose: () => void;
  onCreated: (service: { id: string; name: string }) => void;
};

export default function AddServiceModal({ open, onClose, onCreated }: Props) {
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
      setError('Service name is required.');
      return;
    }
    if (!form.category) {
      setError('Please select a category.');
      return;
    }
    const price = parseFloat(form.price);
    if (!Number.isFinite(price) || price < 0) {
      setError('Please enter a valid price.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name.trim(),
          category: form.category,
          description: form.description.trim(),
          price,
          pricingType: form.pricingType,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        message?: string;
        id?: string;
        name?: string;
      };
      if (!res.ok) {
        setError(typeof data.message === 'string' ? data.message : 'Failed to save service.');
        return;
      }
      if (!data.id || !data.name) {
        setError('Failed to save service.');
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
              <PlusCircle size={18} strokeWidth={2.2} />
            </span>
            <div>
              <h2 className="add-client-modal__title" id={titleId}>
                Add new service
              </h2>
              <p className="add-client-modal__subtitle">
                Define a service or product for your catalog and invoices.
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
              <label htmlFor="add-service-name" className="add-client-modal__label">
                Service name <span className="add-client-modal__label-required">*</span>
              </label>
              <input
                ref={nameRef}
                id="add-service-name"
                type="text"
                className="add-client-modal__input"
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="e.g. Website redesign"
                required
                disabled={saving}
              />
            </div>

            <div className="add-client-modal__field">
              <label htmlFor="add-service-category" className="add-client-modal__label">
                Category <span className="add-client-modal__label-required">*</span>
              </label>
              <select
                id="add-service-category"
                className="add-client-modal__input"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                required
                disabled={saving}
              >
                <option value="">Select a category…</option>
                {SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="add-client-modal__field">
              <label htmlFor="add-service-description" className="add-client-modal__label">
                Description
              </label>
              <textarea
                id="add-service-description"
                className="add-client-modal__textarea"
                rows={3}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Briefly describe what this service includes…"
                disabled={saving}
              />
            </div>

            <div className="add-client-modal__row">
              <div className="add-client-modal__field">
                <label htmlFor="add-service-price" className="add-client-modal__label">
                  Rate / price ($) <span className="add-client-modal__label-required">*</span>
                </label>
                <input
                  id="add-service-price"
                  type="number"
                  className="add-client-modal__input"
                  value={form.price}
                  onChange={(e) => updateField('price', e.target.value)}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  required
                  disabled={saving}
                />
              </div>
              <div className="add-client-modal__field">
                <label htmlFor="add-service-pricing-type" className="add-client-modal__label">
                  Pricing type
                </label>
                <select
                  id="add-service-pricing-type"
                  className="add-client-modal__input"
                  value={form.pricingType}
                  onChange={(e) => updateField('pricingType', e.target.value as PricingType)}
                  disabled={saving}
                >
                  <option value="fixed">Fixed price</option>
                  <option value="hourly">Hourly rate</option>
                </select>
              </div>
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
                'Save service'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
