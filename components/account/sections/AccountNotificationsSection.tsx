'use client';

import { useState } from 'react';
import { updateNotificationSettings } from '@/lib/account/accountService';
import type { NotificationSettings } from '@/lib/account/types';
import { useAccount } from '../AccountContext';

type ToggleKey = keyof NotificationSettings;

const EMAIL_TOGGLES: { key: ToggleKey; label: string }[] = [
  { key: 'emailInvoicePaid', label: 'Invoice Paid' },
  { key: 'emailInvoiceOverdue', label: 'Invoice Overdue' },
  { key: 'emailNewCustomer', label: 'New Customer' },
  { key: 'emailSubscriptionRenewal', label: 'Subscription Renewal' },
  { key: 'emailMonthlyReports', label: 'Monthly Reports' },
];

const SYSTEM_TOGGLES: { key: ToggleKey; label: string }[] = [
  { key: 'browserNotifications', label: 'Browser Notifications' },
  { key: 'inAppNotifications', label: 'In-App Notifications' },
];

function ToggleRow({
  label,
  checked,
  onChange,
  saving,
}: {
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  saving?: boolean;
}) {
  return (
    <label className="account-toggle-row">
      <span>{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        className={`account-switch${checked ? ' is-on' : ''}`}
        disabled={saving}
        onClick={() => onChange(!checked)}
      >
        <span className="account-switch__thumb" />
      </button>
    </label>
  );
}

export default function AccountNotificationsSection() {
  const { bundle, setBundle, showToast } = useAccount();
  const [savingKey, setSavingKey] = useState<ToggleKey | null>(null);

  const patch = async (key: ToggleKey, value: boolean) => {
    setSavingKey(key);
    const prev = bundle.notifications[key];
    setBundle((b) => ({
      ...b,
      notifications: { ...b.notifications, [key]: value },
    }));
    try {
      const res = await updateNotificationSettings({ [key]: value });
      setBundle((b) => ({ ...b, notifications: res.notifications }));
      showToast('Notification preference saved');
    } catch {
      setBundle((b) => ({
        ...b,
        notifications: { ...b.notifications, [key]: prev },
      }));
      showToast('Could not save preference', 'error');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="account-section account-section--stack">
      <article className="account-block">
        <h2 className="account-block__title">Email Notifications</h2>
        <div className="account-toggle-list">
          {EMAIL_TOGGLES.map((row) => (
            <ToggleRow
              key={row.key}
              label={row.label}
              checked={bundle.notifications[row.key]}
              saving={savingKey === row.key}
              onChange={(v) => void patch(row.key, v)}
            />
          ))}
        </div>
      </article>
      <article className="account-block">
        <h2 className="account-block__title">System Notifications</h2>
        <div className="account-toggle-list">
          {SYSTEM_TOGGLES.map((row) => (
            <ToggleRow
              key={row.key}
              label={row.label}
              checked={bundle.notifications[row.key]}
              saving={savingKey === row.key}
              onChange={(v) => void patch(row.key, v)}
            />
          ))}
        </div>
      </article>
    </div>
  );
}
