import PermissionGuard from '@/components/rbac/PermissionGuard';
import TeamShell from '@/components/team/TeamShell';
import TeamMembersSection from '@/components/team/TeamMembersSection';

export default function TeamPage() {
  return (
    <PermissionGuard permission="users.view">
      <TeamShell
        title="Team directory"
        subtitle="Manage people in your organization, assign roles, and invite new members."
      >
        <TeamMembersSection />
      </TeamShell>
    </PermissionGuard>
  );
}
