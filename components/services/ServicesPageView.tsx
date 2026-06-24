'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Edit, PlusCircle, Trash2 } from 'lucide-react';
import { useFinancialAlertNotifications } from '@/components/notifications/FinancialAlertNotifications';
import AddServiceModal from './AddServiceModal';

export type ServiceRow = {
  id: string;
  name: string;
  category: string;
  description: string | null;
  price: number;
  isHourly: boolean;
};

type Props = {
  services: ServiceRow[];
};

export default function ServicesPageView({ services }: Props) {
  const router = useRouter();
  const { pushActivityNotification } = useFinancialAlertNotifications();
  const [modalOpen, setModalOpen] = useState(false);

  function handleCreated(service: { id: string; name: string }) {
    router.refresh();
    pushActivityNotification({
      title: 'Service added',
      description: `${service.name} is ready to use on invoices.`,
      kind: 'system',
    });
  }

  return (
    <div className="services-page">
      <div className="services-header">
        <div className="services-title-block">
          <h1>Service Catalog</h1>
          <p className="services-subtitle">Manage the services and products you offer</p>
        </div>
        <button
          type="button"
          className="btn btn-primary services-add-btn"
          onClick={() => setModalOpen(true)}
        >
          <PlusCircle size={15} aria-hidden /> Add Service
        </button>
      </div>

      <div className="card services-card">
        <div className="table-container">
          <table className="services-table">
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Category</th>
                <th>Description</th>
                <th>Pricing</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                    No services found. Add your first service to get started.
                  </td>
                </tr>
              ) : (
                services.map((service) => (
                  <tr key={service.id}>
                    <td className="service-name-cell">{service.name}</td>
                    <td>
                      <span className="service-category-badge">{service.category}</span>
                    </td>
                    <td className="service-description-cell">
                      {service.description
                        ? service.description.length > 50
                          ? `${service.description.substring(0, 50)}...`
                          : service.description
                        : '-'}
                    </td>
                    <td className="service-price-cell">
                      ${service.price.toFixed(2)} {service.isHourly ? '/ hr' : '(Fixed)'}
                    </td>
                    <td className="service-actions-cell">
                      <Link href={`/services/${service.id}/edit`} className="service-action-link" title="Edit">
                        <Edit size={15} />
                      </Link>
                      <button className="service-action-delete" title="Delete" type="button">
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

      <AddServiceModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
