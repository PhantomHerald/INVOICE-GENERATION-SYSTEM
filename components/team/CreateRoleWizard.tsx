'use client';

import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronDown,
  Pencil,
  Search,
  UserRound,
} from 'lucide-react';
import EditCategoryPermissionsModal from './EditCategoryPermissionsModal';
import { ROLE_ICON_OPTIONS, getRoleIcon, permissionTagTone, type RoleIconKey } from './roleIcons';
import './role-wizard.css';

type PermModule = {
  module: string;
  permissions: { id: string; name: string; description: string | null }[];
};

type Props = {
  mode: 'create' | 'edit';
  initialName?: string;
  initialDescription?: string;
  initialIcon?: string | null;
  initialPermissionIds?: string[];
  modules: PermModule[];
  totalPermissions: number;
  onClose: () => void;
  onComplete: (payload: {
    name: string;
    description: string;
    icon: string;
    permissionIds: string[];
  }) => Promise<void>;
};

type FilterMode = 'all' | 'selected' | 'unselected';

export default function CreateRoleWizard({
  mode,
  initialName = '',
  initialDescription = '',
  initialIcon = 'shield',
  initialPermissionIds = [],
  modules,
  totalPermissions,
  onClose,
  onComplete,
}: Props) {
  const [step, setStep] = useState<1 | 2>(mode === 'edit' ? 2 : 1);
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [icon, setIcon] = useState<RoleIconKey>((initialIcon as RoleIconKey) || 'shield');
  const [iconOpen, setIconOpen] = useState(false);
  const [permissionIds, setPermissionIds] = useState<string[]>(initialPermissionIds);
  const [permSearch, setPermSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');
  const [editCategory, setEditCategory] = useState<PermModule | null>(null);
  const [saving, setSaving] = useState(false);

  const IconPreview = getRoleIcon(icon);

  const flatPerms = useMemo(
    () => modules.flatMap((m) => m.permissions.map((p) => ({ ...p, module: m.module }))),
    [modules],
  );

  const filteredModules = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    return modules
      .map((m) => {
        let perms = m.permissions;
        if (q) {
          perms = perms.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.id.toLowerCase().includes(q) ||
              m.module.toLowerCase().includes(q),
          );
        }
        if (filter === 'selected') {
          perms = perms.filter((p) => permissionIds.includes(p.id));
        } else if (filter === 'unselected') {
          perms = perms.filter((p) => !permissionIds.includes(p.id));
        }
        const selectedInModule = m.permissions.filter((p) => permissionIds.includes(p.id));
        return { ...m, permissions: perms, selectedInModule };
      })
      .filter((m) => m.permissions.length > 0 || m.selectedInModule.length > 0);
  }, [modules, permSearch, filter, permissionIds]);

  const visibleCount = filteredModules.reduce((n, m) => n + m.permissions.length, 0);

  const toggleModule = (modulePerms: { id: string }[], checked: boolean) => {
    const ids = modulePerms.map((p) => p.id);
    setPermissionIds((prev) => {
      const set = new Set(prev);
      for (const id of ids) {
        if (checked) set.add(id);
        else set.delete(id);
      }
      return Array.from(set);
    });
  };

  const saveCategory = (moduleName: string, ids: string[]) => {
    const modulePermIds = modules.find((m) => m.module === moduleName)?.permissions.map((p) => p.id) ?? [];
    setPermissionIds((prev) => {
      const without = prev.filter((id) => !modulePermIds.includes(id));
      return [...without, ...ids];
    });
    setEditCategory(null);
  };

  const handleContinue = () => {
    if (!name.trim()) return;
    setStep(2);
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onComplete({
        name: name.trim(),
        description: description.trim(),
        icon,
        permissionIds,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="role-wizard-backdrop" role="presentation" onClick={onClose}>
        <div
          className={`role-wizard${step === 2 ? ' role-wizard--wide' : ''}`}
          role="dialog"
          aria-labelledby="role-wizard-title"
          onClick={(e) => e.stopPropagation()}
        >
          {step === 1 ? (
            <>
              <header className="role-wizard__head">
                <h2 id="role-wizard-title" className="role-wizard__title">
                  Create Role
                </h2>
                <p className="role-wizard__subtitle">
                  Create a custom role to manage access and responsibilities within the system.
                </p>
              </header>

              <div className="role-wizard__body">
                <label className="role-field">
                  <span className="role-field__label">Role Name</span>
                  <span className="role-field__input-wrap">
                    <UserRound size={16} className="role-field__icon" aria-hidden />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Eg. Shop Admin"
                    />
                  </span>
                </label>

                <label className="role-field">
                  <span className="role-field__label">Description</span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Give a brief description of the role"
                  />
                </label>

                <div className="role-field">
                  <span className="role-field__label">Icon</span>
                  <div className="role-icon-select">
                    <button
                      type="button"
                      className="role-icon-select__trigger"
                      onClick={() => setIconOpen((o) => !o)}
                      aria-expanded={iconOpen}
                    >
                      <span className="role-icon-select__preview" aria-hidden>
                        <IconPreview size={16} />
                      </span>
                      <span className="role-icon-select__text">
                        {ROLE_ICON_OPTIONS.find((o) => o.key === icon)?.label ?? 'Select an icon'}
                      </span>
                      <ChevronDown size={16} className="role-icon-select__chev" aria-hidden />
                    </button>
                    {iconOpen ? (
                      <ul className="role-icon-select__menu" role="listbox">
                        {ROLE_ICON_OPTIONS.map(({ key, label, Icon }) => (
                          <li key={key}>
                            <button
                              type="button"
                              className={`role-icon-select__option${icon === key ? ' is-active' : ''}`}
                              onClick={() => {
                                setIcon(key);
                                setIconOpen(false);
                              }}
                            >
                              <Icon size={16} aria-hidden />
                              {label}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              </div>

              <footer className="role-wizard__foot role-wizard__foot--split">
                <span className="role-wizard__step">Step 1 of 2</span>
                <div className="role-wizard__foot-actions">
                  <button type="button" className="btn btn-outline" onClick={onClose}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleContinue}
                    disabled={!name.trim()}
                  >
                    Continue
                  </button>
                </div>
              </footer>
            </>
          ) : (
            <>
              <header className="role-wizard__head role-wizard__head--row">
                {mode === 'create' ? (
                  <button
                    type="button"
                    className="role-wizard__back"
                    onClick={() => setStep(1)}
                    aria-label="Back to role details"
                  >
                    <ArrowLeft size={18} aria-hidden />
                  </button>
                ) : null}
                <div>
                  <h2 id="role-wizard-title" className="role-wizard__title">
                    Add Permission
                  </h2>
                  <p className="role-wizard__subtitle">Select permissions that this role should have.</p>
                </div>
              </header>

              <div className="role-wizard__body role-wizard__body--table">
                <div className="role-perm-toolbar">
                  <div className="role-perm-toolbar__search">
                    <Search size={15} aria-hidden />
                    <input
                      type="search"
                      placeholder="Search for permission"
                      value={permSearch}
                      onChange={(e) => setPermSearch(e.target.value)}
                    />
                  </div>
                  <select
                    className="role-perm-toolbar__filter"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value as FilterMode)}
                    aria-label="Filter permissions"
                  >
                    <option value="all">All Permissions</option>
                    <option value="selected">Selected only</option>
                    <option value="unselected">Unselected only</option>
                  </select>
                </div>

                <p className="role-perm-stats">
                  Results: <strong>{visibleCount}</strong> of <strong>{totalPermissions}</strong> Permissions
                  {' | '}
                  <strong>{permissionIds.length}</strong> Selected
                </p>

                <div className="role-perm-table-wrap">
                  <table className="role-perm-table">
                    <thead>
                      <tr>
                        <th className="role-perm-table__check" aria-label="Select" />
                        <th>Category</th>
                        <th>Permission</th>
                        <th className="role-perm-table__edit">Edit</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredModules.map((mod) => {
                        const fullModule = modules.find((m) => m.module === mod.module);
                        const modulePerms = fullModule?.permissions ?? mod.permissions;
                        const selectedInCat = modulePerms.filter((p) => permissionIds.includes(p.id));
                        const allSelected =
                          modulePerms.length > 0 &&
                          modulePerms.every((p) => permissionIds.includes(p.id));
                        const someSelected = modulePerms.some((p) => permissionIds.includes(p.id));

                        return (
                          <tr key={mod.module}>
                            <td className="role-perm-table__check">
                              <input
                                type="checkbox"
                                checked={allSelected}
                                ref={(el) => {
                                  if (el) el.indeterminate = someSelected && !allSelected;
                                }}
                                onChange={(e) => toggleModule(modulePerms, e.target.checked)}
                                aria-label={`Select all in ${mod.module}`}
                              />
                            </td>
                            <td className="role-perm-table__category">{mod.module}</td>
                            <td>
                              <div className="role-perm-table__tags">
                                {selectedInCat.length === 0 ? (
                                  <span className="role-perm-table__none">No permissions selected</span>
                                ) : (
                                  selectedInCat.map((p) => (
                                    <span
                                      key={p.id}
                                      className={`role-perm-tag role-perm-tag--${permissionTagTone(p.id)}`}
                                    >
                                      {p.name}
                                    </span>
                                  ))
                                )}
                              </div>
                            </td>
                            <td className="role-perm-table__edit">
                              <button
                                type="button"
                                className="role-perm-table__edit-btn"
                                aria-label={`Edit ${mod.module} permissions`}
                                onClick={() => setEditCategory(modules.find((m) => m.module === mod.module) ?? null)}
                              >
                                <Pencil size={14} aria-hidden />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              <footer className="role-wizard__foot role-wizard__foot--split">
                <span className="role-wizard__step">Step 2 of 2</span>
                <div className="role-wizard__foot-actions">
                  <button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={handleSubmit}
                    disabled={saving || !name.trim()}
                  >
                    {saving ? 'Saving…' : mode === 'create' ? 'Create Role' : 'Save changes'}
                  </button>
                </div>
              </footer>
            </>
          )}
        </div>
      </div>

      {editCategory ? (
        <EditCategoryPermissionsModal
          category={editCategory.module}
          permissions={editCategory.permissions}
          selectedIds={permissionIds.filter((id) =>
            editCategory.permissions.some((p) => p.id === id),
          )}
          onClose={() => setEditCategory(null)}
          onSave={(ids) => saveCategory(editCategory.module, ids)}
        />
      ) : null}
    </>
  );
}
