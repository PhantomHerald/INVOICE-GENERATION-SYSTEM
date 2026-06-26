'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import FinancialActivityFlash from '@/components/notifications/FinancialActivityFlash';
import {
  FinancialAlertNotificationsProvider,
  GlobalFinancialAlertSubscriber,
} from '@/components/notifications/FinancialAlertNotifications';
import Sidebar from '@/components/layout/Sidebar';
import Topbar from '@/components/layout/Topbar';
import { PermissionsProvider } from '@/components/rbac/PermissionsContext';
import type { AuthMeClientState } from '@/lib/auth/authMeClient';
import { AUTH_ME_REFRESH_EVENT } from '@/lib/auth/authMeClient';
import { usePathname } from 'next/navigation';

async function fetchAuthMe(): Promise<AuthMeClientState | null> {
  try {
    const res = await fetch('/api/auth/me', { cache: 'no-store', credentials: 'same-origin' });
    if (!res.ok) return null;
    return (await res.json()) as AuthMeClientState;
  } catch {
    return null;
  }
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname === '/login' || pathname.startsWith('/signup');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [authMe, setAuthMe] = useState<AuthMeClientState>(null);

  const refreshAuthMe = useCallback(async () => {
    const data = await fetchAuthMe();
    if (!data) return;
    if (data.authenticated === true) {
      setAuthMe(data);
      return;
    }
    // Protected pages are gated by middleware — don't flip to guest on API hiccups
    if (isAuthRoute) {
      setAuthMe(data);
    }
  }, [isAuthRoute]);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 960px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    refreshAuthMe();
  }, [refreshAuthMe, pathname]);

  useEffect(() => {
    const onRefresh = () => {
      void refreshAuthMe();
    };
    window.addEventListener(AUTH_ME_REFRESH_EVENT, onRefresh);
    return () => window.removeEventListener(AUTH_ME_REFRESH_EVENT, onRefresh);
  }, [refreshAuthMe]);

  useEffect(() => {
    const root = document.documentElement;
    if (collapsed && !isMobile) {
      root.setAttribute('data-sidebar-collapsed', '');
    } else {
      root.removeAttribute('data-sidebar-collapsed');
    }
    return () => root.removeAttribute('data-sidebar-collapsed');
  }, [collapsed, isMobile]);

  const onToggleCollapsed = useCallback(() => setCollapsed((c) => !c), []);
  const onCloseMobile = useCallback(() => setMobileOpen(false), []);
  const onToggleMobileSidebar = useCallback(() => setMobileOpen((o) => !o), []);

  if (isAuthRoute) {
    return (
      <main className="main-content main-content--auth">
        <div className="page-container page-container--auth">{children}</div>
      </main>
    );
  }

  const sessionActive = authMe?.authenticated !== false;

  return (
    <PermissionsProvider authMe={authMe}>
      <FinancialAlertNotificationsProvider>
        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={onToggleCollapsed}
          isMobile={isMobile}
          mobileOpen={mobileOpen}
          onCloseMobile={onCloseMobile}
          authMe={authMe}
          setAuthMe={setAuthMe}
          sessionActive={sessionActive}
        />
        <main className="main-content">
          <Topbar showSidebarToggle={isMobile} onToggleSidebar={onToggleMobileSidebar} authMe={authMe} />
          <div className="page-container">{children}</div>
        </main>
        <Suspense fallback={null}>
          <FinancialActivityFlash />
        </Suspense>
        <GlobalFinancialAlertSubscriber enabled={sessionActive} />
      </FinancialAlertNotificationsProvider>
    </PermissionsProvider>
  );
}
