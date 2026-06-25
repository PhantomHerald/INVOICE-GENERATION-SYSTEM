'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAccountActivity } from '@/lib/account/accountService';
import type { ActivityLogItem, PaginatedActivity } from '@/lib/account/types';
import AccountSelect from '../AccountSelect';

const TYPE_LABELS: Record<ActivityLogItem['type'], string> = {
  login: 'Login',
  password_change: 'Password',
  profile_update: 'Profile',
  invoice_created: 'Invoice',
  customer_created: 'Customer',
  subscription_change: 'Subscription',
  business_update: 'Business',
};

export default function AccountActivitySection() {
  const [data, setData] = useState<PaginatedActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [type, setType] = useState<ActivityLogItem['type'] | 'all'>('all');
  const [page, setPage] = useState(1);

  const typeOptions = useMemo(
    () => [
      { value: 'all', label: 'All types' },
      ...Object.entries(TYPE_LABELS).map(([value, label]) => ({ value, label })),
    ],
    [],
  );

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAccountActivity({ q, type, page, pageSize: 10 });
      setData(res);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load activity');
    } finally {
      setLoading(false);
    }
  }, [q, type, page]);

  useEffect(() => {
    void load();
  }, [load]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

  return (
    <div className="account-section">
      <article className="account-block">
        <h2 className="account-block__title">Activity Log</h2>
        <div className="account-filters">
          <input
            className="account-field__input"
            placeholder="Search activity…"
            value={q}
            onChange={(e) => { setQ(e.target.value); setPage(1); }}
          />
          <AccountSelect
            ariaLabel="Filter by activity type"
            value={type}
            options={typeOptions}
            onChange={(next) => {
              setType(next as typeof type);
              setPage(1);
            }}
          />
        </div>

        {loading ? <div className="account-skeleton-list" aria-hidden /> : null}
        {error ? <p className="account-error" role="alert">{error}</p> : null}

        {!loading && !error && data?.items.length === 0 ? (
          <p className="account-empty">No activity found for your filters.</p>
        ) : null}

        {!loading && data && data.items.length > 0 ? (
          <ul className="account-timeline" role="list">
            {data.items.map((item) => (
              <li key={item.id} className="account-timeline__item">
                <div className="account-timeline__dot" aria-hidden />
                <div className="account-timeline__body">
                  <div className="account-timeline__row">
                              <span className="account-pill">{TYPE_LABELS[item.type]}</span>
                    <time dateTime={item.at}>{new Date(item.at).toLocaleString()}</time>
                  </div>
                  <p className="account-timeline__desc">{item.description}</p>
                  <span className="account-muted">By {item.actor}</span>
                </div>
              </li>
            ))}
          </ul>
        ) : null}

        {data && data.total > data.pageSize ? (
          <div className="account-pagination">
            <button type="button" className="btn btn-outline account-btn-sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
            <span className="account-muted">Page {page} of {totalPages}</span>
            <button type="button" className="btn btn-outline account-btn-sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Next</button>
          </div>
        ) : null}
      </article>
    </div>
  );
}
