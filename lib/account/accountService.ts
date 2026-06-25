import type {
  AccountBundle,
  ActivityQuery,
  ChangePasswordInput,
  NotificationSettings,
  PaginatedActivity,
  SupportRequestInput,
  UpdateBusinessInput,
  UpdateProfileInput,
} from '@/lib/account/types';

async function parseJson<T>(res: Response): Promise<T> {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message = typeof (body as { message?: string }).message === 'string'
      ? (body as { message: string }).message
      : 'Request failed';
    throw new Error(message);
  }
  return body as T;
}

export async function getAccountBundle(): Promise<AccountBundle> {
  const res = await fetch('/api/account', { cache: 'no-store' });
  return parseJson<AccountBundle>(res);
}

export async function updateUserProfile(input: UpdateProfileInput) {
  const res = await fetch('/api/account/profile', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<{ ok: boolean; overview: AccountBundle['overview'] }>(res);
}

export async function uploadAccountImage(file: File, kind: 'profile' | 'logo') {
  const form = new FormData();
  form.set('file', file);
  form.set('kind', kind);
  const res = await fetch('/api/account/upload', { method: 'POST', body: form });
  return parseJson<{ ok: boolean; url: string }>(res);
}

export async function updateBusinessProfile(input: UpdateBusinessInput) {
  const res = await fetch('/api/account/business', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<{ ok: boolean; business: AccountBundle['overview']['business'] }>(res);
}

export async function changePassword(input: ChangePasswordInput) {
  const res = await fetch('/api/account/password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<{ ok: boolean; strength: string }>(res);
}

export async function enableTwoFactor(enabled: boolean) {
  const res = await fetch('/api/account/security/2fa', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ enabled }),
  });
  return parseJson<{ ok: boolean; security: { twoFactorEnabled: boolean } }>(res);
}

export async function disableTwoFactor() {
  return enableTwoFactor(false);
}

export async function getBillingHistory() {
  const res = await fetch('/api/account/billing', { cache: 'no-store' });
  return parseJson<AccountBundle['billing']>(res);
}

export async function getAccountActivity(query: ActivityQuery = {}) {
  const params = new URLSearchParams();
  if (query.q) params.set('q', query.q);
  if (query.type && query.type !== 'all') params.set('type', query.type);
  if (query.page) params.set('page', String(query.page));
  if (query.pageSize) params.set('pageSize', String(query.pageSize));
  const res = await fetch(`/api/account/activity?${params}`, { cache: 'no-store' });
  return parseJson<PaginatedActivity>(res);
}

export async function updateNotificationSettings(patch: Partial<NotificationSettings>) {
  const res = await fetch('/api/account/notifications', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(patch),
  });
  return parseJson<{ ok: boolean; notifications: NotificationSettings }>(res);
}

export async function revokeSession(sessionId: string) {
  const res = await fetch(`/api/account/sessions?id=${encodeURIComponent(sessionId)}`, {
    method: 'DELETE',
  });
  return parseJson<{ ok: boolean; sessions: AccountBundle['sessions'] }>(res);
}

export async function submitSupportRequest(input: SupportRequestInput) {
  const res = await fetch('/api/account/support', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  return parseJson<{ ok: boolean; ticketId: string }>(res);
}

export async function deactivateAccount(confirmation: string) {
  const res = await fetch('/api/account/deactivate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmation }),
  });
  return parseJson<{ ok: boolean; status: string }>(res);
}

export async function deleteAccount(confirmation: string) {
  const res = await fetch('/api/account/delete', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ confirmation }),
  });
  return parseJson<{ ok: boolean; status: string }>(res);
}

// Aliases matching requested hook names
export const getCurrentUser = getAccountBundle;
