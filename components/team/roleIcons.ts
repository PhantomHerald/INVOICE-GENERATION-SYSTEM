import {
  BadgeCheck,
  Briefcase,
  Calculator,
  Crown,
  Eye,
  Package,
  Shield,
  TrendingUp,
  UserCog,
  Users,
  type LucideIcon,
} from 'lucide-react';

export type RoleIconKey =
  | 'shield'
  | 'crown'
  | 'briefcase'
  | 'calculator'
  | 'trending'
  | 'eye'
  | 'users'
  | 'user-cog'
  | 'package'
  | 'badge';

export const ROLE_ICON_OPTIONS: { key: RoleIconKey; label: string; Icon: LucideIcon }[] = [
  { key: 'shield', label: 'Shield', Icon: Shield },
  { key: 'crown', label: 'Crown', Icon: Crown },
  { key: 'briefcase', label: 'Briefcase', Icon: Briefcase },
  { key: 'calculator', label: 'Calculator', Icon: Calculator },
  { key: 'trending', label: 'Sales', Icon: TrendingUp },
  { key: 'eye', label: 'Viewer', Icon: Eye },
  { key: 'users', label: 'Team', Icon: Users },
  { key: 'user-cog', label: 'Manager', Icon: UserCog },
  { key: 'package', label: 'Services', Icon: Package },
  { key: 'badge', label: 'Badge', Icon: BadgeCheck },
];

const ICON_MAP = Object.fromEntries(ROLE_ICON_OPTIONS.map((o) => [o.key, o.Icon])) as Record<
  RoleIconKey,
  LucideIcon
>;

export function getRoleIcon(key: string | null | undefined): LucideIcon {
  if (key && key in ICON_MAP) return ICON_MAP[key as RoleIconKey];
  return Shield;
}

export function permissionTagTone(id: string): 'purple' | 'blue' | 'red' | 'amber' | 'green' | 'slate' {
  const action = id.split('.').pop() ?? id;
  if (['delete', 'remove', 'disable', 'cancel', 'refund'].includes(action)) return 'red';
  if (['edit', 'update', 'manage'].includes(action)) return 'blue';
  if (['create', 'invite', 'add', 'send', 'convert'].includes(action)) return 'purple';
  if (['approve', 'assign', 'assign_roles'].includes(action)) return 'amber';
  if (['export', 'download'].includes(action)) return 'green';
  if (['view', 'financial', 'sales', 'clients'].includes(action)) return 'purple';
  return 'slate';
}
