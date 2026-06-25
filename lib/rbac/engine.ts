export type RoleSummary = {
  id: string;
  slug: string;
  name: string;
};

export function toPermissionSet(permissions: string[]): Set<string> {
  return new Set(permissions);
}

export function hasPermission(permissions: string[] | Set<string>, permission: string): boolean {
  const set = permissions instanceof Set ? permissions : toPermissionSet(permissions);
  return set.has(permission);
}

export function hasAnyPermission(permissions: string[] | Set<string>, required: string[]): boolean {
  return required.some((p) => hasPermission(permissions, p));
}

export function hasAllPermissions(permissions: string[] | Set<string>, required: string[]): boolean {
  return required.every((p) => hasPermission(permissions, p));
}

export function hasRole(roles: RoleSummary[], slug: string): boolean {
  return roles.some((r) => r.slug === slug);
}

export function hasAnyRole(roles: RoleSummary[], slugs: string[]): boolean {
  return slugs.some((slug) => hasRole(roles, slug));
}

/** Sidebar / route → minimum permission */
export const NAV_PERMISSION_MAP: Record<string, string | string[]> = {
  '/': 'dashboard.view',
  '/tasks': 'tasks.view',
  '/clients': 'clients.view',
  '/services': 'services.view',
  '/invoices': 'invoices.view',
  '/receipts': 'receipts.view',
  '/finance': 'dashboard.financial.view',
  '/team': 'users.view',
  '/team/roles': 'roles.view',
  '/team/audit': 'audit.view',
  '/account': 'organization.view',
};

export function canAccessRoute(pathname: string, permissions: string[]): boolean {
  const exact = NAV_PERMISSION_MAP[pathname];
  if (exact) {
    return Array.isArray(exact) ? hasAnyPermission(permissions, exact) : hasPermission(permissions, exact);
  }
  for (const [prefix, perm] of Object.entries(NAV_PERMISSION_MAP)) {
    if (prefix !== '/' && pathname.startsWith(prefix)) {
      return Array.isArray(perm) ? hasAnyPermission(permissions, perm) : hasPermission(permissions, perm);
    }
  }
  return true;
}
