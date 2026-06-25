'use client';

import Link from 'next/link';
import {
  AlertCircle,
  FileQuestion,
  LogIn,
  RefreshCw,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import type { AppErrorIcon, AppErrorPresentation } from '@/lib/errors/appErrorPresentation';

const ICONS: Record<AppErrorIcon, LucideIcon> = {
  network: WifiOff,
  session: LogIn,
  missing: FileQuestion,
  refresh: RefreshCw,
  generic: AlertCircle,
};

type Props = {
  presentation: AppErrorPresentation;
  onRetry?: () => void;
  minHeight?: string;
};

export default function AppErrorState({ presentation, onRetry, minHeight }: Props) {
  const Icon = ICONS[presentation.icon];

  return (
    <div className="error-state-page" style={minHeight ? { minHeight } : undefined}>
      <section className="error-state" aria-labelledby="app-error-title">
        <article className="error-state__card">
          <header className="error-state__header">
            <div className="error-state__icon-wrap error-state__icon-wrap--error" aria-hidden>
              <Icon size={20} strokeWidth={1.75} />
            </div>
            <div className="error-state__intro">
              <p className="error-state__category">{presentation.category}</p>
              <h1 id="app-error-title" className="error-state__title">
                {presentation.title}
              </h1>
            </div>
          </header>

          <p className="error-state__message">{presentation.message}</p>

          {presentation.detail ? (
            <p className="error-state__detail" role="note">
              {presentation.detail}
            </p>
          ) : null}

          {presentation.reference ? (
            <div className="error-state__meta">
              <span className="error-state__meta-label">Reference</span>
              <code className="error-state__reference">{presentation.reference}</code>
            </div>
          ) : null}

          <footer className="error-state__footer">
            {onRetry ? (
              <button type="button" className="error-state__btn error-state__btn--primary" onClick={onRetry}>
                <RefreshCw size={15} strokeWidth={1.75} aria-hidden />
                Try again
              </button>
            ) : null}
            <Link href="/" className="error-state__btn error-state__btn--secondary">
              Go to home
            </Link>
          </footer>
        </article>
      </section>
    </div>
  );
}
