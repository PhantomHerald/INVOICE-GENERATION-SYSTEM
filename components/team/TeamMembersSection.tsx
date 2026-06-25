'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus, Search, UserPlus } from 'lucide-react';
import InviteUserModal from './InviteUserModal';

type Member = {
  id: string;
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  department: string | null;
  position: string | null;
  status: string;
  roles: { id: string; name: string; slug: string }[];
  joinedAt: string;
};

function memberInitials(m: Pick<Member, 'firstName' | 'lastName' | 'email'>): string {
  const f = m.firstName.trim();
  const l = m.lastName.trim();
  if (f && l) return `${f[0]}${l[0]}`.toUpperCase();
  if (f.length >= 2) return f.slice(0, 2).toUpperCase();
  const e = m.email.trim();
  return e.length >= 2 ? e.slice(0, 2).toUpperCase() : '??';
}

function memberName(m: Pick<Member, 'firstName' | 'lastName'>): string {
  return [m.firstName.trim(), m.lastName.trim()].filter(Boolean).join(' ') || 'User';
}

export default function TeamMembersSection() {
  const [members, setMembers] = useState<Member[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, pendingInvites: 0 });
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/team/members?q=${encodeURIComponent(q)}`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Failed to load team');
      const body = await res.json();
      setMembers(body.members ?? []);
      setStats(body.stats ?? { total: 0, active: 0, pendingInvites: 0 });
    } catch {
      setMembers([]);
    } finally {
      setLoading(false);
    }
  }, [q]);

  useEffect(() => {
    const t = window.setTimeout(load, q ? 200 : 0);
    return () => window.clearTimeout(t);
  }, [load, q]);

  return (
    <>
      <div className="team-metrics">
        <div className="team-metric">
          <span className="team-metric__label">Team members</span>
          <span className="team-metric__value">{stats.total}</span>
        </div>
        <div className="team-metric">
          <span className="team-metric__label">Active</span>
          <span className="team-metric__value">{stats.active}</span>
        </div>
        <div className="team-metric">
          <span className="team-metric__label">Pending invites</span>
          <span className="team-metric__value">{stats.pendingInvites}</span>
        </div>
      </div>

      <section className="team-panel" aria-labelledby="team-directory-heading">
        <div className="team-panel__head team-panel__head--plain">
          <div className="team-panel__titles">
            <h3 id="team-directory-heading" className="team-panel__title">
              Directory
            </h3>
            <p className="team-panel__desc">People in your organization and their assigned roles.</p>
          </div>
        </div>

        <div className="team-toolbar">
          <div className="team-search">
            <Search size={15} strokeWidth={1.75} aria-hidden />
            <input
              type="search"
              placeholder="Search by name, email, or department…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              aria-label="Search team members"
            />
          </div>
          <button type="button" className="btn btn-primary" onClick={() => setInviteOpen(true)}>
            <UserPlus size={16} strokeWidth={1.75} aria-hidden />
            Invite user
          </button>
        </div>

        {loading ? (
          <div className="team-loading">Loading team directory…</div>
        ) : members.length === 0 ? (
          <div className="team-empty">
            <p className="team-empty__title">No team members found</p>
            <p className="team-empty__text">Invite colleagues to collaborate in your organization workspace.</p>
            <button type="button" className="btn btn-primary" onClick={() => setInviteOpen(true)}>
              <Plus size={16} aria-hidden />
              Invite first member
            </button>
          </div>
        ) : (
          <div className="team-panel__body">
            <div className="team-member-list">
              {members.map((m) => (
                <article key={m.id} className="team-member-row">
                  <div className="team-member-row__avatar" aria-hidden>
                    {memberInitials(m)}
                  </div>
                  <div>
                    <p className="team-member-row__name">{memberName(m)}</p>
                    <p className="team-member-row__email">{m.email}</p>
                    {(m.department || m.position) && (
                      <p className="team-member-row__detail">
                        {[m.department, m.position].filter(Boolean).join(' · ')}
                      </p>
                    )}
                  </div>
                  <div className="team-member-row__aside">
                    <div className="team-member-row__roles">
                      {m.roles.length === 0 ? (
                        <span className="team-badge">Unassigned</span>
                      ) : (
                        m.roles.map((r) => (
                          <span key={r.id} className="team-role-chip">
                            {r.name}
                          </span>
                        ))
                      )}
                    </div>
                    <span className={`team-badge team-badge--${m.status.toLowerCase()}`}>{m.status}</span>
                    <span className="team-member-row__date">
                      Joined {new Date(m.joinedAt).toLocaleDateString()}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {inviteOpen ? (
        <InviteUserModal
          onClose={() => setInviteOpen(false)}
          onSuccess={() => {
            setInviteOpen(false);
            load();
          }}
        />
      ) : null}
    </>
  );
}
