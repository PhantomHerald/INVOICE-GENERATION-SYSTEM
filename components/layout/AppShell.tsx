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

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute = pathname === '/login' || pathname.startsWith('/signup');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [authMe, setAuthMe] = useState<AuthMeClientState>(null);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 960px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    fetch('/api/auth/me', { cache: 'no-store' })
      .then(async (r) => {
        if (!r.ok) return null;
        return r.json() as Promise<AuthMeClientState>;
      })
      .then((data) => {
        if (data) setAuthMe(data);
      })
      .catch(() => {
        /* keep null — middleware already validated the session */
      });
  }, []);

  useEffect(() => {
    const refreshAuthMe = () => {
      fetch('/api/auth/me', { cache: 'no-store' })
        .then(async (r) => {
          if (!r.ok) return null;
          return r.json() as Promise<AuthMeClientState>;
        })
        .then((data) => {
          if (data) setAuthMe(data);
        })
        .catch(() => {
          /* leave current auth state */
        });
    };
    window.addEventListener(AUTH_ME_REFRESH_EVENT, refreshAuthMe);
    return () => window.removeEventListener(AUTH_ME_REFRESH_EVENT, refreshAuthMe);
  }, []);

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
        />
        <main className="main-content">
          <Topbar showSidebarToggle={isMobile} onToggleSidebar={onToggleMobileSidebar} authMe={authMe} />
          <div className="page-container">{children}</div>
        </main>
        <Suspense fallback={null}>
          <FinancialActivityFlash />
        </Suspense>
        <GlobalFinancialAlertSubscriber enabled={Boolean(authMe?.authenticated)} />
      </FinancialAlertNotificationsProvider>
    </PermissionsProvider>
  );
}
