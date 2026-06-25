'use client';

import type { ReactNode } from 'react';
import { formatUserDisplayName } from '@/lib/formatUserDisplayName';

type Row = { label: string; value: ReactNode };

export default function AccountInfoGrid({ rows }: { rows: Row[] }) {
  return (
    <div className="account-info-grid">
      {rows.map((row) => (
        <div key={row.label} className="account-info-grid__row">
          <span className="account-info-grid__label">{row.label}</span>
          <span className="account-info-grid__value">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

export function AccountHeroAvatar({
  firstName,
  lastName,
  email,
  imageUrl,
}: {
  firstName: string;
  lastName: string;
  email: string;
  imageUrl?: string | null;
}) {
  const initials = `${(firstName[0] ?? email[0] ?? '?').toUpperCase()}${(lastName[0] ?? '').toUpperCase()}`;
  return (
    <div className="account-hero__avatar" aria-hidden>
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" />
      ) : (
        <span>{initials}</span>
      )}
    </div>
  );
}

export function useAccountDisplayName(profile: {
  firstName: string;
  lastName: string;
  email: string;
}) {
  return formatUserDisplayName(profile.firstName, profile.lastName) || profile.email;
}
