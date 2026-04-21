import React from 'react';
import ProductsSection from './ProductsSection';
import StatsSectionNew from './StatsSectionNew';
import SubscriptionSection from './SubscriptionSection';
import OrganizationSection from './OrganizationSection';
import StoreInfoSection from './StoreInfoSection';
import ProductModal from './ProductModal';

export default function FunctionalDashboard({ activeSection }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleProductClick = (product) => {
    // Product tracking removido (era solo memoria local sin persistencia)
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setIsModalOpen(false);
  };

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
