/**
 * Store Page Component
 * 
 * Individual store page displaying customized stand facade and product catalog.
 * Integrates product modal for detailed product view with social contact options.
 * Retrieves store ID from URL params and category type from query string.
 * Uses store viewmodel for data management and business logic.
 * 
 * @component
 */

import React, { useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import StoreStand from '../components/StoreStand';
import StoreProducts from '../components/StoreProducts';
import ProductModal from '../components/ProductModal';
import useStoreViewModel from '../../viewmodel/useStoreViewModel';
import './StorePage.css';

const StorePage = () => {
  const { storeId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  // Estado para el modal de producto
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const categoryType = searchParams.get('category') || 'technology';
  
  const { 
    store, 
    products, 
    featuredProducts, 
    isLoading, 
    error 
  } = useStoreViewModel(parseInt(storeId), categoryType);

  // Volver a la página de categorías
  const handleBack = () => {
    navigate(`/category/${categoryType}`);
  };

  // Abrir modal con producto seleccionado
  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  // Cerrar modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Pequeño delay para la animación antes de limpiar el producto
    setTimeout(() => setSelectedProduct(null), 200);
  };

  if (isLoading) {
    return (
      <div className="store-page store-page--loading">
        <div className="loading-spinner"></div>
        <p>Cargando tienda...</p>
      </div>
    );
  }

  if (error || !store) {
    return (
      <div className="store-page store-page--error">
        <div className="error-icon">🏪</div>
        <h2>Tienda no encontrada</h2>
        <p>Lo sentimos, no pudimos encontrar esta tienda.</p>
        <button onClick={handleBack} className="back-button">
          Volver
        </button>
      </div>
    );
  }

  return (
    <div className="store-page">
      {/* Botón de regreso */}
      <button onClick={handleBack} className="store-back-btn" aria-label="Volver">
        <span className="back-arrow">←</span>
        <span className="back-text">Volver</span>
      </button>

      {/* Stand/Puesto de la tienda */}
      <StoreStand store={store} />

      {/* Separador decorativo */}
      <div className="store-divider">
        <div className="divider-line"></div>
        <span className="divider-icon">🛍️</span>
        <div className="divider-line"></div>
      </div>

      {/* Grid de productos */}
      <StoreProducts 
        products={products} 
        onProductClick={handleProductClick}
      />

      {/* Footer de la tienda */}
      <footer className="store-footer">
        <p>© 2024 {store.name} - Todos los derechos reservados</p>
        <p className="footer-note">Tienda verificada en Paseo del Comercio</p>
      </footer>

      {/* Modal de producto */}
      <ProductModal 
        product={selectedProduct}
        store={store}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  );
};

export default StorePage;
