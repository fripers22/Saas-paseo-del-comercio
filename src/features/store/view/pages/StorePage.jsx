/**
 * Store Page Component - Nueva Versión según Wireframe
 * 
 * Página individual de tienda con layout moderno:
 * - Fachada de tienda con nombre en banner
 * - Elementos circulares decorativos
 * - Vitrinas con productos en la fachada
 * - Secciones: Descripción, Ubicación, Productos destacados, Horarios
 * - Footer con indicadores tipo carrusel
 * 
 * @component
 */

import React, { useState } from 'react';
import { useParams, useNavigate } from '../../../../lib/navigation';
import { useRouter } from 'next/router';
import Header from '../../../../shared/components/Header';
import ProductModal from '../components/ProductModal';
import useStoreViewModel from '../../viewmodel/useStoreViewModel';
// CSS importado en _app.jsx

// Imagen de fachada predeterminada para todas las tiendas
const DEFAULT_FACADE_IMAGE = '/assets/facades/fachada_tienda.png';

// Mapeo de categorías a imágenes de fondo
const CATEGORY_BACKGROUNDS = {
  'technology': '/assets/categories/tecnologia.png',
  'automotive': '/assets/categories/automotriz.png',
  'fashion': '/assets/categories/moda.png',
  'food': '/assets/categories/comidas.png',
  'toys': '/assets/categories/juguetes.png',
  // Placeholder para categorías faltantes
  'beauty': '/assets/categories/comidas.png',
  'sports': '/assets/categories/comidas.png',
  'home': '/assets/categories/comidas.png',
  'health': '/assets/categories/comidas.png',
  'services': '/assets/categories/comidas.png',
};

