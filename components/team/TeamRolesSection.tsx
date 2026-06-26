'use client';

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Copy, Plus, RefreshCw, Shield, Trash2 } from 'lucide-react';
import { buildPermissionCatalogPayload } from '@/lib/rbac/catalogPayload';
import CreateRoleWizard from './CreateRoleWizard';
import { getRoleIcon } from './roleIcons';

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
  const hues = ['#eb459e', '#57f287', '#fee75c', '#ed4245', '#5865f2'];
  return hues[Math.abs(hash) % hues.length];
}

type RoleRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  isSystem: boolean;
  userCount: number;
  permissionCount: number;
};

type PermModule = {
  module: string;
  permissions: { id: string; name: string; description: string | null }[];
};

type WizardMode = 'create' | 'edit' | null;

export default function TeamRolesSection() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [rolesLoadError, setRolesLoadError] = useState(false);
  const [modules] = useState<PermModule[]>(STATIC_CATALOG.modules);
  const totalPermissions = STATIC_CATALOG.totalPermissions;

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [wizardMode, setWizardMode] = useState<WizardMode>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<string | null>('shield');
  const [permissionIds, setPermissionIds] = useState<string[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedRole = roles.find((r) => r.id === selectedId) ?? null;
  const RoleIcon = getRoleIcon(icon ?? selectedRole?.icon);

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
      setRoles(body.roles ?? []);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadRoleDetail = useCallback(async (id: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/roles/${id}`, { cache: 'no-store' });
      if (!res.ok) return;
      const body = await res.json();
      setName(body.role.name);
      setDescription(body.role.description ?? '');
      setIcon(body.role.icon ?? 'shield');
      setPermissionIds(body.role.permissionIds ?? []);
      setDirty(false);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoles();
  }, [loadRoles]);

  useEffect(() => {
    if (roles.length > 0 && !selectedId) {
      setSelectedId(roles[0].id);
    }
  }, [roles, selectedId]);

  useEffect(() => {
    if (selectedId) loadRoleDetail(selectedId);
  }, [selectedId, loadRoleDetail]);

  const syncRoles = async () => {
    setSyncing(true);
    try {
      await fetch('/api/roles/sync', { method: 'POST' });
      await loadRoles();
    } finally {
      setSyncing(false);
    }
  };

  const permissionLookup = useMemo(() => {
    const map = new Map<string, { name: string; module: string }>();
    for (const mod of modules) {
      for (const p of mod.permissions) map.set(p.id, { name: p.name, module: mod.module });
    }
    return map;
  }, [modules]);

  const groupedPermissions = useMemo(() => {
    const byModule = new Map<string, string[]>();
    for (const id of permissionIds) {
      const meta = permissionLookup.get(id);
      const mod = meta?.module ?? 'Other';
      const list = byModule.get(mod) ?? [];
      list.push(id);
      byModule.set(mod, list);
    }
    return Array.from(byModule.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [permissionIds, permissionLookup]);

  const openCreateWizard = () => {
    setWizardMode('create');
  };

  const openEditPermissions = () => {
    setWizardMode('edit');
  };

  const closeWizard = () => setWizardMode(null);

  const handleWizardComplete = async (payload: {
    name: string;
    description: string;
    icon: string;
    permissionIds: string[];
  }) => {
    if (wizardMode === 'create') {
      const res = await fetch('/api/roles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Create failed');
      const body = await res.json();
      closeWizard();
      await loadRoles();
      if (body.role?.id) setSelectedId(body.role.id);
      return;
    }

    if (!selectedId) return;
    const res = await fetch(`/api/roles/${selectedId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error('Update failed');
    closeWizard();
    await loadRoles();
    await loadRoleDetail(selectedId);
  };

  const saveDisplay = async () => {
    if (!selectedId || !name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/roles/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description, icon }),
      });
      if (!res.ok) throw new Error('Save failed');
      setDirty(false);
      await loadRoles();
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

  if (loading) {
    return (
      <div className="team-loading team-loading--panel" role="status">
        <span className="team-loading__spinner" aria-hidden />
        Loading roles…
      </div>
    );
  }

  if (roles.length === 0) {
    return (
      <div className="team-empty team-empty--panel">
        <div className="team-empty__icon" aria-hidden>
          <Shield size={22} strokeWidth={1.5} />
        </div>
        <p className="team-empty__title">
          {rolesLoadError ? 'Could not load roles' : 'No roles provisioned yet'}
        </p>
        <p className="team-empty__text">Set up default roles to manage permissions across your organization.</p>
        <button type="button" className="btn btn-primary" onClick={syncRoles} disabled={syncing}>
          <RefreshCw size={16} className={syncing ? 'team-spin' : undefined} aria-hidden />
          {syncing ? 'Provisioning…' : 'Provision system roles'}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="discord-roles">
        <aside className="discord-roles__list" aria-label="Roles">
          <div className="discord-roles__list-head">
            <span className="discord-roles__list-label">Roles — {roles.length}</span>
            <button
              type="button"
              className="discord-roles__add"
              onClick={openCreateWizard}
              aria-label="Add role"
              title="Add role"
            >
              <Plus size={15} strokeWidth={2.5} aria-hidden />
            </button>
          </div>

          <button type="button" className="btn btn-primary discord-roles__add-role" onClick={openCreateWizard}>
            <Plus size={15} aria-hidden />
            Add role
          </button>

          <ul className="discord-roles__items" role="list">
            {roles.map((r) => {
              const active = selectedId === r.id;
              const color = roleColor(r.slug);
              const ItemIcon = getRoleIcon(r.icon);
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    className={`discord-roles__item${active ? ' is-active' : ''}`}
                    onClick={() => setSelectedId(r.id)}
                    style={active ? ({ '--role-color': color } as CSSProperties) : undefined}
                  >
                    <span className="discord-roles__dot" style={{ background: color }} aria-hidden />
                    <ItemIcon size={14} className="discord-roles__item-icon" aria-hidden />
                    <span className="discord-roles__item-name">{r.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <div className="discord-roles__editor">
          {!selectedId ? (
            <div className="discord-roles__placeholder">
              <p>Select a role to view details, or add a new role.</p>
            </div>
          ) : detailLoading ? (
            <div className="discord-roles__placeholder" role="status">
              <span className="team-loading__spinner" aria-hidden />
              Loading role…
            </div>
          ) : (
            <>
              <header className="discord-roles__editor-head">
                <div className="discord-roles__title-row">
                  <span
                    className="discord-roles__dot discord-roles__dot--lg"
                    style={{ background: roleColor(selectedRole?.slug ?? '') }}
                    aria-hidden
                  />
                  <span className="discord-roles__role-icon" aria-hidden>
                    <RoleIcon size={18} />
                  </span>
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

                {selectedRole ? (
                  <p className="discord-roles__meta">
                    <span>{selectedRole.userCount} member{selectedRole.userCount === 1 ? '' : 's'}</span>
                    <span className="discord-roles__meta-sep" aria-hidden>·</span>
                    <span>{permissionIds.length} of {totalPermissions} permissions</span>
                    {selectedRole.isSystem ? (
                      <>
                        <span className="discord-roles__meta-sep" aria-hidden>·</span>
                        <span className="team-badge team-badge--system">System role</span>
                      </>
                    ) : null}
                  </p>
                ) : null}
              </header>

              <div className="discord-roles__editor-body">
                <section className="discord-roles__section">
                  <h3 className="discord-roles__section-title">Description</h3>
                  <textarea
                    className="discord-roles__field--textarea"
                    rows={3}
                    value={description}
                    onChange={(e) => {
                      setDescription(e.target.value);
                      setDirty(true);
                    }}
                    placeholder="What is this role for?"
                  />
                </section>

                <section className="discord-roles__section">
                  <div className="discord-roles__section-head">
                    <div>
                      <h3 className="discord-roles__section-title">Permissions</h3>
                      <p className="discord-roles__section-desc">
                        Permissions assigned to members with this role.
                      </p>
                    </div>
                    <button type="button" className="btn btn-primary account-btn-sm" onClick={openEditPermissions}>
                      Manage permissions
                    </button>
                  </div>

                  {groupedPermissions.length === 0 ? (
                    <p className="discord-roles__section-desc">No permissions assigned yet.</p>
                  ) : (
                    <div className="discord-roles__perm-summary">
                      {groupedPermissions.map(([module, ids]) => (
                        <div key={module} className="discord-role-detail__module">
                          <h4 className="discord-role-detail__module-title">{module}</h4>
                          <div className="discord-role-detail__chips">
                            {ids.map((id) => (
                              <span key={id} className="team-perm-chip" title={id}>
                                {permissionLookup.get(id)?.name ?? id}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>

              <footer className="discord-roles__editor-foot">
                <div className="discord-roles__foot-actions">
                  {selectedRole && !selectedRole.isSystem ? (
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
                  {selectedRole ? (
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
                    onClick={saveDisplay}
                    disabled={saving || !name.trim() || !dirty}
                  >
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              </footer>
            </>
          )}
        </div>
      </div>

      {wizardMode ? (
        <CreateRoleWizard
          mode={wizardMode}
          initialName={wizardMode === 'edit' ? name : ''}
          initialDescription={wizardMode === 'edit' ? description : ''}
          initialIcon={wizardMode === 'edit' ? icon : 'shield'}
          initialPermissionIds={wizardMode === 'edit' ? permissionIds : []}
          modules={modules}
          totalPermissions={totalPermissions}
          onClose={closeWizard}
          onComplete={handleWizardComplete}
        />
      ) : null}
    </>
  );
}
