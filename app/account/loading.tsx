import '@/components/account/account.css';

export default function AccountLoading() {
  return (
    <div className="account-page account-loading-shell" role="status" aria-live="polite" aria-label="Loading account">
      <div className="account-layout">
        <aside className="account-sidebar">
          <div className="account-skeleton-list" style={{ height: '1.2rem', width: '70%', marginBottom: '1rem' }} />
          <div className="account-skeleton-list" style={{ height: '220px' }} />
        </aside>
        <main className="account-main">
          <header className="account-main__header">
            <div className="account-skeleton-list" style={{ height: '1.35rem', width: '38%' }} />
          </header>
          <div className="account-main__body">
            <div className="account-skeleton-list" style={{ height: '1rem', width: '52%', marginBottom: '1rem' }} />
            <div className="account-skeleton-list" style={{ height: '240px' }} />
          </div>
        </main>
      </div>
    </div>
  );
}
