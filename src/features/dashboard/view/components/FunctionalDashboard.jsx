import React from 'react';
import dynamic from 'next/dynamic';

// Importaciones dinámicas para evitar errores de SSR
const ProductsSection = dynamic(() => import('./ProductsSection'), { ssr: false });
const StatsSectionNew = dynamic(() => import('./StatsSectionNew'), { ssr: false });
const SubscriptionSection = dynamic(() => import('./SubscriptionSection'), { ssr: false });
const OrganizationSection = dynamic(() => import('./OrganizationSection'), { ssr: false });
const StoreInfoSection = dynamic(() => import('./StoreInfoSection'), { ssr: false });

export default function FunctionalDashboard({ activeSection }) {
  const renderSection = () => {
    switch (activeSection) {
      case 'productos':
        return <ProductsSection />;
      case 'estadisticas':
        return <StatsSectionNew />;
      case 'suscripcion':
        return <SubscriptionSection />;
      case 'organizacion':
        return <OrganizationSection />;
      case 'informacion':
        return <StoreInfoSection />;
      default:
        return <ProductsSection />;
    }
  };

  return (
    <div>
      {renderSection()}
    </div>
  );
}
