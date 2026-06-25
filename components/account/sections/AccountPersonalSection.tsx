'use client';

import { useState } from 'react';
import { initialsFromPerson } from '@/lib/account/avatarFallback';
import { updateUserProfile } from '@/lib/account/accountService';
import { requestAuthMeRefresh } from '@/lib/auth/authMeClient';
import { useAccount } from '../AccountContext';
import AccountAvatarUpload from '../AccountAvatarUpload';
import AccountDeleteBox from '../AccountDeleteBox';
import AccountEditInput from '../AccountEditInput';
import AccountSelect from '../AccountSelect';

const TIMEZONES = ['Africa/Accra', 'Africa/Lagos', 'UTC', 'America/New_York', 'Europe/London'];
const TIMEZONE_OPTIONS = TIMEZONES.map((tz) => ({ value: tz, label: tz }));
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
];

export default function AccountPersonalSection() {
  const { bundle, setBundle, showToast, setIsSaving, isSaving } = useAccount();
  const p = bundle.overview.profile;
  const [form, setForm] = useState({
    firstName: p.firstName,
    lastName: p.lastName,
    phone: p.phone ?? '',
    jobTitle: p.jobTitle ?? '',
    timezone: p.timezone,
    language: p.language,
    profileImageUrl: p.profileImageUrl ?? '',
  });
  const [error, setError] = useState<string | null>(null);

  const initials = initialsFromPerson(form.firstName, form.lastName, p.email);
  const avatarColorSeed = `${form.firstName}|${form.lastName}|${p.email}`;

  const reset = () => {
    setForm({
      firstName: p.firstName,
      lastName: p.lastName,
      phone: p.phone ?? '',
      jobTitle: p.jobTitle ?? '',
      timezone: p.timezone,
      language: p.language,
      profileImageUrl: p.profileImageUrl ?? '',
    });
    setError(null);
  };

  const save = async () => {
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setError('First and last name are required');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const res = await updateUserProfile({
        ...form,
        phone: form.phone || null,
        jobTitle: form.jobTitle || null,
        profileImageUrl: form.profileImageUrl || null,
      });
      setBundle((prev) => ({ ...prev, overview: res.overview }));
      requestAuthMeRefresh();
      showToast('Profile updated');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save profile');
      showToast('Could not save profile', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleProfileImageUploaded = async (url: string) => {
    setForm((prev) => ({ ...prev, profileImageUrl: url }));
    setIsSaving(true);
    try {
      const res = await updateUserProfile({ profileImageUrl: url });
      setBundle((prev) => ({ ...prev, overview: res.overview }));
      requestAuthMeRefresh();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="account-section">
      <AccountAvatarUpload
        kind="profile"
        imageUrl={form.profileImageUrl || null}
        initials={initials}
        colorSeed={avatarColorSeed}
        onUploaded={handleProfileImageUploaded}
        disabled={isSaving}
      />

      <article className="account-block">
        {error ? <p className="account-error" role="alert">{error}</p> : null}
        <div className="account-form-grid">
        <label className="account-field">
          <span className="account-field__label">First name</span>
          <AccountEditInput
            editLabel="Edit first name"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
          />
        </label>
        <label className="account-field">
          <span className="account-field__label">Last name</span>
          <AccountEditInput
            editLabel="Edit last name"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
          />
        </label>
        <label className="account-field account-field--full">
          <span className="account-field__label">Profile picture URL</span>
          <AccountEditInput
            editLabel="Edit profile picture URL"
            value={form.profileImageUrl}
            onChange={(e) => setForm({ ...form, profileImageUrl: e.target.value })}
            placeholder="https://…"
          />
        </label>
        <label className="account-field">
          <span className="account-field__label">Phone number</span>
          <AccountEditInput
            editLabel="Edit phone number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+233 …"
          />
        </label>
        <label className="account-field">
          <span className="account-field__label">Job title</span>
          <AccountEditInput
            editLabel="Edit job title"
            value={form.jobTitle}
            onChange={(e) => setForm({ ...form, jobTitle: e.target.value })}
          />
        </label>
        <div className="account-field">
          <span className="account-field__label">Timezone</span>
          <AccountSelect
            ariaLabel="Timezone"
            value={form.timezone}
            options={TIMEZONE_OPTIONS}
            onChange={(timezone) => setForm({ ...form, timezone })}
          />
        </div>
        <div className="account-field">
          <span className="account-field__label">Language</span>
          <AccountSelect
            ariaLabel="Language"
            value={form.language}
            options={LANGUAGES}
            onChange={(language) => setForm({ ...form, language })}
          />
        </div>
        </div>
      </article>

      <div className="account-form-actions">
        <button type="button" className="btn btn-outline" onClick={reset}>Cancel changes</button>
        <button type="button" className="btn btn-primary" onClick={save}>Save changes</button>
      </div>

      <AccountDeleteBox />
    </div>
  );
}
