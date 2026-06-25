'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  Home,
  LayoutGrid,
  Receipt,
  Search,
  Users,
} from 'lucide-react';
import './not-found.css';

const QUICK_LINKS = [
  { href: '/', label: 'Dashboard', icon: LayoutGrid },
  { href: '/invoices', label: 'Invoices', icon: FileText },
  { href: '/clients', label: 'Clients', icon: Users },
  { href: '/receipts', label: 'Receipts', icon: Receipt },
  { href: '/search', label: 'Search', icon: Search },
] as const;

export default function NotFound() {
  const router = useRouter();

  return (
    <section className="nf-page" aria-labelledby="nf-title">
      <div className="nf-page__bg" aria-hidden>
        <span className="nf-page__orb nf-page__orb--1" />
        <span className="nf-page__orb nf-page__orb--2" />
        <span className="nf-page__grid" />
      </div>

      <div className="nf-card">
        <div className="nf-card__visual" aria-hidden>
          <div className="nf-doc-stack">
            <div className="nf-doc nf-doc--back" />
            <div className="nf-doc nf-doc--mid" />
            <div className="nf-doc nf-doc--front">
              <div className="nf-doc__header">
                <span className="nf-doc__dot" />
                <span className="nf-doc__dot" />
                <span className="nf-doc__dot" />
              </div>
              <div className="nf-doc__line nf-doc__line--short" />
              <div className="nf-doc__line" />
              <div className="nf-doc__line" />
              <div className="nf-doc__line nf-doc__line--muted" />
              <div className="nf-doc__stamp">?</div>
            </div>
          </div>

          <div className="nf-code">
            <span className="nf-code__label">Error</span>
            <span className="nf-code__value">404</span>
          </div>
        </div>

        <div className="nf-card__body">
          <p className="nf-eyebrow">Page not found</p>
          <h1 id="nf-title" className="nf-title">
            This record doesn&apos;t exist
          </h1>
          <p className="nf-lead">
            The page you&apos;re looking for may have been moved, removed, or the URL might be
            mistyped — like an invoice number that was never issued.
          </p>

          <div className="nf-actions">
            <button
              type="button"
              className="btn btn-outline nf-btn"
              onClick={() => router.back()}
            >
              <ArrowLeft size={16} strokeWidth={2.2} aria-hidden />
              Go back
            </button>
            <Link href="/" className="btn btn-primary nf-btn">
              <Home size={16} strokeWidth={2.2} aria-hidden />
              Back to dashboard
            </Link>
          </div>

          <nav className="nf-quick" aria-label="Quick navigation">
            <span className="nf-quick__label">Jump to</span>
            <ul className="nf-quick__list">
              {QUICK_LINKS.map(({ href, label, icon: Icon }) => (
                <li key={href}>
                  <Link href={href} className="nf-quick__link">
                    <Icon size={14} strokeWidth={2.2} aria-hidden />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </section>
  );
}
