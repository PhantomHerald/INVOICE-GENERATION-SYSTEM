'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ClipboardList, Shield, Users } from 'lucide-react';
import { usePermissions } from '@/components/rbac/PermissionsContext';
import './team.css';

const NAV = [
  { href: '/team', label: 'Team directory', icon: Users, permission: 'users.view' },
  { href: '/team/roles', label: 'Roles & permissions', icon: Shield, permission: 'roles.view' },
  { href: '/team/audit', label: 'Audit logs', icon: ClipboardList, permission: 'audit.view' },
] as const;

export default function TeamShell({
  title,
  subtitle,
  flush,
  children,
}: {
  title: string;
  subtitle?: string;
  flush?: boolean;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? '';
  const { hasPermission } = usePermissions();

  return (
    <div className="team-page">
      <div className="team-layout">
        <aside className="team-sidebar" aria-label="Team management navigation">
          <p className="team-sidebar__eyebrow">Organization</p>
          <h1 className="team-sidebar__title">Team</h1>
          <nav>
            <ul className="team-nav__list" role="list">
              {NAV.filter((item) => hasPermission(item.permission)).map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`team-nav__btn${active ? ' is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon size={16} strokeWidth={1.75} aria-hidden />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>
        <main className="team-main">
          <header className="team-main__header">
            <h2 className="team-main__title">{title}</h2>
            {subtitle ? <p className="team-main__subtitle">{subtitle}</p> : null}
          </header>
          <div className={`team-main__body${flush ? ' team-main__body--flush' : ''}`}>{children}</div>
        </main>
      </div>
    </div>
  );
}
