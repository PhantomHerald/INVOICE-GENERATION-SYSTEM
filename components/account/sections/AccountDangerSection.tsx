'use client';

import { useState } from 'react';
import { deactivateAccount, deleteAccount } from '@/lib/account/accountService';
import AccountConfirmModal from '../AccountConfirmModal';
import { useAccount } from '../AccountContext';

export default function AccountDangerSection() {
  const { setBundle, showToast } = useAccount();
  const [deactivateOpen, setDeactivateOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deactivateText, setDeactivateText] = useState('');
  const [deleteText, setDeleteText] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <div className="account-section">
      <div className="account-block account-block--soft">
        <p className="account-block__title">Deactivate account</p>
        <p className="account-block__lead">
          Temporarily disable access. Your data will be retained until you reactivate.
        </p>
        <button type="button" className="account-btn-danger-outline" onClick={() => setDeactivateOpen(true)}>
          Deactivate account
        </button>
      </div>

      <div className="account-delete-box">
        <h3 className="account-delete-box__title">Delete account</h3>
        <p className="account-delete-box__desc">
          Permanently delete your account, workspaces, invoices, and clients. This cannot be undone.
        </p>
        <button type="button" className="account-delete-box__btn" onClick={() => setDeleteOpen(true)}>
          Delete account
        </button>
      </div>

      <AccountConfirmModal
        open={deactivateOpen}
        title="Deactivate account"
        description="Your account will be deactivated until reactivated by support."
        confirmLabel="Type CONFIRM to proceed"
        confirmText="CONFIRM"
        typedConfirm={deactivateText}
        onTypedConfirmChange={setDeactivateText}
        loading={loading}
        onClose={() => { setDeactivateOpen(false); setDeactivateText(''); }}
        onConfirm={async () => {
          setLoading(true);
          try {
            await deactivateAccount(deactivateText);
            setBundle((prev) => ({
              ...prev,
              overview: {
                ...prev.overview,
                profile: { ...prev.overview.profile, accountStatus: 'deactivated' },
              },
            }));
            showToast('Account deactivated');
            setDeactivateOpen(false);
            setDeactivateText('');
          } catch (e) {
            showToast(e instanceof Error ? e.message : 'Deactivation failed', 'error');
          } finally {
            setLoading(false);
          }
        }}
      />

      <AccountConfirmModal
        open={deleteOpen}
        title="Delete account"
        description="This schedules permanent deletion of your account and all data."
        confirmLabel="Type DELETE ACCOUNT to proceed"
        confirmText="DELETE ACCOUNT"
        typedConfirm={deleteText}
        onTypedConfirmChange={setDeleteText}
        loading={loading}
        onClose={() => { setDeleteOpen(false); setDeleteText(''); }}
        onConfirm={async () => {
          setLoading(true);
          try {
            await deleteAccount(deleteText);
            setBundle((prev) => ({
              ...prev,
              overview: {
                ...prev.overview,
                profile: { ...prev.overview.profile, accountStatus: 'pending_deletion' },
              },
            }));
            showToast('Deletion scheduled');
            setDeleteOpen(false);
            setDeleteText('');
          } catch (e) {
            showToast(e instanceof Error ? e.message : 'Deletion failed', 'error');
          } finally {
            setLoading(false);
          }
        }}
      />
    </div>
  );
}
