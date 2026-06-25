'use client';

import { useState } from 'react';
import { BookOpen, HelpCircle, Mail } from 'lucide-react';
import { submitSupportRequest } from '@/lib/account/accountService';
import { useAccount } from '../AccountContext';
import AccountSelect from '../AccountSelect';

const CATEGORIES = ['Billing', 'Technical', 'Account', 'Feature Request', 'Other'];
const CATEGORY_OPTIONS = CATEGORIES.map((category) => ({ value: category, label: category }));

export default function AccountSupportSection() {
  const { showToast } = useAccount();
  const [form, setForm] = useState({ subject: '', category: 'Technical', message: '' });
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    if (!form.subject.trim() || !form.message.trim()) {
      setError('Subject and message are required');
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await submitSupportRequest(form);
      setForm({ subject: '', category: form.category, message: '' });
      showToast(`Support request submitted (${res.ticketId})`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit');
      showToast('Could not submit support request', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="account-section account-section--stack">
      <article className="account-block">
        <h2 className="account-block__title">Help Resources</h2>
        <div className="account-help-grid">
          <a href="#" className="account-help-card" onClick={(e) => e.preventDefault()}>
            <BookOpen size={20} aria-hidden />
            <span>Documentation</span>
          </a>
          <a href="#" className="account-help-card" onClick={(e) => e.preventDefault()}>
            <HelpCircle size={20} aria-hidden />
            <span>FAQ</span>
          </a>
          <a href="mailto:support@example.com" className="account-help-card">
            <Mail size={20} aria-hidden />
            <span>Contact Support</span>
          </a>
        </div>
      </article>

      <article className="account-block">
        <h2 className="account-block__title">Contact Form</h2>
        {error ? <p className="account-error" role="alert">{error}</p> : null}
        <div className="account-form-grid">
          <label className="account-field account-field--full">
            <span className="account-field__label">Subject</span>
            <input className="account-field__input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
          </label>
          <div className="account-field account-field--full">
            <span className="account-field__label">Category</span>
            <AccountSelect
              ariaLabel="Support category"
              value={form.category}
              options={CATEGORY_OPTIONS}
              onChange={(category) => setForm({ ...form, category })}
            />
          </div>
          <label className="account-field account-field--full">
            <span className="account-field__label">Message</span>
            <textarea className="account-field__textarea" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
          </label>
        </div>
        <div className="account-form-actions">
          <button type="button" className="btn btn-primary" onClick={submit} disabled={sending}>
            {sending ? 'Submitting…' : 'Submit Support Request'}
          </button>
        </div>
      </article>
    </div>
  );
}
