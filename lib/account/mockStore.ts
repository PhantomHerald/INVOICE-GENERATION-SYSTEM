import type {
  BillingHistoryItem,
  BusinessProfile,
  NotificationSettings,
  PaymentMethod,
  SecuritySettings,
} from './types';

type UserExtras = {
  jobTitle: string | null;
  timezone: string;
  language: string;
  profileImageUrl: string | null;
  businessExtras: Omit<BusinessProfile, 'businessName' | 'businessEmail' | 'businessPhone' | 'logoUrl'>;
  security: SecuritySettings;
  notifications: NotificationSettings;
  paymentMethods: PaymentMethod[];
  billingHistory: BillingHistoryItem[];
  deactivated: boolean;
  pendingDeletion: boolean;
};

const DEFAULT_NOTIFICATIONS: NotificationSettings = {
  emailInvoicePaid: true,
  emailInvoiceOverdue: true,
  emailNewCustomer: true,
  emailSubscriptionRenewal: true,
  emailMonthlyReports: false,
  browserNotifications: true,
  inAppNotifications: true,
};

const DEFAULT_BUSINESS_EXTRAS: UserExtras['businessExtras'] = {
  website: null,
  industry: null,
  country: 'Ghana',
  stateRegion: null,
  city: null,
  streetAddress: null,
  postalCode: null,
  taxId: null,
  vatNumber: null,
};

const store = new Map<string, UserExtras>();

function ensure(userId: string): UserExtras {
  let row = store.get(userId);
  if (!row) {
    row = {
      jobTitle: null,
      timezone: 'Africa/Accra',
      language: 'en',
      profileImageUrl: null,
      businessExtras: { ...DEFAULT_BUSINESS_EXTRAS },
      security: { twoFactorEnabled: false },
      notifications: { ...DEFAULT_NOTIFICATIONS },
      paymentMethods: [
        {
          id: 'pm_mock_1',
          brand: 'Visa',
          lastFour: '4242',
          expiryMonth: 8,
          expiryYear: 2028,
          isDefault: true,
        },
      ],
      billingHistory: [
        {
          id: 'bh_1',
          invoiceNumber: 'SUB-2026-0042',
          paymentDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 12).toISOString(),
          amount: 49,
          status: 'paid',
          receiptUrl: '#',
        },
        {
          id: 'bh_2',
          invoiceNumber: 'SUB-2026-0031',
          paymentDate: new Date(Date.now() - 1000 * 60 * 60 * 24 * 42).toISOString(),
          amount: 49,
          status: 'paid',
          receiptUrl: '#',
        },
      ],
      deactivated: false,
      pendingDeletion: false,
    };
    store.set(userId, row);
  }
  return row;
}

export function getUserExtras(userId: string) {
  return ensure(userId);
}

export function patchUserExtras(userId: string, patch: Partial<UserExtras>) {
  const current = ensure(userId);
  const next = { ...current, ...patch };
  store.set(userId, next);
  return next;
}

export function patchBusinessExtras(
  userId: string,
  patch: Partial<UserExtras['businessExtras']>,
) {
  const current = ensure(userId);
  current.businessExtras = { ...current.businessExtras, ...patch };
  store.set(userId, current);
  return current.businessExtras;
}

export function patchNotifications(userId: string, patch: Partial<NotificationSettings>) {
  const current = ensure(userId);
  current.notifications = { ...current.notifications, ...patch };
  store.set(userId, current);
  return current.notifications;
}

export function setTwoFactor(userId: string, enabled: boolean) {
  const current = ensure(userId);
  current.security.twoFactorEnabled = enabled;
  store.set(userId, current);
  return current.security;
}

export function markDeactivated(userId: string) {
  return patchUserExtras(userId, { deactivated: true });
}

export function markPendingDeletion(userId: string) {
  return patchUserExtras(userId, { pendingDeletion: true });
}
