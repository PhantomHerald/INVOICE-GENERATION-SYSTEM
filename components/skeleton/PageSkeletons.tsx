import type { CSSProperties, ReactNode } from 'react';
import '@/app/dashboard.css';
import '@/app/invoices/invoices.css';
import '@/app/finance/finance.css';
import '@/app/clients/clients.css';
import '@/app/services/services.css';
import '@/app/receipts/receipts.css';
import '@/app/tasks/tasks.css';
import '@/components/finance/RevenueTrendsSection.css';
import '@/components/dashboard/DashboardAlerts.css';
import './skeleton.css';

type SkProps = {
  width?: string | number;
  height?: string | number;
  className?: string;
  style?: CSSProperties;
};

function Sk({ width, height = '1rem', className = '', style }: SkProps) {
  return (
    <span
      className={`sk-block ${className}`.trim()}
      style={{ width, height, ...style }}
      aria-hidden
    />
  );
}

const METRIC_ACCENTS = ['primary', 'trend', 'pending', 'overdue', 'profit'] as const;

function MetricCardSkeleton({ accent }: { accent: (typeof METRIC_ACCENTS)[number] }) {
  return (
    <div className={`metric-summary-card metric-summary-card--${accent}`}>
      <div className="metric-summary-card__accent" aria-hidden />
      <div className="metric-summary-card__inner">
        <div className="metric-summary-card__top">
          <Sk height="0.8rem" width="72%" />
          <Sk height={40} width={40} className="sk-block--icon" />
        </div>
        <Sk height="1.35rem" width="58%" style={{ marginBottom: '0.35rem' }} />
        <Sk height="0.72rem" width="82%" />
      </div>
    </div>
  );
}

function MetricsRowSkeleton({ count }: { count: number }) {
  return (
    <section className="dashboard-metrics-row" aria-hidden>
      {METRIC_ACCENTS.slice(0, count).map((accent) => (
        <MetricCardSkeleton key={accent} accent={accent} />
      ))}
    </section>
  );
}

function TabsSkeleton({ withExport = false }: { withExport?: boolean }) {
  return (
    <div className="tabs-container" aria-hidden>
      <div className="page-tabs">
        <span className="tab active"><Sk height="0.75rem" width={64} /></span>
        <span className="tab"><Sk height="0.75rem" width={84} /></span>
        <span className="tab"><Sk height="0.75rem" width={58} /></span>
      </div>
      {withExport && <Sk height={34} width={88} style={{ borderRadius: 8 }} />}
    </div>
  );
}

function GreetingSkeleton() {
  return (
    <div className="sk-greeting finance-greeting-section" aria-hidden>
      <div className="finance-greeting-section__text">
        <Sk height="1.85rem" width="min(280px, 70vw)" style={{ marginBottom: '0.35rem' }} />
      </div>
      <div className="sk-greeting__date-block">
        <div className="finance-greeting-section__date-visual">
          <Sk height={76} width={76} className="sk-block--circle" />
          <div>
            <Sk height="0.72rem" width={72} style={{ marginBottom: '0.3rem' }} />
            <Sk height="0.95rem" width={96} />
          </div>
        </div>
        <div className="sk-greeting__divider" />
        <Sk height={38} width={148} style={{ borderRadius: 10 }} />
      </div>
    </div>
  );
}

function RevenueTrendsSkeleton() {
  return (
    <section className="revenue-trends-section content-card" aria-hidden>
      <div className="revenue-trends-header">
        <div>
          <Sk height="1.05rem" width={132} style={{ marginBottom: '0.35rem' }} />
          <Sk height="0.8rem" width={210} />
        </div>
        <div className="revenue-trends-segment" style={{ display: 'flex', gap: '0.35rem' }}>
          {['Daily', 'Weekly', 'Monthly', 'Yearly'].map((label) => (
            <Sk key={label} height={30} width={54} style={{ borderRadius: 8 }} />
          ))}
        </div>
      </div>
      <div className="revenue-trends-chart-wrap">
        <Sk className="sk-revenue-chart" height="100%" width="100%" />
      </div>
    </section>
  );
}

