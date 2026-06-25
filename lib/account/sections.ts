import type { AccountSectionId } from './types';
import {
  Activity,
  AlertTriangle,
  Bell,
  Building2,
  CreditCard,
  Headphones,
  LayoutDashboard,
  Shield,
  User,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type AccountNavItem = {
  id: AccountSectionId;
  label: string;
  icon: LucideIcon;
};

export const ACCOUNT_NAV_ITEMS: AccountNavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'personal', label: 'Personal info', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'business', label: 'Business', icon: Building2 },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'activity', label: 'Activity', icon: Activity },
  { id: 'support', label: 'Support', icon: Headphones },
  { id: 'danger', label: 'Delete account', icon: AlertTriangle },
];

export const ACCOUNT_SECTION_LABELS: Record<AccountSectionId, string> = Object.fromEntries(
  ACCOUNT_NAV_ITEMS.map((item) => [item.id, item.label]),
) as Record<AccountSectionId, string>;

const SECTION_TITLES: Partial<Record<AccountSectionId, string>> = {
  personal: 'Personal information',
  security: 'Security',
  business: 'Business profile',
  billing: 'Subscription & billing',
  notifications: 'Notification preferences',
  activity: 'Activity log',
  support: 'Help & support',
  danger: 'Delete account',
};

export function sectionTitle(id: AccountSectionId): string {
  return SECTION_TITLES[id] ?? ACCOUNT_SECTION_LABELS[id];
}

export function parseAccountSection(value: string | null | undefined): AccountSectionId {
  const valid = ACCOUNT_NAV_ITEMS.map((i) => i.id);
  if (value && valid.includes(value as AccountSectionId)) return value as AccountSectionId;
  return 'overview';
}
