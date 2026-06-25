export type AccountSectionId =
  | 'overview'
  | 'personal'
  | 'security'
  | 'business'
  | 'billing'
  | 'activity'
  | 'notifications'
  | 'support'
  | 'danger';

export type AccountStatus = 'active' | 'deactivated' | 'pending_deletion';

export type UserProfile = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string | null;
  jobTitle: string | null;
  timezone: string;
  language: string;
  profileImageUrl: string | null;
  role: string;
  accountStatus: AccountStatus;
  memberSince: string;
};

export type BusinessProfile = {
  businessName: string;
  businessEmail: string | null;
  businessPhone: string | null;
  website: string | null;
  industry: string | null;
  country: string | null;
  stateRegion: string | null;
  city: string | null;
  streetAddress: string | null;
  postalCode: string | null;
  taxId: string | null;
  vatNumber: string | null;
  logoUrl: string | null;
};

export type AccountStats = {
  totalCustomers: number;
  totalInvoices: number;
  paidInvoices: number;
  outstandingInvoices: number;
  revenueGenerated: number;
};

export type SubscriptionPlan = {
  name: string;
  status: 'active' | 'trialing' | 'past_due' | 'cancelled';
  billingCycle: 'monthly' | 'yearly';
  nextRenewalDate: string | null;
  priceLabel: string;
};

export type PaymentMethod = {
  id: string;
  brand: string;
  lastFour: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
};

export type BillingHistoryItem = {
  id: string;
  invoiceNumber: string;
  paymentDate: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
  receiptUrl: string | null;
};

export type ActiveSession = {
  id: string;
  deviceName: string;
  browser: string;
  os: string;
  lastActive: string;
  location: string;
  isCurrent: boolean;
};

export type ActivityLogItem = {
  id: string;
  type:
    | 'login'
    | 'password_change'
    | 'profile_update'
    | 'invoice_created'
    | 'customer_created'
    | 'subscription_change'
    | 'business_update';
  description: string;
  at: string;
  actor: string;
};

export type NotificationSettings = {
  emailInvoicePaid: boolean;
  emailInvoiceOverdue: boolean;
  emailNewCustomer: boolean;
  emailSubscriptionRenewal: boolean;
  emailMonthlyReports: boolean;
  browserNotifications: boolean;
  inAppNotifications: boolean;
};

export type SecuritySettings = {
  twoFactorEnabled: boolean;
};

export type AccountOverview = {
  profile: UserProfile;
  business: BusinessProfile;
  stats: AccountStats;
  plan: SubscriptionPlan;
};

export type AccountBundle = {
  overview: AccountOverview;
  security: SecuritySettings;
  sessions: ActiveSession[];
  billing: {
    plan: SubscriptionPlan;
    paymentMethods: PaymentMethod[];
    history: BillingHistoryItem[];
  };
  notifications: NotificationSettings;
};

export type UpdateProfileInput = {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string | null;
  jobTitle?: string | null;
  timezone?: string;
  language?: string;
  profileImageUrl?: string | null;
};

export type UpdateBusinessInput = Partial<BusinessProfile>;

export type ChangePasswordInput = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type SupportRequestInput = {
  subject: string;
  category: string;
  message: string;
};

export type ActivityQuery = {
  q?: string;
  type?: ActivityLogItem['type'] | 'all';
  page?: number;
  pageSize?: number;
};

export type PaginatedActivity = {
  items: ActivityLogItem[];
  total: number;
  page: number;
  pageSize: number;
};
