import type { Dispatch, SetStateAction } from 'react';

export type AuthMeRole = {
  id: string;
  slug: string;
  name: string;
};

export type AuthMeClientState = {
  authenticated: boolean;
  user?: {
    email: string;
    firstName: string;
    lastName: string;
    profileImageUrl: string | null;
    department?: string | null;
    position?: string | null;
  };
  organization?: {
    id: string;
    name: string;
  } | null;
  membershipRole?: 'OWNER' | 'ADMIN' | 'STAFF' | null;
  isFullAccessAdmin?: boolean;
  permissions?: string[];
  roles?: AuthMeRole[];
} | null;

export const AUTH_ME_REFRESH_EVENT = 'auth-me-refresh';

export function requestAuthMeRefresh() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(AUTH_ME_REFRESH_EVENT));
  }
}

export type SetAuthMe = Dispatch<SetStateAction<AuthMeClientState>>;
