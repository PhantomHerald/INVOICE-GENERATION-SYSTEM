import '@/components/rbac/permission-guard.css';

export default function TeamLoading() {
  return (
    <div className="perm-guard-loading" style={{ minHeight: '50vh' }} role="status" aria-label="Loading team">
      <span className="perm-guard-loading__spinner" aria-hidden />
    </div>
  );
}
