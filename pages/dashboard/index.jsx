import dynamic from 'next/dynamic';
import React from 'react';

const FunctionalDashboard = dynamic(() => import('../../src/features/dashboard/view/components/FunctionalDashboard'), {
  ssr: false
});

const SellerDashboard = dynamic(() => import('../../src/features/dashboard/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando Panel de control...</div>
});

export default function Dashboard() {
  // SellerDashboard maneja su propio estado de activeSection internamente
  return (
    <SellerDashboard>
      <FunctionalDashboard />
    </SellerDashboard>
  );
}
