'use client';

import { useRouter } from 'next/navigation';
import { FileText, SquarePen, Users, Wallet } from 'lucide-react';
import type { ReactNode } from 'react';
import { formatGhs } from '@/lib/formatGhs';
import type { AccountSectionId } from '@/lib/account/types';
import MetricSummaryCard from '@/components/dashboard/MetricSummaryCard';
import { useAccountDisplayName } from '../AccountInfoGrid';
import { useAccount } from '../AccountContext';
import '@/app/dashboard.css';

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

function planStatusLabel(status: string) {
  if (status === 'active') return 'Active';
  if (status === 'trialing') return 'Trialing';
  if (status === 'past_due') return 'Past due';
  if (status === 'cancelled') return 'Cancelled';
  return status;
}

function OverviewField({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="account-overview-field">
      <span className="account-overview-field__label">{label}</span>
      <span className="account-overview-field__value">{value}</span>
    </div>
  );
}

function OverviewCard({
  title,
  subtitle,
  editSection,
  onEdit,
  children,
}: {
  title: string;
  subtitle?: string;
  editSection?: AccountSectionId;
  onEdit: (section: AccountSectionId) => void;
  children: ReactNode;
}) {
  return (
    <article className="account-overview-card">
      <header className="account-overview-card__head">
        <div className="account-overview-card__titles">
          <h3 className="account-overview-card__title">{title}</h3>
          {subtitle ? <p className="account-overview-card__subtitle">{subtitle}</p> : null}
        </div>
        {editSection ? (
          <button
            type="button"
            className="account-overview-card__edit"
            aria-label={`Edit ${title.toLowerCase()}`}
            onClick={() => onEdit(editSection)}
          >
            <SquarePen size={15} strokeWidth={1.5} aria-hidden />
          </button>
        ) : null}
      </header>
      {children}
    </article>
  );
}

export default function AccountOverviewSection() {
  const router = useRouter();
  const { bundle } = useAccount();
  const { profile, business, stats, plan } = bundle.overview;
  const fullName = useAccountDisplayName(profile);

  const goToSection = (section: AccountSectionId) => {
    router.push(section === 'overview' ? '/account' : `/account?section=${section}`, { scroll: false });
  };

  return (
    <div className="account-section account-overview">
      <article className="account-overview-card">
        <header className="account-overview-card__head">
          <div className="account-overview-card__titles">
            <h3 className="account-overview-card__title">Activity overview</h3>
            <p className="account-overview-card__subtitle">Your performance statistics at a glance</p>
          </div>
        </header>
        <section className="account-overview-metrics dashboard-metrics-row" aria-label="Key metrics">
          <MetricSummaryCard
            label="Total revenue"
            value={formatGhs(stats.revenueGenerated)}
            accent="primary"
            icon={Wallet}
            trendLabel="Lifetime collected"
            trendTone="neutral"
            trendDirection="flat"
          />
          <MetricSummaryCard
            label="Total customers"
            value={String(stats.totalCustomers)}
            accent="trend"
            icon={Users}
            trendLabel="Active client accounts"
            trendTone="neutral"
            trendDirection="flat"
          />
          <MetricSummaryCard
            label="Total invoices generated"
            value={String(stats.totalInvoices)}
            accent="profit"
            icon={FileText}
            trendLabel="All time generated"
            trendTone="neutral"
            trendDirection="flat"
          />
        </section>
      </article>

      <OverviewCard title="Personal information" editSection="personal" onEdit={goToSection}>
        <div className="account-overview-fields">
          <OverviewField label="Full name" value={fullName} />
          <OverviewField label="Email address" value={profile.email} />
          <OverviewField label="Job title" value={profile.jobTitle ?? '—'} />
          <OverviewField label="Role" value={profile.role} />
          <OverviewField label="Phone number" value={profile.phone ?? '—'} />
          <OverviewField label="Timezone" value={profile.timezone} />
        </div>
      </OverviewCard>

      <OverviewCard title="Business information" editSection="business" onEdit={goToSection}>
        <div className="account-overview-fields">
          <OverviewField label="Business name" value={business.businessName} />
          <OverviewField label="Business email" value={business.businessEmail ?? '—'} />
          <OverviewField label="Phone number" value={business.businessPhone ?? '—'} />
          <OverviewField label="Industry" value={business.industry ?? '—'} />
          <OverviewField
            label="Website"
            value={
              business.website ? (
                <a
                  href={business.website}
                  className="account-overview-link"
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {business.website.replace(/^https?:\/\//, '')}
                </a>
              ) : (
                '—'
              )
            }
          />
          <OverviewField label="Tax ID" value={business.taxId ?? '—'} />
        </div>
      </OverviewCard>

      <OverviewCard title="Subscription details" editSection="billing" onEdit={goToSection}>
        <div className="account-overview-fields">
          <OverviewField label="Plan" value={plan.name} />
          <OverviewField label="Billing cycle" value={plan.billingCycle === 'yearly' ? 'Yearly' : 'Monthly'} />
          <OverviewField label="Status" value={planStatusLabel(plan.status)} />
          <OverviewField label="Member since" value={formatDate(profile.memberSince)} />
        </div>
      </OverviewCard>
    </div>
  );
}
