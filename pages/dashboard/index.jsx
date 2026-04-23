import dynamic from 'next/dynamic';
import React, { useState, useEffect } from 'react';

const FunctionalDashboard = dynamic(() => import('../../src/features/dashboard/view/components/FunctionalDashboard'), {
  ssr: false
});

const SellerDashboard = dynamic(() => import('../../src/features/dashboard/view/pages/SellerDashboard'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando Panel de control...</div>
});

export default function Dashboard() {
  // Recuperar la sección activa desde sessionStorage o usar 'productos' por defecto
  const [activeSection, setActiveSection] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('dashboardActiveSection') || 'productos';
    }
    return 'productos';
  });
  
  // Guardar la sección activa en sessionStorage cuando cambie
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('dashboardActiveSection', activeSection);
    }
  }, [activeSection]);
  
  return (
    <SellerDashboard
      activeSection={activeSection}
      onSectionChange={setActiveSection}
    >
      <FunctionalDashboard />
    </SellerDashboard>
  );
}
