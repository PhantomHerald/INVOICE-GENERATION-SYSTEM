'use client';

import Link from 'next/link';
import { Database, RefreshCw } from 'lucide-react';

type Props = {
  onRetry?: () => void;
};

export default function DatabaseUnavailable({ onRetry }: Props) {
  return (
    <div className="error-state-page">
      <section className="error-state" aria-labelledby="db-unavail-title">
        <article className="error-state__card">
          <header className="error-state__header">
            <div className="error-state__icon-wrap error-state__icon-wrap--accent" aria-hidden>
              <Database size={20} strokeWidth={1.75} />
              <span className="error-state__pulse" />
            </div>
            <div className="error-state__intro">
              <p className="error-state__category error-state__category--neutral">Database connection</p>
              <h1 id="db-unavail-title" className="error-state__title">
                Waking up your workspace
              </h1>
            </div>
          </header>

          <p className="error-state__message error-state__message--full">
            We couldn&apos;t reach the database right now. On Neon&apos;s free tier the database sleeps
            after inactivity, so the first request can take 15–20 seconds. Wait a moment, then try
            again.
          </p>

          <footer className="error-state__footer error-state__footer--full">
            <button type="button" className="error-state__btn error-state__btn--primary" onClick={onRetry}>
              <RefreshCw size={15} strokeWidth={1.75} aria-hidden />
              Try again
            </button>
            <Link href="/" className="error-state__btn error-state__btn--secondary">
              Go to home
            </Link>
          </footer>
        </article>
      </section>
    </div>
  );
}
