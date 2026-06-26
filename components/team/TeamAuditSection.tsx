'use client';

import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, Search } from 'lucide-react';

type AuditRow = {
  id: string;
  action: string;
  resource: string;
  resourceId: string | null;
  createdAt: string;
  ipAddress: string | null;
  user: { name: string; email: string } | null;
};

function formatWhen(date: string): string {
  return new Date(date).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function actionLabel(action: string): string {
  return action.replace(/\./g, ' · ');
}

export default function TeamAuditSection() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/audit?q=${encodeURIComponent(q)}&page=${page}&limit=25`,
        { cache: 'no-store' },
      );
      const body = await res.json();
      setLogs(body.logs ?? []);
      setTotalPages(body.pagination?.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [q, page]);

  useEffect(() => {
    const t = window.setTimeout(load, q ? 200 : 0);
    return () => window.clearTimeout(t);
  }, [load, q]);

  return (
    <section className="team-panel" aria-labelledby="audit-log-heading">
      <div className="team-panel__head team-panel__head--plain">
        <div className="team-panel__titles">
          <h3 id="audit-log-heading" className="team-panel__title">
            Activity log
          </h3>
          <p className="team-panel__desc">Security-sensitive actions recorded across your organization.</p>
        </div>
      </div>

      <div className="team-toolbar">
        <div className="team-search">
          <Search size={15} strokeWidth={1.75} aria-hidden />
          <input
            type="search"
            placeholder="Search actions, resources, or IDs…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            aria-label="Search audit logs"
          />
        </div>
      </div>

      {loading ? (
        <div className="team-loading" role="status">
          <span className="team-loading__spinner" aria-hidden />
          Loading audit trail…
        </div>
      ) : logs.length === 0 ? (
        <div className="team-empty">
          <div className="team-empty__icon" aria-hidden>
            <ClipboardList size={22} strokeWidth={1.5} />
          </div>
          <p className="team-empty__title">No audit events yet</p>
          <p className="team-empty__text">
            {q
              ? 'No events match your search. Try different keywords.'
              : 'Permission-sensitive actions will appear here automatically.'}
          </p>
        </div>
      ) : (
        <>
          <div className="team-panel__body">
            <div className="team-table-wrap">
              <table className="team-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>User</th>
                    <th>Action</th>
                    <th>Resource</th>
                    <th>IP</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log.id}>
                      <td className="team-table__when">{formatWhen(log.createdAt)}</td>
                      <td>
                        {log.user ? (
                          <div className="team-table__user">
                            <span className="team-table__user-name">{log.user.name}</span>
                            <span className="team-table__user-email">{log.user.email}</span>
                          </div>
                        ) : (
                          <span className="team-badge team-badge--muted">System</span>
                        )}
                      </td>
                      <td>
                        <span className="team-action-badge">{actionLabel(log.action)}</span>
                      </td>
                      <td>
                        <span className="team-table__resource">{log.resource}</span>
                        {log.resourceId ? (
                          <span className="team-table__resource-id">{log.resourceId}</span>
                        ) : null}
                      </td>
                      <td className="team-table__mono">{log.ipAddress ?? '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="team-pagination">
            <span className="team-pagination__info">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn-outline account-btn-sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn btn-outline account-btn-sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </section>
  );
}
