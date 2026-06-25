'use client';

import { useState } from 'react';
import { Info } from 'lucide-react';
import { deleteAccount } from '@/lib/account/accountService';
import AccountConfirmModal from './AccountConfirmModal';
import { useAccount } from './AccountContext';

export default function AccountDeleteBox() {
  const { setBundle, showToast } = useAccount();
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  const [loading, setLoading] = useState(false);

  return (
    <>
      <div className="account-delete-box">
        <h3 className="account-delete-box__title">Delete account</h3>
        <p className="account-delete-box__notice">
          <Info size={14} strokeWidth={1.75} aria-hidden />
          <span>
            After making a deletion request, you will have <strong>6 months</strong> to maintain this account.
          </span>
        </p>
        <p className="account-delete-box__desc">
          To permanently erase your whole account, including all workspaces, invoices, and clients, delete your account.
        </p>
        <button type="button" className="account-delete-box__btn" onClick={() => setOpen(true)}>
          Delete account
        </button>
      </div>

      <AccountConfirmModal
        open={open}
        title="Delete account"
        description="This will schedule permanent deletion of your account and all associated data."
        confirmLabel="Type DELETE ACCOUNT to proceed"
        confirmText="DELETE ACCOUNT"
        typedConfirm={typed}
        onTypedConfirmChange={setTyped}
        loading={loading}
        danger
        onClose={() => { setOpen(false); setTyped(''); }}
        onConfirm={async () => {
          setLoading(true);
          try {
            await deleteAccount(typed);
            setBundle((prev) => ({
              ...prev,
              overview: {
                ...prev.overview,
                profile: { ...prev.overview.profile, accountStatus: 'pending_deletion' },
              },
            }));
            showToast('Deletion scheduled');
            setOpen(false);
            setTyped('');
          } catch (e) {
            showToast(e instanceof Error ? e.message : 'Deletion failed', 'error');
          } finally {
            setLoading(false);
          }
        }}
      />
    </>
  );
}
