import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import FunctionalDashboard from '../../src/features/dashboard/view/components/FunctionalDashboard';

const SellerDashboard = dynamic(() => import('../../src/store/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando Panel de control...</div>
});

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState('productos');
  
  return (
    <SellerDashboard
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <FunctionalDashboard />
    </SellerDashboard>
  );
}
