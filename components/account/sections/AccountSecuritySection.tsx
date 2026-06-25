'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, KeyRound, LogOut, Mail, Monitor, ShieldCheck } from 'lucide-react';
import { changePassword, enableTwoFactor, revokeSession, updateUserProfile } from '@/lib/account/accountService';
import { useAccount } from '../AccountContext';

function strengthScore(pw: string) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score >= 4) return { label: 'Strong', pct: 100 };
  if (score >= 2) return { label: 'Fair', pct: 60 };
  return { label: 'Weak', pct: 30 };
}

function formatLastActive(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function AccountSecuritySection() {
  const router = useRouter();
  const { bundle, setBundle, showToast } = useAccount();
  const profileEmail = bundle.overview.profile.email;
  const [email, setEmail] = useState(profileEmail);
  const [emailSaving, setEmailSaving] = useState(false);
  const [passwords, setPasswords] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState({ current: false, next: false, confirm: false });
  const [pwSaving, setPwSaving] = useState(false);
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [loggingOutOthers, setLoggingOutOthers] = useState(false);
  const strength = useMemo(() => strengthScore(passwords.next), [passwords.next]);
  const twoFactorEnabled = bundle.security.twoFactorEnabled;
  const sessions = bundle.sessions;
  const otherSessions = sessions.filter((s) => !s.isCurrent);
  const sessionCountLabel = sessions.length === 1 ? '1 device' : `${sessions.length} devices`;

  useEffect(() => {
    setEmail(profileEmail);
  }, [profileEmail]);

  const saveEmail = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      showToast('Email address is required', 'error');
      return;
    }
    if (trimmed === profileEmail) return;
    setEmailSaving(true);
    try {
      const res = await updateUserProfile({ email: trimmed });
      setBundle((prev) => ({ ...prev, overview: res.overview }));
      setEmail(trimmed);
      showToast('Email address updated');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Email update failed', 'error');
    } finally {
      setEmailSaving(false);
    }
  };

  const savePassword = async () => {
    setPwSaving(true);
    try {
      await changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
        confirmPassword: passwords.confirm,
      });
      setPasswords({ current: '', next: '', confirm: '' });
      showToast('Password updated successfully');
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Password update failed', 'error');
    } finally {
      setPwSaving(false);
    }
  };

  const toggle2fa = async () => {
    setTwoFaLoading(true);
    try {
      const enabled = !twoFactorEnabled;
      const res = await enableTwoFactor(enabled);
      setBundle((prev) => ({ ...prev, security: res.security }));
      showToast(enabled ? 'Two-factor authentication enabled' : 'Two-factor authentication disabled');
    } catch (e) {
      showToast(e instanceof Error ? e.message : '2FA update failed', 'error');
    } finally {
      setTwoFaLoading(false);
    }
  };

  const logoutOthers = async () => {
    if (otherSessions.length === 0) return;
    setLoggingOutOthers(true);
    try {
      let nextSessions = sessions;
      for (const s of otherSessions) {
        const res = await revokeSession(s.id);
        nextSessions = res.sessions;
      }
      setBundle((prev) => ({ ...prev, sessions: nextSessions }));
      showToast('Other sessions signed out');
    } catch {
      showToast('Could not revoke sessions', 'error');
    } finally {
      setLoggingOutOthers(false);
    }
  };

  const revokeOne = async (sessionId: string) => {
    setRevokingId(sessionId);
    try {
      const res = await revokeSession(sessionId);
      setBundle((prev) => ({ ...prev, sessions: res.sessions }));
      showToast('Session revoked');
    } catch {
      showToast('Could not revoke session', 'error');
    } finally {
      setRevokingId(null);
    }
  };

  const logoutCurrent = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const passwordLabels = {
    current: 'Current password',
    next: 'New password',
    confirm: 'Confirm new password',
  } as const;

  const renderPasswordField = (key: keyof typeof passwords) => (
    <label key={key} className="account-security-field">
      <span className="account-security-field__label">{passwordLabels[key]}</span>
      <div className="account-security-field__password">
        <input
          type={show[key] ? 'text' : 'password'}
          className="account-security-field__input"
          value={passwords[key]}
          onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
          autoComplete={key === 'current' ? 'current-password' : 'new-password'}
        />
        <button
          type="button"
          className="account-security-field__toggle"
          onClick={() => setShow({ ...show, [key]: !show[key] })}
          aria-label={`${show[key] ? 'Hide' : 'Show'} ${passwordLabels[key]}`}
        >
          {show[key] ? <EyeOff size={15} strokeWidth={1.5} /> : <Eye size={15} strokeWidth={1.5} />}
        </button>
      </div>
    </label>
  );

  return (
    <div className="account-security">
      <section className="account-security-panel" aria-labelledby="security-email-heading">
        <span className="account-security-panel__icon" aria-hidden>
          <Mail size={17} strokeWidth={1.5} />
        </span>
        <header className="account-security-panel__copy">
          <h3 id="security-email-heading" className="account-security-panel__title">Email address</h3>
          <p className="account-security-panel__desc">Used for sign-in and account notifications.</p>
        </header>
        <div className="account-security-panel__body">
          <div className="account-security-compose">
            <input
              type="email"
              className="account-security-field__input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              aria-label="Email address"
            />
            <button
              type="button"
              className="account-security-btn account-security-btn--primary"
              onClick={saveEmail}
              disabled={emailSaving || email.trim() === profileEmail}
            >
              {emailSaving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </div>
      </section>

      <section className="account-security-panel" aria-labelledby="security-password-heading">
        <span className="account-security-panel__icon" aria-hidden>
          <KeyRound size={17} strokeWidth={1.5} />
        </span>
        <header className="account-security-panel__copy">
          <h3 id="security-password-heading" className="account-security-panel__title">Password</h3>
          <p className="account-security-panel__desc">At least 8 characters with letters, numbers, and symbols.</p>
        </header>
        <div className="account-security-panel__body account-security-panel__body--stack">
          {renderPasswordField('current')}
          <div className="account-security-fields-split">
            {renderPasswordField('next')}
            {renderPasswordField('confirm')}
          </div>
          {passwords.next ? (
            <div className="account-security-strength" aria-live="polite">
              <div className="account-security-strength__track">
                <span className="account-security-strength__fill" style={{ width: `${strength.pct}%` }} />
              </div>
              <span className="account-security-strength__label">{strength.label}</span>
            </div>
          ) : null}
          <div className="account-security-panel__footer">
            <button
              type="button"
              className="account-security-btn account-security-btn--primary"
              onClick={savePassword}
              disabled={pwSaving}
            >
              {pwSaving ? 'Saving…' : 'Update password'}
            </button>
          </div>
        </div>
      </section>

      <section className="account-security-panel account-security-panel--inline" aria-labelledby="security-2fa-heading">
        <span className="account-security-panel__icon" aria-hidden>
          <ShieldCheck size={17} strokeWidth={1.5} />
        </span>
        <header className="account-security-panel__copy">
          <h3 id="security-2fa-heading" className="account-security-panel__title">Two-factor authentication</h3>
          <p className="account-security-panel__desc">
            {twoFactorEnabled
              ? 'A verification step is required when signing in.'
              : 'Add a verification step for stronger protection.'}
          </p>
        </header>
        <div className="account-security-panel__control">
          <span className="account-security-status">{twoFactorEnabled ? 'On' : 'Off'}</span>
          <button
            type="button"
            role="switch"
            aria-checked={twoFactorEnabled}
            aria-label="Two-factor authentication"
            className={`account-switch account-switch--security${twoFactorEnabled ? ' is-on' : ''}`}
            disabled={twoFaLoading}
            onClick={toggle2fa}
          >
            <span className="account-switch__thumb" />
          </button>
        </div>
      </section>

      <section className="account-security-panel account-security-panel--sessions" aria-labelledby="security-sessions-heading">
        <span className="account-security-panel__icon" aria-hidden>
          <Monitor size={17} strokeWidth={1.5} />
        </span>
        <header className="account-security-sessions__head">
          <div className="account-security-panel__copy">
            <h3 id="security-sessions-heading" className="account-security-panel__title">
              Active sessions
              <span className="account-security-panel__meta">{sessionCountLabel}</span>
            </h3>
            <p className="account-security-panel__desc">Devices where you are currently signed in.</p>
          </div>
          {otherSessions.length > 0 ? (
            <button
              type="button"
              className="account-security-text-btn"
              onClick={logoutOthers}
              disabled={loggingOutOthers}
            >
              {loggingOutOthers ? 'Signing out…' : 'Sign out others'}
            </button>
          ) : null}
        </header>
        <ul className="account-security-sessions" role="list">
          {sessions.map((session) => (
            <li
              key={session.id}
              className={`account-security-session${session.isCurrent ? ' account-security-session--current' : ''}`}
            >
              <span className="account-security-session__dot" aria-hidden />
              <div className="account-security-session__main">
                <p className="account-security-session__device">
                  {session.deviceName}
                  {session.isCurrent ? <span className="account-security-session__badge">This device</span> : null}
                </p>
                <p className="account-security-session__meta">
                  {session.browser} · {session.os} · {session.location}
                </p>
                <p className="account-security-session__time">
                  Last active {formatLastActive(session.lastActive)}
                </p>
              </div>
              <div className="account-security-session__action">
                {session.isCurrent ? (
                  <button type="button" className="account-security-text-btn" onClick={logoutCurrent}>
                    <LogOut size={14} strokeWidth={1.5} aria-hidden />
                    Sign out
                  </button>
                ) : (
                  <button
                    type="button"
                    className="account-security-text-btn"
                    onClick={() => revokeOne(session.id)}
                    disabled={revokingId === session.id}
                  >
                    {revokingId === session.id ? 'Revoking…' : 'Revoke'}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
