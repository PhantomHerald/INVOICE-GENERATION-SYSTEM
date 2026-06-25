'use client';

import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import type { AuthMeClientState } from '@/lib/auth/authMeClient';
import { effectivePermissions, qualifiesForFullAccess } from '@/lib/rbac/adminAccess';
import {
  hasAllPermissions,
  hasAnyPermission,
  hasAnyRole,
  hasPermission,
  hasRole,
  type RoleSummary,
} from '@/lib/rbac/engine';

type PermissionsContextValue = {
  authMe: AuthMeClientState;
  permissions: string[];
  roles: RoleSummary[];
  loading: boolean;
  isFullAccessAdmin: boolean;
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
  hasRole: (slug: string) => boolean;
  hasAnyRole: (slugs: string[]) => boolean;
};

const PermissionsContext = createContext<PermissionsContextValue | null>(null);

export function PermissionsProvider({
  authMe,
  children,
}: {
  authMe: AuthMeClientState;
  children: ReactNode;
}) {
  const roles = authMe?.authenticated ? (authMe.roles ?? []) : [];
  const membershipRole = authMe?.membershipRole ?? null;
  const assigned = authMe?.authenticated ? (authMe.permissions ?? []) : [];
  const loading = authMe === null;

  const permissions = useMemo(
    () => effectivePermissions(membershipRole, roles, assigned),
    [membershipRole, roles, assigned],
  );

  const isFullAccessAdmin =
    authMe?.isFullAccessAdmin === true || qualifiesForFullAccess(membershipRole, roles);

  const hasPermissionCb = useCallback(
    (p: string) => isFullAccessAdmin || hasPermission(permissions, p),
    [isFullAccessAdmin, permissions],
  );
  const hasAnyPermissionCb = useCallback(
    (ps: string[]) => isFullAccessAdmin || hasAnyPermission(permissions, ps),
    [isFullAccessAdmin, permissions],
  );
  const hasAllPermissionsCb = useCallback(
    (ps: string[]) => isFullAccessAdmin || hasAllPermissions(permissions, ps),
    [isFullAccessAdmin, permissions],
  );
  const hasRoleCb = useCallback((slug: string) => hasRole(roles, slug), [roles]);
  const hasAnyRoleCb = useCallback((slugs: string[]) => hasAnyRole(roles, slugs), [roles]);

  const value = useMemo(
    () => ({
      authMe,
      permissions,
      roles,
      loading,
      isFullAccessAdmin,
      hasPermission: hasPermissionCb,
      hasAnyPermission: hasAnyPermissionCb,
      hasAllPermissions: hasAllPermissionsCb,
      hasRole: hasRoleCb,
      hasAnyRole: hasAnyRoleCb,
    }),
    [
      authMe,
      permissions,
      roles,
      loading,
      isFullAccessAdmin,
      hasPermissionCb,
      hasAnyPermissionCb,
      hasAllPermissionsCb,
      hasRoleCb,
      hasAnyRoleCb,
    ],
  );

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
}

export function usePermissions() {
  const ctx = useContext(PermissionsContext);
  if (!ctx) {
    throw new Error('usePermissions must be used within PermissionsProvider');
  }
  return ctx;
}

export function usePermissionsSafe() {
  return useContext(PermissionsContext);
}
