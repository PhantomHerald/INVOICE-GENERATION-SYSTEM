const AVATAR_COLORS = [
  '#5B8DEF',
  '#E85D75',
  '#6BCB77',
  '#F4A261',
  '#9B59B6',
  '#3498DB',
  '#E67E22',
  '#1ABC9C',
  '#8E6BF0',
  '#D35400',
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

export function avatarColorForSeed(seed: string): string {
  const normalized = seed.trim().toLowerCase() || 'default';
  return AVATAR_COLORS[hashString(normalized) % AVATAR_COLORS.length];
}

export function initialsFromPerson(firstName: string, lastName: string, email: string): string {
  const f = firstName.trim();
  const l = lastName.trim();
  if (f && l) return `${f[0]}${l[0]}`.toUpperCase();
  if (f.length >= 2) return f.slice(0, 2).toUpperCase();
  if (f) return `${f[0]}${(l[0] ?? email[0] ?? '?')}`.toUpperCase();
  if (l.length >= 2) return l.slice(0, 2).toUpperCase();
  if (l) return `${l[0]}${(email[0] ?? '?')}`.toUpperCase();
  const e = email.trim();
  return e.length >= 2 ? e.slice(0, 2).toUpperCase() : e ? `${e[0]}?`.toUpperCase() : '?';
}

export function initialsFromBusinessName(businessName: string): string {
  const trimmed = businessName.trim();
  if (!trimmed) return 'BZ';
  const words = trimmed.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0] ?? ''}${words[1][0] ?? ''}`.toUpperCase();
  }
  if (trimmed.length >= 2) return trimmed.slice(0, 2).toUpperCase();
  return trimmed[0].toUpperCase();
}
