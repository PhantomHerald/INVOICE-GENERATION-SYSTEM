'use client';

import {
  CalendarDays,
  CreditCard,
  Download,
  Eye,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { formatGhs } from '@/lib/formatGhs';
import { useAccount } from '../AccountContext';

function formatBillingDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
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

function billingStatusLabel(status: string) {
  if (status === 'paid') return 'Paid';
  if (status === 'pending') return 'Pending';
  if (status === 'failed') return 'Failed';
  return status;
}

function billingCycleLabel(cycle: string) {
  return cycle === 'yearly' ? 'Yearly' : 'Monthly';
}

function renewalHint(iso: string | null) {
  if (!iso) return null;
  const days = Math.ceil((new Date(iso).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Renews today';
  if (days === 1) return 'Renews in 1 day';
  return `Renews in ${days} days`;
}

function BillingSectionHead({
  id,
  icon: Icon,
  title,
  subtitle,
}: {
  id: string;
  icon: typeof CreditCard;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="account-billing-section-head">
      <h3 id={id} className="account-billing-section-head__title">
        <Icon size={16} strokeWidth={1.5} aria-hidden />
        {title}
      </h3>
      <p className="account-billing-section-head__subtitle">{subtitle}</p>
    </div>
  );
}

export default function AccountBillingSection() {
  const { bundle, showToast } = useAccount();
  const { plan, paymentMethods, history } = bundle.billing;
  const defaultPm = paymentMethods.find((p) => p.isDefault) ?? paymentMethods[0];
  const renewalNote = renewalHint(plan.nextRenewalDate);
  const totalPaid = history
    .filter((row) => row.status === 'paid')
    .reduce((sum, row) => sum + row.amount, 0);

  return (
    <div className="account-section account-billing">
      <article className="account-billing-plan">
        <div className="account-billing-plan__layout">
          <div className="account-billing-plan__main">
            <p className="account-billing-plan__eyebrow">Current subscription</p>
            <h3 className="account-billing-plan__name">{plan.name}</h3>
            <ul className="account-billing-plan__features">
              <li>Unlimited invoices and client records</li>
              <li>Financial reports and revenue analytics</li>
              <li>Priority support and account assistance</li>
            </ul>
          </div>

          <div className="account-billing-plan__aside">
            <div className="account-billing-plan__price-box">
              <span className="account-billing-plan__price-label">Current rate</span>
              <p className="account-billing-plan__price">
                {plan.priceLabel}
                <span className="account-billing-plan__cycle">
                  {' '}
                  / {billingCycleLabel(plan.billingCycle).toLowerCase()}
                </span>
              </p>
            </div>
            <span className={`account-billing-status account-billing-status--${plan.status}`}>
              {planStatusLabel(plan.status)}
            </span>
          </div>
        </div>

        <div className="account-billing-plan__metrics">
          <div className="account-billing-metric">
            <span className="account-billing-metric__label">Billing cycle</span>
            <span className="account-billing-metric__value">{billingCycleLabel(plan.billingCycle)}</span>
          </div>
          <div className="account-billing-metric">
            <span className="account-billing-metric__label">Next renewal</span>
            <span className="account-billing-metric__value">
              {plan.nextRenewalDate ? formatBillingDate(plan.nextRenewalDate) : '—'}
            </span>
            {renewalNote ? <span className="account-billing-metric__hint">{renewalNote}</span> : null}
          </div>
          <div className="account-billing-metric">
            <span className="account-billing-metric__label">Lifetime paid</span>
            <span className="account-billing-metric__value">{formatGhs(totalPaid)}</span>
          </div>
          <div className="account-billing-metric">
            <span className="account-billing-metric__label">Invoices on file</span>
            <span className="account-billing-metric__value">{history.length}</span>
          </div>
        </div>

        <div className="account-billing-plan__footer">
          <p className="account-billing-plan__note">
            Your plan renews automatically. Update your payment method anytime before the next billing date.
          </p>
          <button
            type="button"
            className="btn btn-outline account-btn-sm"
            onClick={() => showToast('Plan management — connect billing provider')}
          >
            Manage plan
          </button>
        </div>
      </article>

      <section className="account-billing-panel" aria-labelledby="billing-payment-heading">
        <BillingSectionHead
          id="billing-payment-heading"
          icon={CreditCard}
          title="Payment method"
          subtitle="Securely manage the card used for subscription renewals."
        />
        <article className="account-billing-panel__body">
          {defaultPm ? (
            <div className="account-billing-payment">
              <div className="account-billing-card" aria-hidden>
                <div className="account-billing-card__top">
                  <span className="account-billing-card__chip" />
                  <span className="account-billing-card__brand">{defaultPm.brand}</span>
                </div>
                <p className="account-billing-card__number">•••• •••• •••• {defaultPm.lastFour}</p>
                <div className="account-billing-card__footer">
                  <span className="account-billing-card__expiry">
                    Valid thru {String(defaultPm.expiryMonth).padStart(2, '0')}/{defaultPm.expiryYear}
                  </span>
                  {defaultPm.isDefault ? (
                    <span className="account-billing-card__default">Primary</span>
                  ) : null}
                </div>
              </div>

              <div className="account-billing-payment__content">
                <div className="account-billing-payment__secure">
                  <ShieldCheck size={15} strokeWidth={1.75} aria-hidden />
                  <span>Payments are encrypted and processed through a secure billing provider.</span>
                </div>
                <div className="account-billing-toolbar">
                  <button
                    type="button"
                    className="account-billing-toolbar__btn"
                    onClick={() => showToast('Payment method update — connect billing provider')}
                  >
                    Update card
                  </button>
                  <button
                    type="button"
                    className="account-billing-toolbar__btn"
                    onClick={() => showToast('Add payment method — connect billing provider')}
                  >
                    Add new
                  </button>
                  <button
                    type="button"
                    className="account-billing-toolbar__btn account-billing-toolbar__btn--muted"
                    onClick={() => showToast('Remove payment method — connect billing provider')}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="account-billing-empty">
              <CreditCard size={22} strokeWidth={1.5} aria-hidden />
              <p className="account-billing-empty__title">No payment method on file</p>
              <p className="account-billing-empty__text">Add a card to keep your subscription active.</p>
              <button
                type="button"
                className="btn btn-primary account-btn-sm"
                onClick={() => showToast('Add payment method — connect billing provider')}
              >
                Add payment method
              </button>
            </div>
          )}
        </article>
      </section>

      <section className="account-billing-panel" aria-labelledby="billing-history-heading">
        <BillingSectionHead
          id="billing-history-heading"
          icon={Receipt}
          title="Billing history"
          subtitle="Review past subscription charges and download receipts."
        />
        <article className="account-billing-panel__body account-billing-panel__body--flush">
          {history.length === 0 ? (
            <div className="account-billing-empty account-billing-empty--compact">
              <CalendarDays size={22} strokeWidth={1.5} aria-hidden />
              <p className="account-billing-empty__title">No billing history yet</p>
              <p className="account-billing-empty__text">Your subscription receipts will appear here.</p>
            </div>
          ) : (
            <>
              <div className="account-billing-table-head">
                <span className="account-billing-table-head__label">Transaction log</span>
                <span className="account-billing-table-head__meta">
                  {history.length} record{history.length === 1 ? '' : 's'}
                </span>
              </div>
              <div className="account-billing-table-wrap">
                <table className="account-billing-table">
                  <thead>
                    <tr>
                      <th>Invoice</th>
                      <th>Payment date</th>
                      <th>Amount</th>
                      <th>Status</th>
                      <th aria-label="Actions" />
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((row) => (
                      <tr key={row.id}>
                        <td>
                          <span className="account-billing-table__invoice">{row.invoiceNumber}</span>
                        </td>
                        <td className="account-billing-table__date">{formatBillingDate(row.paymentDate)}</td>
                        <td className="account-billing-table__amount">{formatGhs(row.amount)}</td>
                        <td>
                          <span className={`account-billing-status account-billing-status--${row.status}`}>
                            {billingStatusLabel(row.status)}
                          </span>
                        </td>
                        <td className="account-billing-table__actions">
                          <button
                            type="button"
                            className="account-billing-action"
                            onClick={() => showToast('Receipt download — connect billing provider')}
                          >
                            <Download size={14} strokeWidth={1.75} aria-hidden />
                            Download
                          </button>
                          <button
                            type="button"
                            className="account-billing-action"
                            onClick={() => showToast('View receipt — connect billing provider')}
                          >
                            <Eye size={14} strokeWidth={1.75} aria-hidden />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </article>
      </section>
    </div>
  );
}
