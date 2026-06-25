'use client';

import { useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { usePermissions } from '@/components/rbac/PermissionsContext';

type Props = {
  permission?: string;
  anyPermission?: string[];
  allPermissions?: string[];
  fallback?: ReactNode;
  redirectTo?: string;
  children: ReactNode;
};

export default function PermissionGuard({
  permission,
  anyPermission,
  allPermissions,
  fallback,
  redirectTo = '/unauthorized',
  children,
}: Props) {
  const router = useRouter();
  const { loading, hasPermission, hasAnyPermission, hasAllPermissions } = usePermissions();

  const allowed = (() => {
    if (loading) return null;
    if (permission) return hasPermission(permission);
    if (anyPermission?.length) return hasAnyPermission(anyPermission);
    if (allPermissions?.length) return hasAllPermissions(allPermissions);
    return true;
  })();

  useEffect(() => {
    if (allowed === false && redirectTo && !fallback) {
      router.replace(redirectTo);
    }
  }, [allowed, redirectTo, fallback, router]);

  if (loading || allowed === null) {
    return (
      <div className="perm-guard-loading" role="status" aria-label="Checking permissions">
        <span className="perm-guard-loading__spinner" aria-hidden />
      </div>
    );
  }

  if (!allowed) {
    return fallback ?? null;
  }

  return <>{children}</>;
}
