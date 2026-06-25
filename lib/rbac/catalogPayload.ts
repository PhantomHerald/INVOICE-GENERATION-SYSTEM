import { ALL_PERMISSION_IDS, permissionsByModule } from '@/lib/rbac/permissionCatalog';
import { SYSTEM_ROLE_TEMPLATES } from '@/lib/rbac/defaultRoles';

export type PermissionCatalogPayload = {
  modules: {
    module: string;
    permissions: { id: string; name: string; description: string | null }[];
  }[];
  totalPermissions: number;
  totalModules: number;
  roleTemplates: {
    slug: string;
    name: string;
    description: string;
    permissionCount: number;
  }[];
};

/** Static permission catalog — safe for client and server. */
export function buildPermissionCatalogPayload(): PermissionCatalogPayload {
  const grouped = permissionsByModule();
  const modules = Array.from(grouped.entries()).map(([module, permissions]) => ({
    module,
    permissions: permissions.map(({ id, name, description }) => ({
      id,
      name,
      description,
    })),
  }));

  return {
    modules,
    totalPermissions: ALL_PERMISSION_IDS.length,
    totalModules: modules.length,
    roleTemplates: SYSTEM_ROLE_TEMPLATES.map((t) => ({
      slug: t.slug,
      name: t.name,
      description: t.description,
      permissionCount: t.permissions === '*' ? ALL_PERMISSION_IDS.length : t.permissions.length,
    })),
  };
}
