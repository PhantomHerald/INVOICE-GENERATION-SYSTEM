'use client';

import { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { permissionTagTone } from './roleIcons';

type Perm = { id: string; name: string; description: string | null };

type Props = {
  category: string;
  permissions: Perm[];
  selectedIds: string[];
  onClose: () => void;
  onSave: (ids: string[]) => void;
};

export default function EditCategoryPermissionsModal({
  category,
  permissions,
  selectedIds,
  onClose,
  onSave,
}: Props) {
  const [draft, setDraft] = useState<string[]>(selectedIds);

  const selected = useMemo(
    () => permissions.filter((p) => draft.includes(p.id)),
    [permissions, draft],
  );
  const unselected = useMemo(
    () => permissions.filter((p) => !draft.includes(p.id)),
    [permissions, draft],
  );

  const add = (id: string) => setDraft((prev) => [...prev, id]);
  const remove = (id: string) => setDraft((prev) => prev.filter((p) => p !== id));

  return (
    <div className="role-wizard-backdrop role-wizard-backdrop--nested" role="presentation" onClick={onClose}>
      <div
        className="role-wizard role-wizard--compact"
        role="dialog"
        aria-labelledby="edit-cat-title"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="role-wizard__head">
          <h2 id="edit-cat-title" className="role-wizard__title">
            Edit Permissions
          </h2>
          <p className="role-wizard__subtitle">Category: {category}</p>
        </header>

        <div className="role-wizard__body role-wizard__body--compact">
          <section className="role-cat-edit">
            <h3 className="role-cat-edit__label">Selected</h3>
            <div className="role-cat-edit__zone">
              {selected.length === 0 ? (
                <p className="role-cat-edit__empty">No items selected.</p>
              ) : (
                <div className="role-cat-edit__chips">
                  {selected.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`role-perm-tag role-perm-tag--${permissionTagTone(p.id)} role-perm-tag--removable`}
                      onClick={() => remove(p.id)}
                    >
                      {p.name}
                      <X size={12} aria-hidden />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="role-cat-edit">
            <h3 className="role-cat-edit__label">Unselected</h3>
            <div className="role-cat-edit__zone role-cat-edit__zone--open">
              {unselected.length === 0 ? (
                <p className="role-cat-edit__empty">All permissions in this category are selected.</p>
              ) : (
                <div className="role-cat-edit__chips">
                  {unselected.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`role-perm-tag role-perm-tag--${permissionTagTone(p.id)} role-perm-tag--addable`}
                      onClick={() => add(p.id)}
                    >
                      {p.name}
                      <Plus size={12} aria-hidden />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>

        <footer className="role-wizard__foot">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onSave(draft)}>
            Save
          </button>
        </footer>
      </div>
    </div>
  );
}
