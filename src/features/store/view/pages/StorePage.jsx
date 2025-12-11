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
import { useParams, useNavigate } from '../../../../lib/navigation';
import { useRouter } from 'next/router';
import Header from '../../../../shared/components/Header';
import StoreStand from '../components/StoreStand';
import StoreProducts from '../components/StoreProducts';
import ProductModal from '../components/ProductModal';
import useStoreViewModel from '../../viewmodel/useStoreViewModel';
// CSS importado en _app.jsx

// Imágenes de fondo por categoría (heredadas de la categoría, personalizables por tienda)
const CATEGORY_BACKGROUNDS = {
  technology: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&h=600&fit=crop&q=80',
  food: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1600&h=600&fit=crop&q=80',
  fashion: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=600&fit=crop&q=80',
  home: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=1600&h=600&fit=crop&q=80',
  health: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1600&h=600&fit=crop&q=80',
  services: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=1600&h=600&fit=crop&q=80',
  automotive: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&h=600&fit=crop&q=80',
  toys: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=1600&h=600&fit=crop&q=80',
  professional: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=1600&h=600&fit=crop&q=80',
};

const StorePage = () => {
  const { storeId } = useParams();
  const router = useRouter();
  const navigate = useNavigate();
  
  // Estado para el modal de producto
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  const categoryType = router.query.category || 'technology';
  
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

  // Obtener imagen de fondo (personalizable por tienda, por defecto usa la de la categoría)
  const backgroundImage = store.backgroundImage || CATEGORY_BACKGROUNDS[categoryType] || CATEGORY_BACKGROUNDS.technology;

  return (
    <div className="store-page">
      {/* Header global */}
      <Header />
      
      {/* Hero section con imagen de fondo y stand de la tienda */}
      <div 
        className="store-hero"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        {/* Botón de regreso */}
        <button onClick={handleBack} className="store-back-btn" aria-label="Volver">
          <span className="back-arrow">←</span>
          <span className="back-text">Volver</span>
        </button>

        {/* Contenedor translúcido para el stand */}
        <div className="store-stand-container">
          <StoreStand store={store} />
        </div>
      </div>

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
