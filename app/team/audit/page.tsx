import PermissionGuard from '@/components/rbac/PermissionGuard';
import TeamShell from '@/components/team/TeamShell';
import TeamAuditSection from '@/components/team/TeamAuditSection';

export default function TeamAuditPage() {
  return (
    <PermissionGuard permission="audit.view">
      <TeamShell
        title="Audit logs"
        subtitle="Review security-sensitive activity across your workspace."
      >
        <TeamAuditSection />
      </TeamShell>
    </PermissionGuard>
  );
}
