export type PermissionDef = {
  id: string;
  module: string;
  name: string;
  description: string;
  sortOrder: number;
};

/** Master permission registry — add new modules here without schema changes. */
export const PERMISSION_CATALOG: PermissionDef[] = [
  // Dashboard
  { id: 'dashboard.view', module: 'Dashboard', name: 'View dashboard', description: 'Access the main dashboard', sortOrder: 10 },
  { id: 'dashboard.financial.view', module: 'Dashboard', name: 'View financial summary', description: 'See financial metrics on the dashboard', sortOrder: 11 },
  { id: 'dashboard.analytics.view', module: 'Dashboard', name: 'View analytics', description: 'Access analytics widgets and trends', sortOrder: 12 },

  // Clients
  { id: 'clients.view', module: 'Clients', name: 'View clients', description: 'View client list and profiles', sortOrder: 20 },
  { id: 'clients.create', module: 'Clients', name: 'Create clients', description: 'Add new clients', sortOrder: 21 },
  { id: 'clients.edit', module: 'Clients', name: 'Edit clients', description: 'Update client information', sortOrder: 22 },
  { id: 'clients.delete', module: 'Clients', name: 'Delete clients', description: 'Remove clients', sortOrder: 23 },
  { id: 'clients.export', module: 'Clients', name: 'Export clients', description: 'Export client data', sortOrder: 24 },

  // Invoices
  { id: 'invoices.view', module: 'Invoices', name: 'View invoices', description: 'View invoice list and details', sortOrder: 30 },
  { id: 'invoices.create', module: 'Invoices', name: 'Create invoices', description: 'Create new invoices', sortOrder: 31 },
  { id: 'invoices.edit', module: 'Invoices', name: 'Edit invoices', description: 'Modify existing invoices', sortOrder: 32 },
  { id: 'invoices.delete', module: 'Invoices', name: 'Delete invoices', description: 'Remove invoices', sortOrder: 33 },
  { id: 'invoices.send', module: 'Invoices', name: 'Send invoices', description: 'Email or send invoices to clients', sortOrder: 34 },
  { id: 'invoices.approve', module: 'Invoices', name: 'Approve invoices', description: 'Approve invoices for sending', sortOrder: 35 },
  { id: 'invoices.cancel', module: 'Invoices', name: 'Cancel invoices', description: 'Cancel issued invoices', sortOrder: 36 },
  { id: 'invoices.download', module: 'Invoices', name: 'Download invoices', description: 'Download invoice PDFs', sortOrder: 37 },
  { id: 'invoices.export', module: 'Invoices', name: 'Export invoices', description: 'Export invoice data', sortOrder: 38 },

  // Quotations
  { id: 'quotes.view', module: 'Quotations', name: 'View quotes', description: 'View quotation list', sortOrder: 40 },
  { id: 'quotes.create', module: 'Quotations', name: 'Create quotes', description: 'Create quotations', sortOrder: 41 },
  { id: 'quotes.edit', module: 'Quotations', name: 'Edit quotes', description: 'Modify quotations', sortOrder: 42 },
  { id: 'quotes.delete', module: 'Quotations', name: 'Delete quotes', description: 'Remove quotations', sortOrder: 43 },
  { id: 'quotes.send', module: 'Quotations', name: 'Send quotes', description: 'Send quotations to clients', sortOrder: 44 },
  { id: 'quotes.approve', module: 'Quotations', name: 'Approve quotes', description: 'Approve quotations', sortOrder: 45 },
  { id: 'quotes.convert', module: 'Quotations', name: 'Convert quotes', description: 'Convert quotes to invoices', sortOrder: 46 },

  // Payments
  { id: 'payments.view', module: 'Payments', name: 'View payments', description: 'View payment records', sortOrder: 50 },
  { id: 'payments.create', module: 'Payments', name: 'Record payments', description: 'Record new payments', sortOrder: 51 },
  { id: 'payments.edit', module: 'Payments', name: 'Edit payments', description: 'Modify payment records', sortOrder: 52 },
  { id: 'payments.refund', module: 'Payments', name: 'Refund payments', description: 'Issue payment refunds', sortOrder: 53 },
  { id: 'payments.export', module: 'Payments', name: 'Export payments', description: 'Export payment data', sortOrder: 54 },

  // Expenses
  { id: 'expenses.view', module: 'Expenses', name: 'View expenses', description: 'View expense records', sortOrder: 60 },
  { id: 'expenses.create', module: 'Expenses', name: 'Create expenses', description: 'Add expense entries', sortOrder: 61 },
  { id: 'expenses.edit', module: 'Expenses', name: 'Edit expenses', description: 'Modify expenses', sortOrder: 62 },
  { id: 'expenses.delete', module: 'Expenses', name: 'Delete expenses', description: 'Remove expenses', sortOrder: 63 },
  { id: 'expenses.approve', module: 'Expenses', name: 'Approve expenses', description: 'Approve expense submissions', sortOrder: 64 },

  // Reports
  { id: 'reports.view', module: 'Reports', name: 'View reports', description: 'Access reports section', sortOrder: 70 },
  { id: 'reports.financial', module: 'Reports', name: 'Financial reports', description: 'View financial reports', sortOrder: 71 },
  { id: 'reports.sales', module: 'Reports', name: 'Sales reports', description: 'View sales reports', sortOrder: 72 },
  { id: 'reports.clients', module: 'Reports', name: 'Client reports', description: 'View client reports', sortOrder: 73 },
  { id: 'reports.export', module: 'Reports', name: 'Export reports', description: 'Export report data', sortOrder: 74 },

  // Team
  { id: 'users.view', module: 'Team', name: 'View team', description: 'View team members', sortOrder: 80 },
  { id: 'users.invite', module: 'Team', name: 'Invite users', description: 'Invite new team members', sortOrder: 81 },
  { id: 'users.edit', module: 'Team', name: 'Edit users', description: 'Edit team member profiles', sortOrder: 82 },
  { id: 'users.disable', module: 'Team', name: 'Disable users', description: 'Deactivate team members', sortOrder: 83 },
  { id: 'users.delete', module: 'Team', name: 'Delete users', description: 'Remove team members', sortOrder: 84 },
  { id: 'users.assign_roles', module: 'Team', name: 'Assign roles', description: 'Assign roles to team members', sortOrder: 85 },

  // Roles
  { id: 'roles.view', module: 'Roles', name: 'View roles', description: 'View roles and permissions', sortOrder: 90 },
  { id: 'roles.create', module: 'Roles', name: 'Create roles', description: 'Create custom roles', sortOrder: 91 },
  { id: 'roles.edit', module: 'Roles', name: 'Edit roles', description: 'Modify roles and permissions', sortOrder: 92 },
  { id: 'roles.delete', module: 'Roles', name: 'Delete roles', description: 'Remove custom roles', sortOrder: 93 },
  { id: 'permissions.view', module: 'Roles', name: 'View permissions', description: 'View permission catalog', sortOrder: 94 },
  { id: 'permissions.assign', module: 'Roles', name: 'Assign permissions', description: 'Assign permissions to roles', sortOrder: 95 },

  // Organization
  { id: 'organization.view', module: 'Organization', name: 'View organization', description: 'View organization settings', sortOrder: 100 },
  { id: 'organization.edit', module: 'Organization', name: 'Edit organization', description: 'Update organization profile', sortOrder: 101 },
  { id: 'subscription.view', module: 'Organization', name: 'View subscription', description: 'View subscription plan', sortOrder: 102 },
  { id: 'subscription.manage', module: 'Organization', name: 'Manage subscription', description: 'Change subscription plan', sortOrder: 103 },
  { id: 'billing.view', module: 'Organization', name: 'View billing', description: 'View billing information', sortOrder: 104 },
  { id: 'billing.manage', module: 'Organization', name: 'Manage billing', description: 'Update billing and payment methods', sortOrder: 105 },

  // Audit
  { id: 'audit.view', module: 'Audit', name: 'View audit logs', description: 'View security and activity logs', sortOrder: 110 },
  { id: 'audit.export', module: 'Audit', name: 'Export audit logs', description: 'Export audit log data', sortOrder: 111 },

  // Services & receipts (existing modules)
  { id: 'services.view', module: 'Services', name: 'View services', description: 'View service catalog', sortOrder: 120 },
  { id: 'services.create', module: 'Services', name: 'Create services', description: 'Add services', sortOrder: 121 },
  { id: 'services.edit', module: 'Services', name: 'Edit services', description: 'Modify services', sortOrder: 122 },
  { id: 'services.delete', module: 'Services', name: 'Delete services', description: 'Remove services', sortOrder: 123 },
  { id: 'receipts.view', module: 'Receipts', name: 'View receipts', description: 'View receipts', sortOrder: 130 },
  { id: 'receipts.create', module: 'Receipts', name: 'Create receipts', description: 'Generate receipts', sortOrder: 131 },
  { id: 'tasks.view', module: 'Tasks', name: 'View tasks', description: 'View tasks', sortOrder: 140 },
  { id: 'tasks.create', module: 'Tasks', name: 'Create tasks', description: 'Create tasks', sortOrder: 141 },
  { id: 'tasks.edit', module: 'Tasks', name: 'Edit tasks', description: 'Edit tasks', sortOrder: 142 },
  { id: 'tasks.delete', module: 'Tasks', name: 'Delete tasks', description: 'Delete tasks', sortOrder: 143 },
];

export const ALL_PERMISSION_IDS = PERMISSION_CATALOG.map((p) => p.id);

export function permissionsByModule() {
  const map = new Map<string, PermissionDef[]>();
  for (const p of PERMISSION_CATALOG) {
    const list = map.get(p.module) ?? [];
    list.push(p);
    map.set(p.module, list);
  }
  return map;
}
