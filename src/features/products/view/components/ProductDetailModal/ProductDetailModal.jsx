/**
 * Product Detail Modal Component
 * 
 * Modal principal que muestra los detalles completos del producto.
 * Integra todos los subcomponentes: galería, información y acciones.
 * 
 * @param {Object} props - Propiedades del componente
 * @param {Object} props.product - Objeto producto con toda su información
 * @param {Object} props.store - Información de la tienda (opcional)
 * @param {boolean} props.isOpen - Controla la visibilidad del modal
 * @param {Function} props.onClose - Callback para cerrar el modal
 */

import React, { useEffect, useState, useRef } from 'react';
import ProductGallery from '../ProductGallery/ProductGallery';
import ProductInfo from '../ProductInfo/ProductInfo';
import { modalProducts } from '../../../../../shared/data/ModalProductos';
import { techProducts } from '../../../../category/data/techProducts';
import { fashionProducts } from '../../../../category/data/fashionProducts';
import { foodProducts } from '../../../../category/data/foodProducts';
import { homeProducts } from '../../../../category/data/homeProducts';
import { beautyProducts } from '../../../../category/data/beautyProducts';
import { healthProducts } from '../../../../category/data/healthProducts';
import { sportsProducts } from '../../../../category/data/sportsProducts';
import { toysProducts } from '../../../../category/data/toysProducts';
import { servicesProducts } from '../../../../category/data/servicesProducts';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import Header from '../../../../../shared/components/Header';
// CSS importado en _app.jsx

