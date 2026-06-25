'use client';

import { useEffect, useState } from 'react';

type RoleOption = { id: string; name: string };

type Props = {
  onClose: () => void;
  onSuccess: () => void;
};

export default function InviteUserModal({ onClose, onSuccess }: Props) {
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [position, setPosition] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/roles')
      .then((r) => (r.ok ? r.json() : null))
      .then((body) => {
        const list = (body?.roles ?? []).map((r: { id: string; name: string }) => ({
          id: r.id,
          name: r.name,
        }));
        setRoles(list);
        const viewer = list.find((r: RoleOption) => r.name === 'Viewer');
        if (viewer) setRoleIds([viewer.id]);
      })
      .catch(() => setRoles([]));
  }, []);

  const toggleRole = (id: string) => {
    setRoleIds((prev) => (prev.includes(id) ? prev.filter((r) => r !== id) : [...prev, id]));
  };

  const submit = async () => {
    setError('');
    setSaving(true);
    try {
      const res = await fetch('/api/team/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName,
          lastName,
          email,
          phone: phone || null,
          department: department || null,
          position: position || null,
          roleIds,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.message ?? 'Invite failed');
      onSuccess();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Invite failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="team-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="team-modal"
        role="dialog"
        aria-labelledby="invite-user-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 id="invite-user-title" className="team-modal__title">
          Invite team member
        </h3>
        <p className="team-modal__subtitle">
          Send an invitation with role assignments. They&apos;ll join your organization after accepting.
        </p>

        <div className="team-form-grid">
          <div className="team-field">
            <label htmlFor="invite-first">First name</label>
            <input id="invite-first" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          </div>
          <div className="team-field">
            <label htmlFor="invite-last">Last name</label>
            <input id="invite-last" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          </div>
          <div className="team-field team-field--full">
            <label htmlFor="invite-email">Email</label>
            <input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="team-field">
            <label htmlFor="invite-phone">Phone</label>
            <input id="invite-phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="team-field">
            <label htmlFor="invite-dept">Department</label>
            <input id="invite-dept" value={department} onChange={(e) => setDepartment(e.target.value)} />
          </div>
          <div className="team-field team-field--full">
            <label htmlFor="invite-position">Position</label>
            <input id="invite-position" value={position} onChange={(e) => setPosition(e.target.value)} />
          </div>
          <div className="team-field team-field--full">
            <span style={{ fontSize: '0.78rem', color: 'var(--team-muted)' }}>Role assignment</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginTop: '0.35rem' }}>
              {roles.map((r) => (
                <label key={r.id} className="team-perm-row" style={{ cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={roleIds.includes(r.id)}
                    onChange={() => toggleRole(r.id)}
                  />
                  {r.name}
                </label>
              ))}
            </div>
          </div>
        </div>

        {error ? (
          <p style={{ color: '#b91c1c', fontSize: '0.82rem', marginTop: '0.75rem' }}>{error}</p>
        ) : null}

        <footer className="team-modal__footer">
          <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={saving}>
            {saving ? 'Sending…' : 'Send invitation'}
          </button>
        </footer>
      </div>
    </div>
  );
}
