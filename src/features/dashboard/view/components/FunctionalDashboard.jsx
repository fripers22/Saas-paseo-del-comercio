import React from 'react';
import ProductsSection from './ProductsSection';
import StatsSectionNew from './StatsSectionNew';
import SubscriptionSection from './SubscriptionSection';
import OrganizationSection from './OrganizationSection';
import StoreInfoSection from './StoreInfoSection';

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
