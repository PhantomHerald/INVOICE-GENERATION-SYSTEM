'use client';

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Copy, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { buildPermissionCatalogPayload } from '@/lib/rbac/catalogPayload';

const STATIC_CATALOG = buildPermissionCatalogPayload();

const ROLE_COLORS: Record<string, string> = {
  owner: '#e03e3e',
  manager: '#f0b132',
  accountant: '#3ba55c',
  sales: '#5865f2',
  viewer: '#99aab5',
};

function roleColor(slug: string): string {
  if (ROLE_COLORS[slug]) return ROLE_COLORS[slug];
  let hash = 0;
  for (let i = 0; i < slug.length; i++) hash = slug.charCodeAt(i) + ((hash << 5) - hash);
  const hues = ['#eb459e', '#57f287', '#fee75c', '#ed4245', '#5865f2', '#eb459e'];
  return hues[Math.abs(hash) % hues.length];
}

type RoleRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isSystem: boolean;
  userCount: number;
  permissionCount: number;
};

type PermModule = {
  module: string;
  permissions: { id: string; name: string; description: string | null }[];
};

type EditorTab = 'display' | 'permissions';

export default function TeamRolesSection() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [rolesLoadError, setRolesLoadError] = useState(false);
  const [modules, setModules] = useState<PermModule[]>(STATIC_CATALOG.modules);
  const [totalPermissions, setTotalPermissions] = useState(STATIC_CATALOG.totalPermissions);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [tab, setTab] = useState<EditorTab>('permissions');
  const [detailLoading, setDetailLoading] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissionIds, setPermissionIds] = useState<string[]>([]);
  const [permSearch, setPermSearch] = useState('');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedId) ?? null;

  const loadRoles = useCallback(async () => {
    setLoading(true);
    setRolesLoadError(false);
    try {
      const res = await fetch('/api/roles', { cache: 'no-store' });
      if (!res.ok) {
        setRolesLoadError(true);
        return;
      }
      const body = await res.json();
      let nextRoles: RoleRow[] = body.roles ?? [];

      if (nextRoles.length === 0) {
        await fetch('/api/roles/sync', { method: 'POST' });
        const retry = await fetch('/api/roles', { cache: 'no-store' });
        if (retry.ok) {
          const retryBody = await retry.json();
          nextRoles = retryBody.roles ?? [];
        }
      }

      setRoles(nextRoles);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPermissions = useCallback(async () => {
    const res = await fetch('/api/permissions', { cache: 'no-store' });
    if (!res.ok) return;
    const body = await res.json();
    if (body.modules?.length) setModules(body.modules);
    if (body.totalPermissions) setTotalPermissions(body.totalPermissions);
  }, []);

  const loadRoleDetail = useCallback(async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/roles/${id}`, { cache: 'no-store' });
      if (!res.ok) return;
      const body = await res.json();
      setName(body.role.name);
      setDescription(body.role.description ?? '');
      setPermissionIds(body.role.permissionIds ?? []);
      setDirty(false);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
    loadPermissions();
  }, [loadRoles, loadPermissions]);

  useEffect(() => {
    if (roles.length > 0 && !selectedId && !creating) {
      setSelectedId(roles[0].id);
    }
  }, [roles, selectedId, creating]);

  useEffect(() => {
    if (selectedId && !creating) {
      loadRoleDetail(selectedId);
    }
  }, [selectedId, creating, loadRoleDetail]);

  const syncRoles = async () => {
    setSyncing(true);
    try {
      await fetch('/api/roles/sync', { method: 'POST' });
      await loadRoles();
    } finally {
      setSyncing(false);
    }
  };

  const selectRole = (id: string) => {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    setCreating(false);
    setSelectedId(id);
    setTab('permissions');
  };

  const startCreate = () => {
    if (dirty && !window.confirm('Discard unsaved changes?')) return;
    setCreating(true);
    setSelectedId(null);
    setName('');
    setDescription('');
    setPermissionIds([]);
    setDirty(false);
    setTab('display');
  };

  const filteredModules = useMemo(
    () =>
      modules
        .map((m) => ({
          ...m,
          permissions: m.permissions.filter(
            (p) =>
              !permSearch.trim() ||
              p.id.includes(permSearch.toLowerCase()) ||
              p.name.toLowerCase().includes(permSearch.toLowerCase()) ||
              (p.description ?? '').toLowerCase().includes(permSearch.toLowerCase()),
          ),
        }))
        .filter((m) => m.permissions.length > 0),
    [modules, permSearch],
  );

  const togglePerm = (id: string) => {
    setPermissionIds((prev) => (prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]));
    setDirty(true);
  };

  const saveRole = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      const payload = { name: name.trim(), description, permissionIds };
      const res = creating
        ? await fetch('/api/roles', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch(`/api/roles/${selectedId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
      if (!res.ok) throw new Error('Save failed');
      const body = creating ? await res.json() : null;
      setCreating(false);
      setDirty(false);
      await loadRoles();
      if (body?.role?.id) setSelectedId(body.role.id);
    } finally {
      setSaving(false);
    }
  };

  const cloneRole = async () => {
    if (!selectedId || !selectedRole) return;
    await fetch(`/api/roles/${selectedId}/clone`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: `${selectedRole.name} Copy` }),
    });
    await loadRoles();
  };

  const showEditor = creating || selectedId;

  if (loading) {
    return <div className="team-loading discord-roles__loading">Loading roles…</div>;
  }

  if (roles.length === 0) {
    return (
      <div className="team-empty">
        <p className="team-empty__title">
          {rolesLoadError ? 'Could not load roles' : 'No roles provisioned yet'}
        </p>
        <p className="team-empty__text">
          Set up default roles to manage permissions across your organization.
        </p>
        <button type="button" className="btn btn-primary" onClick={syncRoles} disabled={syncing}>
          <RefreshCw size={16} aria-hidden />
          {syncing ? 'Provisioning…' : 'Provision system roles'}
        </button>
      </div>
    );
  }

  return (
    <div className="discord-roles">
      {/* Role list — Discord left column */}
      <aside className="discord-roles__list" aria-label="Roles">
        <div className="discord-roles__list-head">
          <span className="discord-roles__list-label">Roles — {roles.length}</span>
          <button
            type="button"
            className="discord-roles__add"
            onClick={startCreate}
            aria-label="Create role"
            title="Create role"
          >
            <Plus size={15} strokeWidth={2.5} aria-hidden />
          </button>
        </div>

        <ul className="discord-roles__items" role="list">
          {roles.map((r) => {
            const active = !creating && selectedId === r.id;
            const color = roleColor(r.slug);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  className={`discord-roles__item${active ? ' is-active' : ''}`}
                  onClick={() => selectRole(r.id)}
                  style={active ? ({ '--role-color': color } as CSSProperties) : undefined}
                >
                  <span className="discord-roles__dot" style={{ background: color }} aria-hidden />
                  <span className="discord-roles__item-name">{r.name}</span>
                </button>
              </li>
            );
          })}
          {creating ? (
            <li>
              <div className="discord-roles__item is-active is-new">
                <span className="discord-roles__dot" style={{ background: '#99aab5' }} aria-hidden />
                <span className="discord-roles__item-name">New role</span>
              </div>
            </li>
          ) : null}
        </ul>
      </aside>

      {/* Role editor — Discord right column */}
      <div className="discord-roles__editor">
        {!showEditor ? (
          <div className="discord-roles__placeholder">
            <p>Select a role to edit its settings and permissions.</p>
          </div>
        ) : detailLoading && !creating ? (
          <div className="discord-roles__placeholder">Loading role…</div>
        ) : (
          <>
            <header className="discord-roles__editor-head">
              <div className="discord-roles__title-row">
                {creating || selectedRole ? (
                  <span
                    className="discord-roles__dot discord-roles__dot--lg"
                    style={{
                      background: roleColor(creating ? 'new' : (selectedRole?.slug ?? '')),
                    }}
                    aria-hidden
                  />
                ) : null}
                <input
                  className="discord-roles__name-input"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Role name"
                  aria-label="Role name"
                />
              </div>

              {selectedRole && !creating ? (
                <p className="discord-roles__meta">
                  {selectedRole.userCount} member{selectedRole.userCount === 1 ? '' : 's'}
                  {' · '}
                  {permissionIds.length} of {totalPermissions} permissions
                  {selectedRole.isSystem ? ' · System role' : ''}
                </p>
              ) : null}

              <div className="discord-roles__tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'display'}
                  className={`discord-roles__tab${tab === 'display' ? ' is-active' : ''}`}
                  onClick={() => setTab('display')}
                >
                  Display
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'permissions'}
                  className={`discord-roles__tab${tab === 'permissions' ? ' is-active' : ''}`}
                  onClick={() => setTab('permissions')}
                >
                  Permissions
                </button>
              </div>
            </header>

            <div className="discord-roles__editor-body">
              {tab === 'display' ? (
                <section className="discord-roles__section">
                  <h3 className="discord-roles__section-title">Role appearance</h3>
                  <p className="discord-roles__section-desc">
                    Members with this role appear with the role name in the team directory.
                  </p>
                  <label className="discord-roles__field">
                    <span className="discord-roles__field-label">Description</span>
                    <textarea
                      rows={3}
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value);
                        setDirty(true);
                      }}
                      placeholder="What is this role for?"
                    />
                  </label>
                </section>
              ) : (
                <section className="discord-roles__section">
                  <h3 className="discord-roles__section-title">Role permissions</h3>
                  <p className="discord-roles__section-desc">
                    Members with this role receive these permissions. Toggle each permission on or off.
                  </p>

                  <div className="discord-roles__perm-search">
                    <Search size={14} aria-hidden />
                    <input
                      type="search"
                      placeholder="Search permissions"
                      value={permSearch}
                      onChange={(e) => setPermSearch(e.target.value)}
                    />
                  </div>

                  <div className="discord-roles__perm-groups">
                    {filteredModules.map((mod) => (
                      <div key={mod.module} className="discord-perm-group">
                        <h4 className="discord-perm-group__title">{mod.module}</h4>
                        <ul className="discord-perm-group__list" role="list">
                          {mod.permissions.map((p) => {
                            const on = permissionIds.includes(p.id);
                            return (
                              <li key={p.id} className="discord-perm-row">
                                <div className="discord-perm-row__text">
                                  <span className="discord-perm-row__name">{p.name}</span>
                                  {p.description ? (
                                    <span className="discord-perm-row__desc">{p.description}</span>
                                  ) : null}
                                </div>
                                <button
                                  type="button"
                                  role="switch"
                                  aria-checked={on}
                                  aria-label={`${p.name} permission`}
                                  className={`discord-toggle${on ? ' is-on' : ''}`}
                                  onClick={() => togglePerm(p.id)}
                                >
                                  <span className="discord-toggle__knob" aria-hidden />
                                </button>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <footer className="discord-roles__editor-foot">
              <div className="discord-roles__foot-actions">
                {selectedId && !creating && !selectedRole?.isSystem ? (
                  <button
                    type="button"
                    className="discord-roles__foot-btn discord-roles__foot-btn--danger"
                    disabled
                    title="Reassign members before deleting"
                  >
                    <Trash2 size={14} aria-hidden />
                    Delete role
                  </button>
                ) : null}
                {selectedId && !creating ? (
                  <button type="button" className="discord-roles__foot-btn" onClick={cloneRole}>
                    <Copy size={14} aria-hidden />
                    Clone role
                  </button>
                ) : null}
              </div>
              <div className="discord-roles__foot-save">
                {dirty ? (
                  <span className="discord-roles__unsaved">Careful — you have unsaved changes!</span>
                ) : null}
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={saveRole}
                  disabled={saving || !name.trim() || (!dirty && !creating)}
                >
                  {saving ? 'Saving…' : 'Save changes'}
                </button>
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