export function ProductDetailModal({ product, store, isOpen, onClose }) {
  
  const { isDark } = useTheme();
  const [showHeader, setShowHeader] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const contentRef = useRef(null);
  const lastScrollY = useRef(0);
  const scrollPositionRef = useRef(0);
  const scrollbarTimeoutRef = useRef(null);
  const suggestionsGridRef = useRef(null);
  const suggestionsTitleRef = useRef(null);
  const suggestionsSectionRef = useRef(null);

  // Wrapper para onClose con logging
  const handleClose = () => {
    onClose();
  };
  
  // Mapa de categorías a sus productos
  const categoryProductsMap = {
    'Tecnología': techProducts,
    'Ropa': fashionProducts,
    'Alimentos': foodProducts,
    'Hogar': homeProducts,
    'Belleza': beautyProducts,
    'Salud': healthProducts,
    'Deportes': sportsProducts,
    'Juguetes': toysProducts,
    'Servicios': servicesProducts
  };
  
  // Obtener productos sugeridos de la misma categoría
  const suggestedProducts = (() => {
    const productCategory = product?.categoria || product?.category;
    if (productCategory && categoryProductsMap[productCategory]) {
      return categoryProductsMap[productCategory]
        .filter(p => p.id !== product?.id)
        .slice(0, 4)
        .map(p => ({
          ...p,
          nombre_producto: p.name || p.nombre_producto,
          precio_base: p.price || p.precio_base,
          precio_original: p.originalPrice || p.precio_original,
          descuento: p.discount || p.descuento || 0,
          calificacion_promedio: p.rating || p.calificacion_promedio || 0,
          total_valoraciones: p.reviewCount || p.total_valoraciones || 0,
          categoria: p.category || productCategory
        }));
    }
    // Fallback a productos de modalProducts si no hay categoría
    return modalProducts
      .filter(p => p.id !== product?.id)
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
      console.log('📱 [MOBILE CHECK] Width:', window.innerWidth, 'Es móvil:', mobile);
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

    const handleMouseMove = (e) => {
      if (!contentRef.current) return;
      
      const rect = contentRef.current.getBoundingClientRect();
      const scrollbarWidth = 15;
      const isNearScrollbar = e.clientX >= rect.right - scrollbarWidth;
      
      if (isNearScrollbar) {
        // Limpiar cualquier timeout pendiente
        if (scrollbarTimeoutRef.current) {
          clearTimeout(scrollbarTimeoutRef.current);
          scrollbarTimeoutRef.current = null;
        }
        contentRef.current.classList.add('scrollbar-hover');
      } else {
        // Esperar 1 segundo antes de quitar la clase
        if (!scrollbarTimeoutRef.current) {
          scrollbarTimeoutRef.current = setTimeout(() => {
            if (contentRef.current) {
              contentRef.current.classList.remove('scrollbar-hover');
            }
            scrollbarTimeoutRef.current = null;
          }, 1000);
        }
      }
    };

    const contentElement = contentRef.current;
    if (contentElement) {
      contentElement.addEventListener('scroll', handleScroll);
      contentElement.addEventListener('mousemove', handleMouseMove);
      contentElement.addEventListener('mouseleave', () => {
        // Esperar 1 segundo antes de quitar la clase al salir
        scrollbarTimeoutRef.current = setTimeout(() => {
          if (contentElement) {
            contentElement.classList.remove('scrollbar-hover');
          }
          scrollbarTimeoutRef.current = null;
        }, 1000);
      });
    }

    return () => {
      if (contentElement) {
        contentElement.removeEventListener('scroll', handleScroll);
        contentElement.removeEventListener('mousemove', handleMouseMove);
      }
      // Limpiar timeout al desmontar
      if (scrollbarTimeoutRef.current) {
        clearTimeout(scrollbarTimeoutRef.current);
      }
    };
  }, [isOpen]);

  // Efecto para aplicar estilos directamente al DOM en móviles con !important
  useEffect(() => {
    if (!isOpen || !isMobile) return;

    console.log('🔧 [APLICANDO ESTILOS] isMobile:', isMobile);
    
    if (suggestionsSectionRef.current) {
      suggestionsSectionRef.current.style.setProperty('padding', '24px 16px', 'important');
      console.log('🔧 [SECCIÓN] Aplicando padding: 24px 16px !important');
    }
    
    if (suggestionsTitleRef.current) {
      suggestionsTitleRef.current.style.setProperty('margin-left', '12px', 'important');
      suggestionsTitleRef.current.style.setProperty('margin-right', '12px', 'important');
      suggestionsTitleRef.current.style.setProperty('text-align', 'center', 'important');
      suggestionsTitleRef.current.style.setProperty('font-size', '30px', 'important');
      console.log('🔧 [TÍTULO] Aplicando márgenes: 12px, text-align: center, font-size: 30px !important');
    }
    
    if (suggestionsGridRef.current) {
      suggestionsGridRef.current.style.setProperty('margin-left', '12px', 'important');
      suggestionsGridRef.current.style.setProperty('margin-right', '12px', 'important');
      suggestionsGridRef.current.style.setProperty('width', 'calc(100% - 24px)', 'important');
      console.log('🔧 [GRID] Aplicando márgenes: 12px y width: calc(100% - 24px) !important');
    }
  }, [isOpen, isMobile]);

  // Efecto para debug de estilos en móviles
  useEffect(() => {
    if (!isOpen) return;

    const checkStyles = () => {
      const isMobile = window.innerWidth <= 480;
      console.log('📱 [MODAL PRODUCTOS] Viewport width:', window.innerWidth);
      console.log('📱 [MODAL PRODUCTOS] Es móvil:', isMobile);
      
      if (suggestionsSectionRef.current) {
        const sectionStyles = window.getComputedStyle(suggestionsSectionRef.current);
        console.log('📦 [SECCIÓN] Padding:', sectionStyles.padding);
        console.log('📦 [SECCIÓN] Width:', sectionStyles.width);
      }
      
      if (suggestionsTitleRef.current) {
        const titleStyles = window.getComputedStyle(suggestionsTitleRef.current);
        console.log('📝 [TÍTULO] Margin:', titleStyles.margin);
        console.log('📝 [TÍTULO] Padding:', titleStyles.padding);
        console.log('📝 [TÍTULO] Font-size:', titleStyles.fontSize);
      }
      
      if (suggestionsGridRef.current) {
        const gridStyles = window.getComputedStyle(suggestionsGridRef.current);
        console.log('🎨 [GRID] Grid-template-columns:', gridStyles.gridTemplateColumns);
        console.log('🎨 [GRID] Gap:', gridStyles.gap);
        console.log('🎨 [GRID] Margin:', gridStyles.margin);
        console.log('🎨 [GRID] Padding:', gridStyles.padding);
        console.log('🎨 [GRID] Width:', gridStyles.width);
      }
    };

    // Ejecutar después de que el DOM se actualice
    const timer = setTimeout(checkStyles, 100);
    
    // También ejecutar al redimensionar
    window.addEventListener('resize', checkStyles);
    
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', checkStyles);
    };
  }, [isOpen]);

  // No renderizar si el modal está cerrado
  if (!isOpen) return null;

  return (
    <div className="product-modal-overlay" onClick={handleClose}>
      <div 
        className="product-modal-container" 
        onClick={(e) => e.stopPropagation()}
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
          style={{
            display: 'flex',
            flexDirection: 'column',
            width: '100%',
            maxWidth: '100%'
          }}
        >
          {/* Header del Home - con transición suave */}
          <div 
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 10050,
              transform: showHeader ? 'translateY(0)' : 'translateY(-100%)',
              transition: 'transform 0.3s ease-in-out',
              backgroundColor: 'var(--card-bg)',
              boxShadow: showHeader ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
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
                images={product?.images || []}
                productName={product?.nombre_producto || 'Producto'}
                category={product?.categoria || ''}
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
              <ProductInfo product={product} showOnlyBasicInfo={true} />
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
              <ProductInfo product={product} showOnlyTabs={true} />
            </div>
          </div>

          {/* Productos Sugeridos */}
          <div 
            ref={suggestionsSectionRef}
            className="product-modal-suggestions-section"
            style={{
              ...(isMobile && {
                padding: '24px 16px'
              })
            }}
          >
            <h3 
              ref={suggestionsTitleRef}
              style={{
                ...(isMobile && {
                  marginLeft: '12px',
                  marginRight: '12px',
                  textAlign: 'center',
                  fontSize: '30px'
                })
              }}
            >
              {isMobile ? 'Sugerencias' : 'Productos que también te pueden interesar'}
            </h3>

            <div 
              ref={suggestionsGridRef} 
              className="product-suggestions-grid"
              style={{
                ...(isMobile && {
                  marginLeft: '12px',
                  marginRight: '12px',
                  width: 'calc(100% - 24px)'
                })
              }}
            >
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
                    console.log('Producto seleccionado:', suggestedProduct.nombre_producto);
                    console.log('Imágenes disponibles:', suggestedProduct.images);
                    console.log('Image prop:', suggestedProduct.image);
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
                        console.error('Error cargando imagen:', e.target.src);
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
                        fontSize: '15px',
                        fontWeight: 600,
                        color: 'var(--color-text-primary)',
                        marginBottom: '12px',
                        margin: 0,
                        marginBottom: '12px',
                        lineHeight: '1.4',
                        height: '42px',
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
                            fontSize: '13px',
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
                            fontSize: suggestedProduct.precio_original && suggestedProduct.precio_original > suggestedProduct.precio_base ? '28px' : '28px',
                            fontWeight: 700,
                            color: isDark ? '#25D366' : '#10b981'
                          }}>
                          {formatPrice(suggestedProduct.precio_base)}
                        </span>
                        
                        {suggestedProduct.descuento > 0 && (
                          <span 
                            className="suggested-product-discount"
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#ffffff',
                              backgroundColor: '#ef4444',
                              padding: '3px 8px',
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
                            gap: '6px'
                          }}>
                          <div style={{ display: 'flex', gap: '2px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span 
                                key={star}
                                style={{ 
                                  color: star <= Math.round(suggestedProduct.calificacion_promedio) ? '#f59e0b' : '#d1d5db',
                                  fontSize: '14px'
                                }}
                              >
                                ★
                              </span>
                            ))}
                          </div>
                          <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--color-text-secondary)' }}>
                            {suggestedProduct.calificacion_promedio.toFixed(1)}
                          </span>
                          <span style={{ fontSize: '11px', color: 'var(--color-text-muted)' }}>
                            ({suggestedProduct.total_valoraciones})
                          </span>
                        </div>
                      ) : (
                        <div style={{ fontSize: '12px', color: 'var(--color-text-muted)' }}>Sin reseñas</div>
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
