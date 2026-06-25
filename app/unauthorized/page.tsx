import Link from 'next/link';
import { ShieldX } from 'lucide-react';
import '@/components/errors/error-state.css';
import './unauthorized.css';

export default function UnauthorizedPage() {
  return (
    <div className="unauthorized-page">
      <section className="error-state" aria-labelledby="unauthorized-title">
        <article className="error-state__card unauthorized-card">
          <header className="error-state__header">
            <div className="error-state__icon-wrap error-state__icon-wrap--error" aria-hidden>
              <ShieldX size={20} strokeWidth={1.75} />
            </div>
            <div className="error-state__intro">
              <p className="error-state__category">Access restricted</p>
              <h1 id="unauthorized-title" className="error-state__title">
                You don&apos;t have permission to view this page
              </h1>
            </div>
          </header>
          <p className="error-state__message error-state__message--full">
            Your role doesn&apos;t include the permissions required for this area. Contact your organization
            administrator if you believe this is a mistake.
          </p>
          <footer className="error-state__footer error-state__footer--full">
            <Link href="/" className="error-state__btn error-state__btn--primary">
              Go to dashboard
            </Link>
            <Link href="/account" className="error-state__btn error-state__btn--secondary">
              Account settings
            </Link>
          </footer>
        </article>
      </section>
    </div>
  );
}
