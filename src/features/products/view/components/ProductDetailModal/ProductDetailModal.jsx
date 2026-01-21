/**
 * Product Detail Modal Component
 * 
 * Modal principal que muestra los detalles completos del producto.
 * Integra todos los subcomponentes: galería, información y acciones.
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Object|number} props.product - Objeto producto completo O solo el ID del producto
 * @param {Object} props.store - Información de la tienda (opcional)
 * @param {boolean} props.isOpen - Controla la visibilidad del modal
 * @param {Function} props.onClose - Callback para cerrar el modal
 */

import React, { useEffect, useState, useRef } from 'react';
import ProductGallery from '../ProductGallery/ProductGallery';
import ProductInfo from '../ProductInfo/ProductInfo';
import { getProductDetails, getRelatedProducts, modalProducts } from '../../../../../shared/data/ModalProductos';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import Header from '../../../../../shared/components/Header';
// CSS importado en _app.jsx

export function ProductDetailModal({ product: productProp, store, isOpen, onClose }) {
  
  const { isDark } = useTheme();
  const [showHeader, setShowHeader] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const contentRef = useRef(null);
  const lastScrollY = useRef(0);
  const scrollPositionRef = useRef(0);
  
  // Estado para producto completo cuando se recibe solo ID
  const [productData, setProductData] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const [productError, setProductError] = useState(null);

  // Efecto para cargar datos completos del producto si solo se recibe ID
  useEffect(() => {
    // Si product es un objeto completo con todos los datos necesarios, usarlo directamente
    if (productProp && typeof productProp === 'object' && (productProp.nombre_producto || productProp.name)) {
      console.log('✅ Usando producto completo recibido como prop:', productProp);
      setProductData(productProp);
      setIsLoadingProduct(false);
      setProductError(null);
      return;
    }
    
    // Si product es solo un ID (número o string), hacer fetch
    const productId = typeof productProp === 'object' ? productProp?.id : productProp;
    
    if (!productId || !isOpen) {
      setProductData(null);
      return;
    }
    
    const fetchProductDetails = async () => {
      console.log('🔍 Intentando cargar producto con ID:', productId);
      setIsLoadingProduct(true);
      setProductError(null);
      
      try {
        // ✅ Usar servicio centralizado con cache
        const product = await getProductDetails(productId);
        
        if (!product) {
          console.warn('⚠️ No se encontró producto con ID:', productId, '- Usando datos del prop como fallback');
          // Si no se encuentra en API pero tenemos el objeto original, usarlo
          if (productProp && typeof productProp === 'object') {
            setProductData(productProp);
            setProductError(null);
          } else {
            setProductError('No se pudo cargar el producto');
          }
          return;
        }
        
        console.log('✅ Producto cargado desde API:', product);
        setProductData(product);
      } catch (error) {
        console.error('❌ Error al cargar detalles del producto:', error);
        // Si hay error pero tenemos el objeto original, usarlo como fallback
        if (productProp && typeof productProp === 'object') {
          console.log('🔄 Usando producto del prop como fallback después de error');
          setProductData(productProp);
          setProductError(null);
        } else {
          setProductError(error.message);
        }
      } finally {
        setIsLoadingProduct(false);
      }
    };
    
    fetchProductDetails();
  }, [productProp, isOpen]);
  
  // Adaptador: Normalizar el producto para que funcione con ambos formatos
  const product = productData || productProp;
  const normalizedProduct = product ? {
    ...product,
    // Normalizar imágenes: convertir image (string) a images (array)
    images: product.images || (product.image ? [product.image] : []),
    // Normalizar nombre
    nombre_producto: product.nombre_producto || product.name,
    // Normalizar precio
    precio_base: product.precio_base || product.price || 0,
    precio_original: product.precio_original || product.originalPrice,
    // Normalizar rating
    calificacion_promedio: product.calificacion_promedio || product.rating || 0,
    total_valoraciones: product.total_valoraciones || product.reviewCount || 0,
    // Normalizar categoría
    categoria: product.categoria || product.category,
    // Normalizar descripción
    descripcion: product.descripcion || product.description
  } : null;

  // Wrapper para onClose con logging
  const handleClose = () => {
    setProductData(null);
    setProductError(null);
    onClose();
  };
  
  // Obtener productos sugeridos de la misma categoría
  // Nota: Por ahora usamos modalProducts como fallback hasta tener Supabase completamente integrado
  const suggestedProducts = (() => {
    // TODO: Cuando Supabase esté integrado, llamar a getProductsByCategory aquí
    // const categoryProducts = await getProductsByCategory(product?.categoria);
    
    // Fallback a productos de modalProducts
    return modalProducts
      .filter(p => p.id !== normalizedProduct?.id)
      .slice(0, 4);
  })();

  // Formatear precio
  const formatPrice = (price) => {
    if (!price) return '$0';
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };
  
  // Efecto para detectar viewport móvil
  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 480;
      setIsMobile(mobile);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  // Efecto para manejar cierre con tecla ESC y prevenir scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    // Guardar la posición actual del scroll
    scrollPositionRef.current = window.scrollY || window.pageYOffset;

    // Agregar event listener
    document.addEventListener('keydown', handleEscape);
    
    // Prevenir scroll del body
    document.body.style.overflow = 'hidden';
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollPositionRef.current}px`;
    document.body.style.width = '100%';

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      // Restaurar la posición del scroll
      window.scrollTo(0, scrollPositionRef.current);
    };
  }, [isOpen, onClose]);

  // Efecto para manejar el scroll y ocultar/mostrar el header
  useEffect(() => {
    if (!isOpen) return;

    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const currentScrollY = contentRef.current.scrollTop;
      
      // Si está en la parte superior (menos de 50px), mostrar header
      if (currentScrollY < 50) {
        setShowHeader(true);
      } 
      // Si hace scroll hacia abajo, ocultar header
      else if (currentScrollY > lastScrollY.current && currentScrollY > 100) {
        setShowHeader(false);
      } 
      // Si hace scroll hacia arriba, mostrar header
      else if (currentScrollY < lastScrollY.current) {
        setShowHeader(true);
      }
      
      lastScrollY.current = currentScrollY;
    };

    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('scroll', handleScroll);
    }

    return () => {
      if (contentElement) {
        contentElement.removeEventListener('scroll', handleScroll);
      }
    };
  }, [isOpen]);







  // Handler para el clic en el contenedor - detiene la propagación para evitar cerrar el modal
  const handleContainerClick = (e) => {
    e.stopPropagation();
  };

  // Handler para detectar eventos de mouse en toda el área
  const handleMouseEvent = (e, eventType, elementName) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const contentWidth = rect.width;
    const distanceFromRight = contentWidth - mouseX;
    
    console.log(`========== ${eventType} EN ${elementName} ==========`);
    console.log('Mouse X:', mouseX);
    console.log('Content Width:', contentWidth);
    console.log('Distance from right:', distanceFromRight);
    console.log('Target class:', e.target.className || e.target.tagName);
    console.log('Target computed style width:', window.getComputedStyle(e.target).width);
    console.log('CurrentTarget class:', e.currentTarget.className);
    console.log('Z-index del target:', window.getComputedStyle(e.target).zIndex);
    console.log('Position del target:', window.getComputedStyle(e.target).position);
    console.log('Pointer-events del target:', window.getComputedStyle(e.target).pointerEvents);
    console.log('===================================\n');
  };

  // No renderizar si el modal está cerrado
  if (!isOpen) return null;
  
  // Mostrar estado de carga
  if (isLoadingProduct) {
    return (
      <div className="product-modal-overlay" onClick={handleClose}>
        <div className="product-modal-container" onClick={handleContainerClick}>
          <div className="product-modal-loading">
            <div className="spinner"></div>
            <p>Cargando producto...</p>
          </div>
        </div>
      </div>
    );
  }
  
  // Mostrar error si hubo problema al cargar
  if (productError || !product) {
    return (
      <div className="product-modal-overlay" onClick={handleClose}>
        <div className="product-modal-container" onClick={handleContainerClick}>
          <div className="product-modal-error">
            <p>⚠️ No se pudo cargar el producto</p>
            <button onClick={handleClose}>Cerrar</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="product-modal-overlay" 
      onClick={handleClose}
      style={{ margin: 0, padding: 0 }}
    >
      <div 
        className="product-modal-container" 
        onClick={handleContainerClick}
        onMouseDown={(e) => handleMouseEvent(e, 'MOUSEDOWN', 'CONTAINER')}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const mouseX = e.clientX - rect.left;
          const distanceFromRight = rect.width - mouseX;
          if (distanceFromRight < 20) {
            console.log('🔴 Mouse cerca del scrollbar - Distance:', distanceFromRight);
          }
        }}
        style={{ margin: 0, padding: 0 }}
      >
        {/* Botón de cerrar */}
        <button 
          className="product-modal-close" 
          onClick={handleClose}
          aria-label="Cerrar modal"
          style={{
            transform: showHeader ? 'translateY(0)' : 'translateY(-100%)',
            transition: 'transform 0.3s ease-in-out',
            opacity: showHeader ? 1 : 0,
            pointerEvents: showHeader ? 'auto' : 'none'
          }}
        >
          ×
        </button>

        {/* Contenido del modal */}
        <div 
          ref={contentRef}
          className="product-modal-content"
          onMouseDown={(e) => handleMouseEvent(e, 'MOUSEDOWN', 'CONTENT')}
          onClick={(e) => handleMouseEvent(e, 'CLICK', 'CONTENT')}
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: 'calc(100% - 20px)',
            maxWidth: 'calc(100% - 20px)',
            margin: 0,
            padding: 0
          }}
        >
          {/* Header del Home - con transición suave */}
          <div 
            onMouseDown={(e) => handleMouseEvent(e, 'MOUSEDOWN', 'HEADER-WRAPPER')}
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 1,
              transform: showHeader ? 'translateY(0)' : 'translateY(-100%)',
              transition: 'transform 0.3s ease-in-out',
              backgroundColor: 'var(--card-bg)',
              boxShadow: showHeader ? '0 2px 8px rgba(0,0,0,0.1)' : 'none',
              margin: 0,
              padding: 0,
              width: '100%'
            }}
          >
            <Header onNavigate={handleClose} />
          </div>

          {/* Contenedor principal: Galería (65%) + Información básica (35%) */}
          <div 
            style={{
              display: 'flex',
              flexDirection: 'row',
              width: '100%',
              minHeight: 'auto',
              gap: 0
            }}
          >
            {/* Galería de imágenes - 65% */}
            <div 
              className="product-modal-gallery-section"
              style={{ 
                width: '65%',
                flex: '0 0 65%',
                backgroundColor: isDark ? 'var(--color-bg-secondary)' : '#ffffff',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'flex-start',
                padding: '0',
                minHeight: '600px'
              }}
            >
              <ProductGallery 
                images={normalizedProduct?.images || []}
                productName={normalizedProduct?.nombre_producto || 'Producto'}
                category={normalizedProduct?.categoria || ''}
              />
            </div>

            {/* Información básica (precio, WhatsApp, etc.) - 35% */}
            <div 
              className="product-modal-details-section"
              style={{ 
                width: '35%',
                flex: '0 0 35%',
                padding: '0',
                boxSizing: 'border-box',
                backgroundColor: 'var(--color-bg-secondary)',
                overflow: 'visible',
                minHeight: 'auto',
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <ProductInfo product={normalizedProduct} showOnlyBasicInfo={true} />
            </div>
          </div>

          {/* Sección de información detallada y reseñas - 100% ancho */}
          <div 
            style={{
              width: '100%',
              padding: '40px 60px',
              backgroundColor: 'var(--card-bg)',
              borderTop: 'none',
              marginTop: '0'
            }}
          >
            {/* ProductInfo con las tabs de información y reseñas */}
            <div style={{
              maxWidth: '1400px',
              margin: '0 auto'
            }}>
              <ProductInfo product={normalizedProduct} showOnlyTabs={true} />
            </div>
          </div>

          {/* Productos Sugeridos */}
          <div className="product-modal-suggestions-section">
            <h3>
              {isMobile ? 'Sugerencias' : 'Productos que también te pueden interesar'}
            </h3>

            <div className="product-suggestions-grid">
              {suggestedProducts.map((suggestedProduct) => (
                <div
                  key={suggestedProduct.id}
                  style={{
                    backgroundColor: 'var(--card-bg)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: 'var(--card-shadow)',
                    display: 'flex',
                    flexDirection: 'column'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = 'var(--card-hover-shadow)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'var(--card-shadow)';
                  }}
                  onClick={() => {
                    // Aquí se podría abrir el modal del producto sugerido
                  }}
                >
                  {/* Imagen del producto */}
                  <div 
                    className="suggested-product-image"
                    style={{
                      width: '100%',
                      height: '200px',
                      backgroundColor: 'var(--color-bg-tertiary)',
                      overflow: 'hidden'
                    }}>
                    <img
                      src={suggestedProduct.images?.[0] || suggestedProduct.image || '/placeholder.png'}
                      alt={suggestedProduct.nombre_producto || 'Producto'}
                      onError={(e) => {
                        e.target.src = '/placeholder.png';
                      }}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  </div>

                  {/* Información del producto */}
                  <div 
                    className="suggested-product-info"
                    style={{ 
                      padding: '16px', 
                      display: 'flex', 
                      flexDirection: 'column', 
                      flex: 1,
                      minHeight: 0
                    }}>
                    {/* Nombre del producto */}
                    <h4 
                      className="suggested-product-title"
                      style={{
                        fontSize: '18px',
                        fontWeight: 600,
                        color: 'var(--color-text-primary)',
                        marginBottom: '12px',
                        margin: 0,
                        marginBottom: '12px',
                        lineHeight: '1.4',
                        height: '50px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical'
                      }}>
                      {suggestedProduct.nombre_producto}
                    </h4>

                    {/* Precio */}
                    <div 
                      className="suggested-product-price-container"
                      style={{ 
                        marginBottom: '16px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                      {suggestedProduct.precio_original && suggestedProduct.precio_original > suggestedProduct.precio_base && (
                        <div 
                          className="suggested-product-original-price"
                          style={{
                            fontSize: '15px',
                            color: '#9ca3af',
                            textDecoration: 'line-through',
                            marginBottom: '4px'
                          }}>
                          {formatPrice(suggestedProduct.precio_original)}
                        </div>
                      )}
                      
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        flexWrap: 'wrap',
                        justifyContent: 'center'
                      }}>
                        <span 
                          className="suggested-product-price"
                          style={{
                            fontSize: suggestedProduct.precio_original && suggestedProduct.precio_original > suggestedProduct.precio_base ? '26px' : '26px',
                            fontWeight: 700,
                            color: isDark ? '#25D366' : '#10b981'
                          }}>
                          {formatPrice(suggestedProduct.precio_base)}
                        </span>
                        
                        {suggestedProduct.descuento > 0 && (
                          <span 
                            className="suggested-product-discount"
                            style={{
                              fontSize: '13px',
                              fontWeight: 700,
                              color: '#ffffff',
                              backgroundColor: '#ef4444',
                              padding: '4px 10px',
                              borderRadius: '4px'
                            }}>
                            -{suggestedProduct.descuento}%
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Calificación - Centrada */}
                    <div 
                      className="suggested-product-footer"
                      style={{
                        marginTop: 'auto',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingTop: '12px',
                        borderTop: '1px solid var(--color-border-primary)'
                      }}>
                      {suggestedProduct.calificacion_promedio > 0 ? (
                        <div 
                          className="suggested-product-rating"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px'
                          }}>
                          <div style={{ display: 'flex', gap: '3px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span 
                                key={star}
                                style={{ 
                                  color: star <= Math.round(suggestedProduct.calificacion_promedio) ? '#f59e0b' : '#d1d5db',
                                  fontSize: '18px'
                                }}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span style={{ fontSize: '15px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                            {suggestedProduct.calificacion_promedio.toFixed(1)}
                          </span>
                          <span style={{ fontSize: '13px', color: 'var(--color-text-muted)' }}>
                            ({suggestedProduct.total_valoraciones})
                          </span>
                        </div>
                      ) : (
                        <div style={{ fontSize: '14px', color: 'var(--color-text-muted)' }}>Sin reseñas</div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductDetailModal;
