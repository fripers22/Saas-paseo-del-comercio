/**
 * Product Info Component (Modularizado)
 * 
 * Muestra la información detallada del producto basándose en los datos
 * del formulario CreateProductPage. Incluye todos los campos:
 * - nombre_producto, descripcion
 * - precio_base, precio_original, descuento
 * - cantidad (stock), estado
 * - calificacion_promedio, total_valoraciones
 * - categoria, detalles_adicionales
 * - simpleTags, customDetails
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.product - Objeto producto con toda la información
 * @param {boolean} props.showOnlyBasicInfo - Solo muestra precio, stock y WhatsApp
 * @param {boolean} props.showOnlyTabs - Solo muestra las tabs de información y reseñas
 */

import React, { useState, useEffect } from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import { useTracking } from '@/shared/hooks/useTracking';
import { useToast } from '@/shared/components/Toast/Toast';

// Hooks
import { useProductReviews as useReviews } from '../../../viewmodel/useProductReviews';

// Utilidades
import { renderStars, calculateRatingStats } from './utils/formatters';

// Componentes
import PriceDisplay from './components/PriceDisplay';
import StockIndicator from './components/StockIndicator';
import WhatsAppButton from './components/WhatsAppButton';
import ShareButton from './components/ShareButton';
import StoreCard from './components/StoreCard';
import ProductTabs from './components/ProductTabs';
import InfoTab from './components/InfoTab';
import ReviewStats from './components/ReviewStats';
import ReviewForm from './components/ReviewForm';
import ReviewList from './components/ReviewList';
import LoginModal from './components/LoginModal';
import ImageGalleryModal from './components/ImageGalleryModal';

// CSS importado en _app.jsx

