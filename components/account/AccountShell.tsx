'use client';

import { useCallback, useTransition } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ACCOUNT_NAV_ITEMS, parseAccountSection, sectionTitle } from '@/lib/account/sections';
import { AccountProvider, useAccount } from './AccountContext';
import AccountOverviewSection from './sections/AccountOverviewSection';
import AccountPersonalSection from './sections/AccountPersonalSection';
import AccountSecuritySection from './sections/AccountSecuritySection';
import AccountBusinessSection from './sections/AccountBusinessSection';
import AccountBillingSection from './sections/AccountBillingSection';
import AccountActivitySection from './sections/AccountActivitySection';
import AccountNotificationsSection from './sections/AccountNotificationsSection';
import AccountSupportSection from './sections/AccountSupportSection';
import AccountDangerSection from './sections/AccountDangerSection';
import type { AccountBundle, AccountSectionId } from '@/lib/account/types';
import './account.css';

type Props = {
  initialBundle: AccountBundle;
};

function SectionPanel({ section }: { section: AccountSectionId }) {
  switch (section) {
    case 'overview':
      return <AccountOverviewSection />;
    case 'personal':
      return <AccountPersonalSection />;
    case 'security':
      return <AccountSecuritySection />;
    case 'business':
      return <AccountBusinessSection />;
    case 'billing':
      return <AccountBillingSection />;
    case 'activity':
      return <AccountActivitySection />;
    case 'notifications':
      return <AccountNotificationsSection />;
    case 'support':
      return <AccountSupportSection />;
    case 'danger':
      return <AccountDangerSection />;
    default:
      return <AccountOverviewSection />;
  }
}

function AccountLayout() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const { isSaving } = useAccount();
  const activeSection = parseAccountSection(searchParams.get('section'));

  const navigate = useCallback(
    (section: AccountSectionId) => {
      const params = new URLSearchParams(searchParams.toString());
      if (section === 'overview') params.delete('section');
      else params.set('section', section);
      const qs = params.toString();
      startTransition(() => {
        router.push(qs ? `/account?${qs}` : '/account', { scroll: false });
      });
    },
    [router, searchParams],
  );

  const showSaving = isSaving || isPending;
  const pageTitle = sectionTitle(activeSection);

  return (
    <div className="account-page">
      <div className="account-layout">
        <aside className="account-sidebar" aria-label="Account navigation">
          <h1 className="account-sidebar__title">User profile management</h1>
          <nav>
            <ul className="account-nav__list" role="list">
              {ACCOUNT_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeSection;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      className={`account-nav__btn${isActive ? ' is-active' : ''}${
                        item.id === 'danger' ? ' account-nav__btn--muted' : ''
                      }`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => navigate(item.id)}
                    >
                      <Icon size={18} strokeWidth={1.75} aria-hidden />
                      <span>{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <main
          className={`account-main${showSaving ? ' account-main--saving' : ''}${
            activeSection === 'security' ? ' account-main--security' : ''
          }${activeSection === 'overview' ? ' account-main--overview' : ''}`}
        >
          <header className="account-main__header">
            <h2
              className={`account-main__title${
                activeSection === 'security' || activeSection === 'overview' ? ' account-main__title--light' : ''
              }`}
            >
              {pageTitle}
            </h2>
            {showSaving ? (
              <span className="account-saving" role="status" aria-live="polite">
                <span className="account-saving__spinner" aria-hidden />
                Saving changes
              </span>
            ) : null}
          </header>

          <div className="account-main__body" key={activeSection}>
            <SectionPanel section={activeSection} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default function AccountShell({ initialBundle }: Props) {
  return (
    <AccountProvider initialBundle={initialBundle}>
      <AccountLayout />
    </AccountProvider>
  );
}