function AnalyticsRowSkeleton() {
  return (
    <div className="finance-analytics-row" aria-hidden>
      <div className="sale-analytics-card sale-analytics-card--split content-card sk-split-card">
        <Sk height="0.95rem" width="42%" />
        <Sk className="sk-split-card__chart" height="100%" width="100%" />
      </div>
      <div className="invoice-total-card invoice-total-card--split content-card sk-split-card">
        <Sk height="0.95rem" width="38%" />
        <Sk height="1.5rem" width="28%" />
        <Sk className="sk-split-card__chart" height="100%" width="100%" />
      </div>
    </div>
  );
}

function AlertsSidebarSkeleton() {
  return (
    <aside className="financial-charts-alerts__sidebar" aria-hidden>
      <section className="dashboard-alerts content-card">
        <div className="dashboard-alerts__header">
          <div className="dashboard-alerts__title-row">
            <Sk height="1rem" width={148} />
            <Sk height="0.65rem" width={52} className="sk-block--pill" />
          </div>
          <Sk height="0.75rem" width={72} />
        </div>
        <div className="dashboard-alerts__today-strip">
          <Sk height="0.7rem" width={40} />
          <Sk height="0.7rem" width={24} />
        </div>
        <ul className="dashboard-alerts__list" role="presentation">
          {Array.from({ length: 4 }).map((_, i) => (
            <li key={i} className="sk-alerts-item">
              <Sk height="0.8rem" width="88%" />
              <Sk height="0.72rem" width="100%" />
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                <Sk height={22} width={64} className="sk-block--pill" />
                <Sk height={22} width={80} className="sk-block--pill" />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  );
}

function DashboardInvoiceListSkeleton({ title = 'Invoice list' }: { title?: string }) {
  const cols = ['Invoice Number', 'Client', 'Email', 'Amount', 'Due Date', 'Status'];
  return (
    <section
      className="financial-charts-alerts__invoice-list finance-invoice-list-card content-card"
      aria-hidden
    >
      <div className="finance-invoice-list-card__header finance-invoice-list-card__header--integrated">
        <div className="finance-invoice-list-card__titles">
          <h2 className="finance-invoice-list-card__title" style={{ visibility: 'hidden', position: 'absolute' }}>
            {title}
          </h2>
          <Sk height="1.05rem" width={title.length * 9} style={{ maxWidth: '60%' }} />
        </div>
        <div className="sk-invoice-filters">
          <Sk height={32} width={120} style={{ borderRadius: 8 }} />
          <Sk height={32} width={100} style={{ borderRadius: 8 }} />
          <Sk height={32} width={88} style={{ borderRadius: 8 }} />
        </div>
      </div>
      <div className="modern-table modern-table--dashboard">
        <table>
          <thead>
            <tr>
              {cols.map((col) => (
                <th key={col} scope="col">
                  <Sk height="0.72rem" width="70%" className="sk-table-cell" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 8 }).map((_, row) => (
              <tr key={row}>
                {cols.map((col) => (
                  <td key={col}>
                    <Sk
                      height="0.82rem"
                      width={col === 'Email' ? '90%' : col === 'Amount' ? '55%' : '75%'}
                      className="sk-table-cell"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function FinancialChartsSkeleton({ useCluster = false }: { useCluster?: boolean }) {
  const sidebar = <AlertsSidebarSkeleton />;
  const invoiceList = <DashboardInvoiceListSkeleton />;

  return (
    <div className="financial-charts-alerts" aria-hidden>
      <div className="financial-charts-alerts__trends">
        <RevenueTrendsSkeleton />
      </div>
      <div className="financial-charts-alerts__analytics">
        <AnalyticsRowSkeleton />
      </div>
      {useCluster ? (
        <div className="financial-charts-alerts__cluster">
          {sidebar}
          {invoiceList}
        </div>
      ) : (
        <>
          {sidebar}
          {invoiceList}
        </>
      )}
    </div>
  );
}

function PageShell({
  className,
  children,
  label,
}: {
  className: string;
  children: ReactNode;
  label: string;
}) {
  return (
    <div className={`sk-page-skeleton ${className}`} role="status" aria-label={label}>
      {children}
    </div>
  );
}

function TablePageSkeleton({
  pageClass,
  headerClass,
  titleClass,
  cardClass,
  tableClass,
  subtitleWidth,
  withButton = true,
  columns,
  rows = 8,
}: {
  pageClass: string;
  headerClass: string;
  titleClass: string;
  cardClass: string;
  tableClass: string;
  subtitleWidth: number;
  withButton?: boolean;
  columns: string[];
  rows?: number;
}) {
  return (
    <PageShell className={pageClass} label="Loading page">
      <div className={headerClass}>
        <div className={titleClass}>
          <Sk height="1.9rem" width={180} style={{ marginBottom: '0.2rem' }} />
          <Sk height="0.8rem" width={subtitleWidth} />
        </div>
        {withButton && <Sk height={34} width={108} style={{ borderRadius: 8 }} />}
      </div>
      <div className={`card ${cardClass}`}>
        <div className="table-container">
          <table className={tableClass}>
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col} scope="col">
                    <Sk height="0.72rem" width="68%" className="sk-table-cell" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: rows }).map((_, row) => (
                <tr key={row}>
                  {columns.map((col, colIdx) => (
                    <td key={col}>
                      {col === 'Actions' ? (
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <Sk height={28} width={28} className="sk-block--icon" />
                          <Sk height={28} width={28} className="sk-block--icon" />
                        </div>
                      ) : (
                        <Sk
                          height="0.85rem"
                          width={
                            colIdx === 0 ? '78%' : col === 'Description' ? '92%' : col === 'Pricing' ? '62%' : '70%'
                          }
                          className="sk-table-cell"
                        />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
}

/** Home dashboard (`/`) */
export function HomeDashboardSkeleton() {
  return (
    <PageShell className="financial-dashboard" label="Loading dashboard">
      <GreetingSkeleton />
      <TabsSkeleton />
      <MetricsRowSkeleton count={5} />
      <FinancialChartsSkeleton useCluster />
    </PageShell>
  );
}

/** Finance page (`/finance`) */
export function FinancePageSkeleton() {
  return (
    <PageShell className="financial-dashboard" label="Loading finance">
      <div className="page-header" aria-hidden>
        <div>
          <Sk height="1.15rem" width={88} style={{ marginBottom: '0.2rem' }} />
          <Sk height="0.8rem" width={248} />
        </div>
        <Sk height={34} width={96} style={{ borderRadius: 8 }} />
      </div>
      <TabsSkeleton withExport />
      <MetricsRowSkeleton count={4} />
      <FinancialChartsSkeleton />
    </PageShell>
  );
}

/** Clients (`/clients`) */
export function ClientsPageSkeleton() {
  return (
    <TablePageSkeleton
      pageClass="clients-page"
      headerClass="clients-header"
      titleClass="clients-title-block"
      cardClass="clients-card"
      tableClass="clients-table"
      subtitleWidth={220}
      columns={['Name', 'Company', 'Email', 'Phone', 'Actions']}
    />
  );
}

/** Services (`/services`) */
export function ServicesPageSkeleton() {
  return (
    <TablePageSkeleton
      pageClass="services-page"
      headerClass="services-header"
      titleClass="services-title-block"
      cardClass="services-card"
      tableClass="services-table"
      subtitleWidth={280}
      columns={['Service Name', 'Category', 'Description', 'Pricing', 'Actions']}
    />
  );
}

/** Receipts (`/receipts`) */
export function ReceiptsPageSkeleton() {
  return (
    <TablePageSkeleton
      pageClass="receipts-page"
      headerClass="receipts-header"
      titleClass="receipts-title-block"
      cardClass="receipts-card"
      tableClass="receipts-table"
      subtitleWidth={300}
      withButton={false}
      columns={['Receipt #', 'Invoice #', 'Client', 'Date Paid', 'Amount Paid', 'Actions']}
    />
  );
}

/** Invoices list (`/invoices`) */
export function InvoicesPageSkeleton() {
  const cols = ['Invoice ID', 'Client', 'Project / Notes', 'Issued', 'Due Date', 'Amount', 'Status', 'Payment', 'Actions'];
  return (
    <PageShell className="invoices-list-page" label="Loading invoices">
      <Sk height={52} width="100%" style={{ borderRadius: 12, maxWidth: 640 }} />
      <div className="content-card">
        <div className="content-card-header" aria-hidden>
          <Sk height="1.05rem" width={120} />
          <Sk height={34} width={124} style={{ borderRadius: 8 }} />
        </div>
        <div className="modern-table">
          <table>
            <thead>
              <tr>
                {cols.map((col) => (
                  <th key={col} scope="col">
                    <Sk height="0.72rem" width="65%" className="sk-table-cell" />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }).map((_, row) => (
                <tr key={row}>
                  {cols.map((col) => (
                    <td key={col}>
                      {col === 'Actions' ? (
                        <div style={{ display: 'flex', gap: '0.35rem' }}>
                          <Sk height={28} width={28} className="sk-block--icon" />
                          <Sk height={28} width={28} className="sk-block--icon" />
                        </div>
                      ) : (
                        <Sk height="0.82rem" width={col === 'Project / Notes' ? '88%' : '72%'} className="sk-table-cell" />
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </PageShell>
  );
}

const DAY_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Tasks (`/tasks`) */
export function TasksPageSkeleton() {
  return (
    <PageShell className="tasks-app" label="Loading tasks">
      <div className="ta-topbar" aria-hidden>
        <div className="ta-topbar__greeting">
          <Sk height="1.55rem" width={200} style={{ marginBottom: '0.22rem' }} />
          <Sk height="0.8rem" width={260} />
        </div>
        <div className="ta-view-toggle">
          <Sk height={32} width={88} style={{ borderRadius: 8 }} />
          <Sk height={32} width={72} style={{ borderRadius: 8 }} />
        </div>
        <div className="ta-topbar__right">
          <Sk height={34} width={220} style={{ borderRadius: 8 }} />
          <Sk height={34} width={34} className="sk-block--icon" />
        </div>
      </div>

      <div className="ta-body">
        <div className="ta-cal">
          <div className="ta-cal__header">
            <Sk height={34} width={148} style={{ borderRadius: 8 }} />
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              <Sk height={28} width={28} className="sk-block--icon" />
              <Sk height={28} width={28} className="sk-block--icon" />
            </div>
          </div>
          <div className="ta-cal__day-labels">
            {DAY_LABELS.map((d) => (
              <div key={d} className="ta-day-label">
                <Sk height="0.65rem" width="72%" style={{ margin: '0 auto' }} />
              </div>
            ))}
          </div>
          <div className="ta-cal__grid">
            {Array.from({ length: 42 }).map((_, i) => (
              <div key={i} className="sk-ta-cell">
                <Sk className="sk-ta-cell__num sk-block--circle" height={22} width={22} />
                {i % 5 === 2 && <Sk className="sk-ta-chip" width="88%" />}
                {i % 7 === 4 && <Sk className="sk-ta-chip" width="72%" />}
              </div>
            ))}
          </div>
        </div>

        <aside className="ta-sidebar" aria-hidden>
          <div className="ta-sidebar__header">
            <div className="ta-sidebar__title-area">
              <Sk height="0.65rem" width={72} style={{ marginBottom: '0.25rem' }} />
              <Sk height="0.95rem" width={140} />
            </div>
            <div className="ta-sidebar__nav">
              <Sk height={26} width={26} className="sk-block--icon" />
              <Sk height={26} width={26} className="sk-block--icon" />
              <Sk height={26} width={26} className="sk-block--icon" />
            </div>
          </div>
          <div className="ta-sidebar__timeline">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="sk-ta-event-card">
                <Sk height="0.65rem" width={48} />
                <Sk height="0.9rem" width="82%" />
                <Sk height="0.72rem" width="55%" />
              </div>
            ))}
          </div>
        </aside>
      </div>
    </PageShell>
  );
}
