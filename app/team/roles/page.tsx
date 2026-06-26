import PermissionGuard from '@/components/rbac/PermissionGuard';
import TeamShell from '@/components/team/TeamShell';
import TeamRolesSection from '@/components/team/TeamRolesSection';

export default function TeamRolesPage() {
  return (
    <PermissionGuard permission="roles.view">
      <TeamShell
        title="Roles"
        subtitle="Use roles to group permissions and assign them to your team."
        flush
      >
        <TeamRolesSection />
      </TeamShell>
    </PermissionGuard>
  );
}