export function ProductInfo({ product, showOnlyBasicInfo = false, showOnlyTabs = false }) {
  const { isDark } = useTheme();
  const { trackContact, trackShare, trackInstagram, trackFacebook } = useTracking();
  const toast = useToast();
  
  // Estado para el botón de compartir
  const [copied, setCopied] = useState(false);
  
  // Estado para tabs
  const [activeTab, setActiveTab] = useState('informacion');
  
  // Estado para controlar visibilidad de redes sociales (solo desktop)
  const [showSocial, setShowSocial] = useState(true);
  const [isDesktop, setIsDesktop] = useState(false);
  
  // Estado para modal de imágenes
  const [showImageModal, setShowImageModal] = useState(false);
  const [currentImageGallery, setCurrentImageGallery] = useState([]);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Hook de reseñas
  const reviewsHook = useReviews(product?.id);

  // Detectar si es desktop y configurar auto-ocultado de redes sociales
  useEffect(() => {
    const checkIfDesktop = () => {
      const desktop = window.innerWidth >= 1024;
      setIsDesktop(desktop);
      return desktop;
    };
    
    const desktop = checkIfDesktop();
    window.addEventListener('resize', checkIfDesktop);
    
    // Auto-ocultar redes sociales después de 5 segundos (solo desktop)
    let timer;
    if (desktop) {
      timer = setTimeout(() => {
        setShowSocial(false);
      }, 5000);
    }
    
    return () => {
      window.removeEventListener('resize', checkIfDesktop);
      if (timer) clearTimeout(timer);
    };
  }, []);

  // Validación de producto
  if (!product || !product.id) {
    return null;
  }

  // Soportar ambas nomenclaturas (camelCase y snake_case)
  const {
    nombre_producto,
    name,
    descripcion,
    description,
    precio_base,
    price,
    precio_original,
    originalPrice,
    descuento,
    discount,
    cantidad,
    stock,
    estado,
    calificacion_promedio,
    rating,
    total_valoraciones,
    reviewCount,
    simpleTags = [],
    customDetails = [],
    etiquetas = [],
    detalles_adicionales,
    tienda
  } = product;

  // Validación suavizada: advertir pero continuar renderizando
  if (!showOnlyBasicInfo) {
    if (
      (!nombre_producto && !name) ||
      (precio_base === undefined && price === undefined) ||
      (cantidad === undefined && stock === undefined)
    ) {
      console.warn('⚠️ ProductInfo: Datos incompletos - renderizando con valores por defecto', {
        hasNombre: !!(nombre_producto || name),
        hasPrecio: precio_base !== undefined || price !== undefined,
        hasCantidad: cantidad !== undefined || stock !== undefined
      });
    }
  }

  // Usar la nomenclatura disponible (prioridad a snake_case)
  const productName = nombre_producto || name || 'Producto sin nombre';
  const productDescription = descripcion || description || '';
  const productPrice = Number(precio_base || price || 0);
  const productOriginalPrice = precio_original || originalPrice || null;
  const productDiscount = descuento || discount || 0;
  const productStock = cantidad ?? stock ?? null;
  const productStatus = estado || 'PUBLICADO';
  const productRating = calificacion_promedio || rating || 0;
  const productReviewCount = total_valoraciones || reviewCount || 0;
  
  // Información de la tienda
  const storeName = tienda?.nombre || tienda?.nombre_tienda || 'Tienda';
  const storeLogo = tienda?.logo || null;
  const storeId = tienda?.id || null;
  const storeRedesSociales = tienda?.redesSociales || {};

  // Determinar disponibilidad
  const isAvailable = productStock > 0 && productStatus === 'PUBLICADO';
  const isLowStock = productStock > 0 && productStock <= 5;
  const isOutOfStock = productStock === 0 || productStatus === 'AGOTADO';

  // Calcular estadísticas de calificación
  const ratingStats = calculateRatingStats(reviewsHook.reviews);

  // Funciones para modal de imágenes
  const openImageModal = (images, startIndex = 0) => {
    setCurrentImageGallery(images);
    setCurrentImageIndex(startIndex);
    setShowImageModal(true);
  };

  const closeImageModal = () => {
    setShowImageModal(false);
    setCurrentImageGallery([]);
    setCurrentImageIndex(0);
  };

  // ========================================
  // VISTA: showOnlyBasicInfo
  // ========================================
  if (showOnlyBasicInfo) {
    return (
      <div className="product-info" style={{ 
        display: 'flex',
        flexDirection: 'column',
        height: 'auto',
        minHeight: 'auto',
        width: '100%'
      }}>
        <div style={{
          backgroundColor: isDark ? 'transparent' : '#ffffff',
          borderRadius: '0',
          border: 'none',
          boxShadow: 'none',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          width: '100%',
          color: isDark ? '#ffffff' : 'inherit',
          minHeight: 'fit-content'
        }}>
          {/* Título del Producto */}
          <div style={{ marginBottom: '8px', width: '100%' }}>
            <h2 className="product-info-title" style={{ 
              marginBottom: '0',
              color: isDark ? '#ffffff' : '#1f1f1f',
              lineHeight: '1.3',
              wordBreak: 'break-word',
              width: '100%'
            }}>
              {productName}
            </h2>
          </div>

          {/* Precios */}
          <PriceDisplay
            productPrice={productPrice}
            productOriginalPrice={productOriginalPrice}
            productDiscount={productDiscount}
            isDark={isDark}
          />

          {/* Indicador de stock */}
          <StockIndicator
            productStock={productStock}
            isOutOfStock={isOutOfStock}
            isLowStock={isLowStock}
            isDark={isDark}
          />

          {/* Rating */}
          {productRating > 0 && (
            <div className="product-info-rating" style={{ 
              marginTop: '0px', 
              marginBottom: '0px',
              display: 'flex', 
              justifyContent: 'center',
              padding: '0px',
              backgroundColor: 'transparent',
              borderRadius: '8px',
              border: 'none'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {renderStars(productRating, 18)}
                <span style={{ 
                  fontSize: '15px', 
                  fontWeight: 700, 
                  marginLeft: '4px',
                  color: isDark ? '#ffffff' : '#1f2937'
                }}>
                  {productRating.toFixed(1)}
                </span>
                {productReviewCount > 0 && (
                  <span style={{ 
                    fontSize: '13px', 
                    color: isDark ? '#9ca3af' : '#6b7280',
                    fontWeight: 500
                  }}>
                    ({productReviewCount} {productReviewCount === 1 ? 'valoración' : 'valoraciones'})
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Botón Comprar WhatsApp */}
          <WhatsAppButton
            productName={productName}
            productId={product.id}
            storeId={storeId}
            storeRedesSociales={storeRedesSociales}
            trackContact={trackContact}
            toast={toast}
          />

          {/* Botón Compartir */}
          <ShareButton
            productId={product.id}
            storeId={storeId}
            trackShare={trackShare}
            copied={copied}
            setCopied={setCopied}
            isDark={isDark}
          />

          {/* Tarjeta de Tienda con Redes Sociales */}
          <StoreCard
            storeName={storeName}
            storeLogo={storeLogo}
            storeId={storeId}
            storeRedesSociales={storeRedesSociales}
            productId={product.id}
            isDesktop={isDesktop}
            showSocial={showSocial}
            setShowSocial={setShowSocial}
            trackInstagram={trackInstagram}
            trackFacebook={trackFacebook}
            isDark={isDark}
          />
        </div>
      </div>
    );
  }

  // ========================================
  // VISTA: showOnlyTabs
  // ========================================
  if (showOnlyTabs) {
    return (
      <div className="product-info product-info-tabs-only">
        <div className="product-info-tabs-container" style={{
          backgroundColor: isDark ? 'var(--color-bg-secondary)' : '#ffffff',
          borderRadius: '12px',
          border: 'none',
          overflow: 'hidden'
        }}>
          {/* Sistema de Tabs */}
          <ProductTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            totalValoraciones={total_valoraciones}
            isDark={isDark}
          />

          {/* Contenido de Tabs */}
          <div className="product-info-tabs-content" style={{ padding: '15px' }}>
            {/* Tab: Información del Producto */}
            {activeTab === 'informacion' && (
              <InfoTab
                descripcion={descripcion}
                productDescription={productDescription}
                detalles_adicionales={detalles_adicionales}
                simpleTags={simpleTags}
                customDetails={customDetails}
                etiquetas={etiquetas}
                isDark={isDark}
              />
            )}

            {/* Tab: Reseñas */}
            {activeTab === 'resenas' && (
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '32px'
              }}>
                {/* Contenedor Superior: Estadísticas + Formulario */}
                <div className="product-reviews-grid" style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '32px'
                }}>
                  {/* Estadísticas de Calificación */}
                  <ReviewStats
                    calificacion_promedio={calificacion_promedio}
                    total_valoraciones={total_valoraciones}
                    ratingStats={ratingStats}
                    isDark={isDark}
                  />

                  {/* Formulario de Reseña */}
                  <ReviewForm
                    existingReviewId={reviewsHook.existingReviewId}
                    reviewForm={reviewsHook.reviewForm}
                    setReviewForm={reviewsHook.setReviewForm}
                    hoverRating={reviewsHook.hoverRating}
                    setHoverRating={reviewsHook.setHoverRating}
                    imagePreview={reviewsHook.imagePreview}
                    submittingReview={reviewsHook.submittingReview}
                    handleSubmitReview={reviewsHook.handleSubmitReview}
                    handleImageChange={reviewsHook.handleImageChange}
                    handleRemoveImage={reviewsHook.handleRemoveImage}
                    isDark={isDark}
                  />
                </div>

                {/* Lista de Reseñas */}
                <ReviewList
                  reviews={reviewsHook.reviews}
                  currentReviews={reviewsHook.currentReviews}
                  loadingReviews={reviewsHook.loadingReviews}
                  currentPage={reviewsHook.currentPage}
                  setCurrentPage={reviewsHook.setCurrentPage}
                  totalPages={reviewsHook.totalPages}
                  onImageClick={openImageModal}
                  isDark={isDark}
                />
              </div>
            )}
          </div>
        </div>
        
        {/* Modal de Login */}
        <LoginModal
          showLoginModal={reviewsHook.showLoginModal}
          setShowLoginModal={reviewsHook.setShowLoginModal}
          isDark={isDark}
        />
        
        {/* Modal de Galería de Imágenes */}
        <ImageGalleryModal
          showImageModal={showImageModal}
          currentImageGallery={currentImageGallery}
          currentImageIndex={currentImageIndex}
          setCurrentImageIndex={setCurrentImageIndex}
          closeImageModal={closeImageModal}
        />
      </div>
    );
  }

  // Render por defecto - nunca debería ejecutarse si se usan los props correctamente
  return null;
}

export default ProductInfo;
