'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Edit, Trash2, UserPlus } from 'lucide-react';
import { useFinancialAlertNotifications } from '@/components/notifications/FinancialAlertNotifications';
import AddClientModal from './AddClientModal';

export type ClientRow = {
  id: string;
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
};

type Props = {
  clients: ClientRow[];
};

export default function ClientsPageView({ clients }: Props) {
  const router = useRouter();
  const { pushActivityNotification } = useFinancialAlertNotifications();
  const [modalOpen, setModalOpen] = useState(false);

  function handleCreated(client: { id: string; name: string }) {
    router.refresh();
    pushActivityNotification({
      title: 'Client added',
      description: `${client.name} was saved to your directory.`,
      kind: 'system',
    });
  }

  return (
    <div className="clients-page">
      <div className="clients-header">
        <div className="clients-title-block">
          <h1>Clients</h1>
          <p className="clients-subtitle">Manage your business clients</p>
        </div>
        <button
          type="button"
          className="btn btn-primary clients-add-btn"
          onClick={() => setModalOpen(true)}
        >
          <UserPlus size={15} aria-hidden /> Add Client
        </button>
      </div>

      <div className="card clients-card">
        <div className="table-container">
          <table className="clients-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Company</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No clients found. Add your first client to get started.
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr key={client.id}>
                    <td className="client-name-cell">{client.name}</td>
                    <td>{client.company || '-'}</td>
                    <td>{client.email || '-'}</td>
                    <td>{client.phone || '-'}</td>
                    <td className="client-actions-cell">
                      <Link href={`/clients/${client.id}/edit`} className="client-action-link" title="Edit">
                        <Edit size={15} />
                      </Link>
                      <button className="client-action-delete" title="Delete" type="button">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddClientModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
