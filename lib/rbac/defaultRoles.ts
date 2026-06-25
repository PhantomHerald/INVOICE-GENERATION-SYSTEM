import { ALL_PERMISSION_IDS } from '@/lib/rbac/permissionCatalog';

export type SystemRoleTemplate = {
  slug: string;
  name: string;
  description: string;
  /** `*` = all permissions */
  permissions: '*' | string[];
};

export const SYSTEM_ROLE_TEMPLATES: SystemRoleTemplate[] = [
  {
    slug: 'owner',
    name: 'Owner',
    description: 'Full access to all organization features and settings.',
    permissions: '*',
  },
  {
    slug: 'manager',
    name: 'Manager',
    description: 'Manage day-to-day operations, team, and most financial data.',
    permissions: ALL_PERMISSION_IDS.filter(
      (id) =>
        !id.startsWith('billing.manage') &&
        !id.startsWith('subscription.manage') &&
        id !== 'roles.delete' &&
        id !== 'organization.edit',
    ),
  },
  {
    slug: 'accountant',
    name: 'Accountant',
    description: 'Handle invoices, payments, expenses, and financial reports.',
    permissions: [
      'dashboard.view',
      'dashboard.financial.view',
      'dashboard.analytics.view',
      'clients.view',
      'clients.create',
      'clients.edit',
      'clients.export',
      'invoices.view',
      'invoices.create',
      'invoices.edit',
      'invoices.send',
      'invoices.download',
      'invoices.export',
      'payments.view',
      'payments.create',
      'payments.edit',
      'payments.export',
      'expenses.view',
      'expenses.create',
      'expenses.edit',
      'expenses.approve',
      'reports.view',
      'reports.financial',
      'reports.export',
      'receipts.view',
      'receipts.create',
      'services.view',
    ],
  },
  {
    slug: 'sales',
    name: 'Sales',
    description: 'Manage clients, quotes, and sales-related invoices.',
    permissions: [
      'dashboard.view',
      'clients.view',
      'clients.create',
      'clients.edit',
      'quotes.view',
      'quotes.create',
      'quotes.edit',
      'quotes.send',
      'quotes.convert',
      'invoices.view',
      'invoices.create',
      'invoices.send',
      'invoices.download',
      'reports.view',
      'reports.sales',
      'services.view',
      'tasks.view',
      'tasks.create',
      'tasks.edit',
    ],
  },
  {
    slug: 'viewer',
    name: 'Viewer',
    description: 'Read-only access to core business data.',
    permissions: ALL_PERMISSION_IDS.filter((id) => id.endsWith('.view') || id === 'reports.financial' || id === 'reports.sales' || id === 'reports.clients'),
  },
];

export function permissionsForTemplate(template: SystemRoleTemplate): string[] {
  if (template.permissions === '*') return [...ALL_PERMISSION_IDS];
  return template.permissions;
}