const StorePage = () => {
  const { storeId } = useParams();
  const router = useRouter();
  const navigate = useNavigate();
  
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showcaseStartIndex, setShowcaseStartIndex] = useState(0);
  
  const categoryType = router.query.category || 'technology';
  
  const { 
    store, 
    products, 
    featuredProducts, 
    isLoading, 
    error 
  } = useStoreViewModel(parseInt(storeId), categoryType);

  // Constantes
  const showcaseItemsPerPage = 4; // 4x1 (una fila)
  
  // Auto-sliding effect - slider automático de productos
  React.useEffect(() => {
    if (!products?.length) return;
    
    const interval = setInterval(() => {
      setShowcaseStartIndex(prev => {
        const nextIndex = prev + showcaseItemsPerPage;
        if (nextIndex >= products.length) {
          return 0; // Reinicia desde el principio
        }
        return nextIndex;
      });
    }, 5000); // Cambiar cada 5 segundos
    
    return () => clearInterval(interval);
  }, [showcaseItemsPerPage, products?.length]);

  const handleBack = () => {
    navigate(`/category/${categoryType}`);
  };

  const handleProductClick = (product) => {
    setSelectedProduct(product);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setTimeout(() => setSelectedProduct(null), 200);
  };

  const handleNextShowcase = () => {
    if (showcaseStartIndex + showcaseItemsPerPage < products.length) {
      setShowcaseStartIndex(showcaseStartIndex + showcaseItemsPerPage);
    }
  };

  const handlePrevShowcase = () => {
    if (showcaseStartIndex > 0) {
      setShowcaseStartIndex(Math.max(0, showcaseStartIndex - showcaseItemsPerPage));
    }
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

  const facadeImage = store.facadeImage || DEFAULT_FACADE_IMAGE;
  const displayProducts = featuredProducts.slice(0, 4);
  
  // Productos para el showcase con navegación
  const allShowcaseProducts = products;
  const showcaseProducts = allShowcaseProducts.slice(showcaseStartIndex, showcaseStartIndex + showcaseItemsPerPage);
  const hasMoreShowcase = showcaseStartIndex + showcaseItemsPerPage < allShowcaseProducts.length;
  const hasPrevShowcase = showcaseStartIndex > 0;

  // Formatear precio con separadores de miles
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="store-page-clean">
      <Header />
      
      {/* Botón de regreso */}
      <button onClick={handleBack} className="store-back-btn" aria-label="Volver">
        <span>← Volver</span>
      </button>

      {/* HEADER: Imagen de fachada centrada */}
      <section className="store-header">
        <div className="store-header-container">
          
          {/* Banner del nombre - debajo del logo */}
          <div className="store-name-banner">
            <h1>{store.name}</h1>
          </div>
          
          {/* Cuadrícula de productos dentro de la fachada */}
          <div className="store-facade"
            style={{
              backgroundImage: `url(${facadeImage})`,
            }}
          >
            <div className="showcase-container">
              
              {/* Flecha izquierda */}
              <button 
                className="showcase-arrow showcase-arrow--left"
                onClick={handlePrevShowcase}
                aria-label="Anterior"
                title="Anterior"
                disabled={!hasPrevShowcase}
                style={{ opacity: hasPrevShowcase ? 1 : 0.5 }}
              >
                ←
              </button>
              
              {/* Grilla de productos 4x1 */}
              <div className="showcase-grid">
                {showcaseProducts.map((product, index) => (
                  <div 
                    key={product.id || index} 
                    className="showcase-product"
                    onClick={() => handleProductClick(product)}
                  >
                    <div 
                      className="showcase-product-image"
                      style={{
                        backgroundImage: product.image ? `url(${product.image})` : 'none'
                      }}
                    >
                      {!product.image && <span className="showcase-placeholder">+</span>}
                    </div>
                    <div className="showcase-product-info">
                      <p className="showcase-product-name">{product.name}</p>
                      <p className="showcase-product-price">{formatPrice(product.price)}</p>
                      
                      <div className="showcase-product-rating">
                        <div className="stars-container">
                          {[...Array(5)].map((_, i) => (
                            <span key={i} className={`star ${i < Math.round(product.rating || 5) ? 'filled' : ''}`}>★</span>
                          ))}
                        </div>
                        <span className="review-count">({product.reviewCount || 245})</span>
                      </div>
                    </div>
                  </div>
                ))}
                {/* Rellenar con placeholders vacíos */}
                {Array.from({ length: Math.max(0, showcaseItemsPerPage - showcaseProducts.length) }).map((_, idx) => (
                  <div key={`empty-${idx}`} className="showcase-product showcase-product--empty">
                  </div>
                ))}
              </div>
              
              {/* Flecha derecha */}
              <button 
                className="showcase-arrow showcase-arrow--right"
                onClick={handleNextShowcase}
                aria-label="Siguiente"
                title="Siguiente"
                disabled={!hasMoreShowcase}
                style={{ opacity: hasMoreShowcase ? 1 : 0.5 }}
              >
                →
              </button>
              
            </div>
          </div>
          
          {/* Círculo con logo - se sobrepone al banner */}
          <div 
            className="store-logo"
            style={{
              backgroundImage: store.logo ? `url(${store.logo})` : 'none'
            }}
          >
            {!store.logo && <span>🏪</span>}
          </div>
          
        </div>
      </section>

      {/* Sección de horarios de atención */}
      <section className="store-hours-section">
        <div className="store-header-container">
          <div className="store-hours-content">
            <h2 className="store-hours-title">Horarios de Atención</h2>
            
            <div className="hours-grid">
              {['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'].map((day, idx) => {
                const dayData = store.businessDays?.[idx] || { isOpen: true, openTime: '08:00', closeTime: '22:00' };
                
                // Convertir hora militar a AM/PM
                const formatTime = (time) => {
                  if (!time) return '';
                  const [hours, minutes] = time.split(':');
                  const hour = parseInt(hours);
                  const ampm = hour >= 12 ? 'PM' : 'AM';
                  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
                  return `${displayHour}:${minutes} ${ampm}`;
                };
                
                return (
                  <div key={day} className={`hour-card ${dayData.isOpen ? 'open' : 'closed'}`}>
                    <span className="day-name">{day}</span>
                    <span className="day-hours">
                      {dayData.isOpen 
                        ? `${formatTime(dayData.openTime)} - ${formatTime(dayData.closeTime)}` 
                        : 'Cerrado'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Sección de descripción */}
      <section className="store-description-section">
        <div className="store-header-container">
          <div className="store-description-content">
            <h2 className="store-description-title">Acerca de {store.name}</h2>
            <p className="store-description-text">
              {store.description || 'Esta tienda aún no tiene una descripción disponible.'}
            </p>
          </div>
        </div>
      </section>

      {/* Sección de ubicación */}
      <section className="store-location-section">
        <div className="store-header-container">
          <div className="store-location-content">
            <h2 className="store-location-title">Ubicación</h2>
            <div className="store-location-address">
              <span className="location-icon">📍</span>
              <p className="address-text">
                {store.location?.address || 'Calle 123, Centro Comercial, Piso 2, Local 45'}
              </p>
            </div>
            <div className="store-map-container">
              {/* Mapa con enlace directo a OpenStreetMap */}
              <div className="map-placeholder">
                <div className="map-icon">🗺️</div>
                <p className="map-text">Ver en mapa</p>
                <a 
                  href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(store.location?.address || store.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="map-link-button"
                >
                  Abrir en OpenStreetMap
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección de productos destacados */}
      <section className="store-featured-section">
        <div className="store-header-container">
          <h2 className="featured-section-title">Productos Destacados</h2>
          
          <div className="featured-slider-container">
            {/* Flecha izquierda */}
            {displayProducts.length > 0 && (
              <button 
                className="featured-arrow featured-arrow--left"
                onClick={handlePrevShowcase}
                aria-label="Anterior"
              >
                ←
              </button>
            )}
            
            {/* Grilla de productos 4x1 */}
            <div className="featured-products-grid">
              {displayProducts.map((product, index) => (
                <div 
                  key={product.id || index} 
                  className="featured-product"
                  onClick={() => handleProductClick(product)}
                >
                  <div 
                    className="featured-product-image"
                    style={{
                      backgroundImage: product.image ? `url(${product.image})` : 'none'
                    }}
                  >
                    {!product.image && <span className="showcase-placeholder">+</span>}
                  </div>
                  <div className="featured-product-info">
                    <p className="featured-product-name">{product.name}</p>
                    <p className="featured-product-price">{formatPrice(product.price)}</p>
                    
                    <div className="featured-product-rating">
                      <div className="stars-container">
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className={`star ${i < Math.round(product.rating || 5) ? 'filled' : ''}`}>★</span>
                        ))}
                      </div>
                      <span className="review-count">({product.reviewCount || 245})</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Flecha derecha */}
            {displayProducts.length > 0 && (
              <button 
                className="featured-arrow featured-arrow--right"
                onClick={handleNextShowcase}
                aria-label="Siguiente"
              >
                →
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Botones flotantes de redes sociales */}
      <div className="store-social-buttons">
        <a 
          href={`https://wa.me/${store.phone || '573001234567'}`}
          target="_blank"
          rel="noopener noreferrer"
          className="social-btn social-btn--whatsapp"
          aria-label="WhatsApp"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
          </svg>
        </a>
        
        <a 
          href={store.socialMedia?.instagram || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="social-btn social-btn--instagram"
          aria-label="Instagram"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
          </svg>
        </a>
        
        <a 
          href={store.socialMedia?.facebook || '#'}
          target="_blank"
          rel="noopener noreferrer"
          className="social-btn social-btn--facebook"
          aria-label="Facebook"
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
          </svg>
        </a>
      </div>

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
