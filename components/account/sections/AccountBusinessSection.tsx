'use client';

import { useState } from 'react';
import { initialsFromBusinessName } from '@/lib/account/avatarFallback';
import { updateBusinessProfile } from '@/lib/account/accountService';
import { useAccount } from '../AccountContext';
import AccountAvatarUpload from '../AccountAvatarUpload';

export default function AccountBusinessSection() {
  const { bundle, setBundle, showToast, setIsSaving, isSaving } = useAccount();
  const b = bundle.overview.business;
  const [form, setForm] = useState({ ...b });
  const [error, setError] = useState<string | null>(null);

  const logoInitials = initialsFromBusinessName(form.businessName);

  const reset = () => {
    setForm({ ...b });
    setError(null);
  };

  const save = async () => {
    if (!form.businessName.trim()) {
      setError('Business name is required');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const res = await updateBusinessProfile(form);
      setBundle((prev) => ({
        ...prev,
        overview: { ...prev.overview, business: res.business },
      }));
      showToast('Business profile updated — changes apply to new invoices');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save');
      showToast('Could not save business profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUploaded = async (url: string) => {
    setForm((prev) => ({ ...prev, logoUrl: url }));
    setIsSaving(true);
    try {
      const res = await updateBusinessProfile({ logoUrl: url });
      setBundle((prev) => ({
        ...prev,
        overview: { ...prev.overview, business: res.business },
      }));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="account-section account-section--stack">
      <AccountAvatarUpload
        kind="logo"
        imageUrl={form.logoUrl ?? null}
        initials={logoInitials}
        colorSeed={form.businessName || 'business'}
        onUploaded={handleLogoUploaded}
        disabled={isSaving}
      />

      {error ? <p className="account-error" role="alert">{error}</p> : null}

      <section className="account-section-group" aria-labelledby="business-info-heading">
        <h3 id="business-info-heading" className="account-block__section-title">Business Information</h3>
        <article className="account-block">
          <div className="account-form-grid">
            <label className="account-field account-field--full">
              <span className="account-field__label">Business Name</span>
              <input className="account-field__input" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
            </label>
            <label className="account-field">
              <span className="account-field__label">Business Email</span>
              <input type="email" className="account-field__input" value={form.businessEmail ?? ''} onChange={(e) => setForm({ ...form, businessEmail: e.target.value })} />
            </label>
            <label className="account-field">
              <span className="account-field__label">Business Phone</span>
              <input className="account-field__input" value={form.businessPhone ?? ''} onChange={(e) => setForm({ ...form, businessPhone: e.target.value })} />
            </label>
            <label className="account-field">
              <span className="account-field__label">Website</span>
              <input className="account-field__input" value={form.website ?? ''} onChange={(e) => setForm({ ...form, website: e.target.value })} />
            </label>
            <label className="account-field">
              <span className="account-field__label">Industry</span>
              <input className="account-field__input" value={form.industry ?? ''} onChange={(e) => setForm({ ...form, industry: e.target.value })} />
            </label>
          </div>
        </article>
      </section>

      <section className="account-section-group" aria-labelledby="business-address-heading">
        <h3 id="business-address-heading" className="account-block__section-title">Business Address</h3>
        <article className="account-block">
          <div className="account-form-grid">
            <label className="account-field"><span className="account-field__label">Country</span><input className="account-field__input" value={form.country ?? ''} onChange={(e) => setForm({ ...form, country: e.target.value })} /></label>
            <label className="account-field"><span className="account-field__label">State / Region</span><input className="account-field__input" value={form.stateRegion ?? ''} onChange={(e) => setForm({ ...form, stateRegion: e.target.value })} /></label>
            <label className="account-field"><span className="account-field__label">City</span><input className="account-field__input" value={form.city ?? ''} onChange={(e) => setForm({ ...form, city: e.target.value })} /></label>
            <label className="account-field"><span className="account-field__label">Street Address</span><input className="account-field__input" value={form.streetAddress ?? ''} onChange={(e) => setForm({ ...form, streetAddress: e.target.value })} /></label>
          </div>
        </article>
      </section>

      <section className="account-section-group" aria-labelledby="business-tax-heading">
        <h3 id="business-tax-heading" className="account-block__section-title">Tax Information</h3>
        <article className="account-block">
          <div className="account-form-grid">
            <label className="account-field"><span className="account-field__label">Tax Identification Number</span><input className="account-field__input" value={form.taxId ?? ''} onChange={(e) => setForm({ ...form, taxId: e.target.value })} /></label>
            <label className="account-field"><span className="account-field__label">VAT Number</span><input className="account-field__input" value={form.vatNumber ?? ''} onChange={(e) => setForm({ ...form, vatNumber: e.target.value })} /></label>
          </div>
        </article>
      </section>

      <section className="account-section-group" aria-labelledby="business-branding-heading">
        <h3 id="business-branding-heading" className="account-block__section-title">Branding</h3>
        <article className="account-block">
          <label className="account-field account-field--full">
            <span className="account-field__label">Business Logo URL</span>
            <input
              className="account-field__input"
              value={form.logoUrl ?? ''}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="https://…"
            />
          </label>
        </article>
      </section>

      <div className="account-form-actions">
        <button type="button" className="btn btn-outline" onClick={reset} disabled={isSaving}>Cancel Changes</button>
        <button type="button" className="btn btn-primary" onClick={save} disabled={isSaving}>
          {isSaving ? 'Saving…' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
