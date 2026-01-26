import React, { useState } from 'react';
import ProductsSection from './ProductsSection';
import StatsSectionNew from './StatsSectionNew';
import SubscriptionSection from './SubscriptionSection';
import OrganizationSection from './OrganizationSection';
import StoreInfoSection from './StoreInfoSection';
import ProductModal from './ProductModal';
import { registerProductClick } from '../../../../store/data/dynamicStats';

export default function FunctionalDashboard({ activeSection }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleProductClick = (product) => {
    registerProductClick(product.id);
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
        return <ProductsSection onProductClick={handleProductClick} />;
      case 'estadisticas':
        return <StatsSectionNew />;
      case 'suscripcion':
        return <SubscriptionSection />;
      case 'organizacion':
        return <OrganizationSection />;
      case 'informacion':
        return <StoreInfoSection />;
      default:
        return <ProductsSection onProductClick={handleProductClick} />;
    }
  };

  return (
    <div>
      {renderSection()}
      {isModalOpen && selectedProduct && (
        <ProductModal product={selectedProduct} onClose={closeModal} />
      )}
    </div>
  );
}
