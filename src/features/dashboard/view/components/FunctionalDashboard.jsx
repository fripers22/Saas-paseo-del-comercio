import React, { useState } from 'react';
import ProductsSection from './ProductsSection';
import StatsSection from './StatsSection';
import SubscriptionSection from './SubscriptionSection';
import OrganizationSection from './OrganizationSection';
import ProductModal from './ProductModal';
import { registerProductClick } from '../../../../store/data/dynamicStats';
import { dashboardProducts } from '../../../../store/data/dashboardData';

export default function FunctionalDashboard({ activeSection }) {
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleProductClick = (product) => {
    const result = registerProductClick(product.id);
    if (result.success) {
      console.log(`🎯 Click registrado en ${product.name}: ${result.productTotal} clicks totales`);
    }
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
        return <StatsSection />;
      case 'suscripcion':
        return <SubscriptionSection />;
      case 'organizacion':
        return <OrganizationSection />;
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
