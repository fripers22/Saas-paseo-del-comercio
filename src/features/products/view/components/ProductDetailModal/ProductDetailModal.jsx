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
import { useTheme } from '../../../../../shared/context/ThemeContext';
import Header from '../../../../../shared/components/Header';
// CSS importado en _app.jsx

export function ProductDetailModal({ product, store, isOpen, onClose }) {
  
  const { isDark } = useTheme();
  const [showHeader, setShowHeader] = useState(true);
  const contentRef = useRef(null);
  const lastScrollY = useRef(0);
  
  // Obtener productos sugeridos (excluyendo el producto actual)
  const suggestedProducts = modalProducts
    .filter(p => p.id !== product?.id)
    .slice(0, 4); // Mostrar máximo 4 productos sugeridos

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
  
  // Efecto para manejar cierre con tecla ESC y prevenir scroll
  useEffect(() => {
    if (!isOpen) return;

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    // Agregar event listener
    document.addEventListener('keydown', handleEscape);
    
    // Prevenir scroll del body
    document.body.style.overflow = 'hidden';

    // Cleanup
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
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

  // No renderizar si el modal está cerrado
  if (!isOpen) return null;

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div 
        className="product-modal-container" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón de cerrar */}
        <button 
          className="product-modal-close" 
          onClick={onClose}
          aria-label="Cerrar modal"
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
              zIndex: 1000,
              transform: showHeader ? 'translateY(0)' : 'translateY(-100%)',
              transition: 'transform 0.3s ease-in-out',
              backgroundColor: 'var(--card-bg)',
              boxShadow: showHeader ? '0 2px 8px rgba(0,0,0,0.1)' : 'none'
            }}
          >
            <Header />
          </div>

          {/* Contenedor principal: Galería (65%) + Información básica (35%) */}
          <div 
            style={{
              display: 'flex',
              flexDirection: 'row',
              width: '100%',
              minHeight: '600px',
              gap: 0
            }}
          >
            {/* Galería de imágenes - 65% */}
            <div 
              className="product-modal-gallery-section"
              style={{ 
                width: '65%',
                flex: '0 0 65%',
                backgroundColor: 'var(--card-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '40px'
              }}
            >
              <ProductGallery 
                images={product?.images || []}
                productName={product?.nombre_producto || 'Producto'}
              />
            </div>

            {/* Información básica (precio, WhatsApp, etc.) - 35% */}
            <div 
              className="product-modal-details-section"
              style={{ 
                width: '35%',
                flex: '0 0 35%',
                padding: '40px 30px',
                boxSizing: 'border-box',
                backgroundColor: 'var(--color-bg-secondary)',
                overflowY: 'auto'
              }}
            >
              <ProductInfo product={product} />
            </div>
          </div>

          {/* Sección de información detallada y reseñas - 100% ancho */}
          <div 
            style={{
              width: '100%',
              padding: '40px 60px',
              backgroundColor: 'var(--card-bg)',
              borderTop: '1px solid var(--color-border-primary)'
            }}
          >
            {/* Aquí irá el contenido de tabs de información y reseñas */}
            <div style={{
              maxWidth: '1200px',
              margin: '0 auto'
            }}>
              <h3 style={{
                fontSize: '24px',
                fontWeight: 700,
                color: 'var(--color-text-primary)',
                marginBottom: '24px'
              }}>
                Información Detallada del Producto
              </h3>
              {/* El contenido de tabs se mostrará aquí */}
            </div>
          </div>

          {/* Productos Sugeridos */}
          <div 
            className="product-modal-suggestions-section"
            style={{
              width: '100%',
              padding: '40px 30px',
              backgroundColor: 'var(--card-bg)',
              borderTop: '1px solid var(--color-border-primary)'
            }}
          >
            <h3 style={{
              fontSize: '24px',
              fontWeight: 700,
              color: 'var(--color-text-primary)',
              marginBottom: '32px',
              margin: 0,
              marginBottom: '32px'
            }}>
              Productos que también te pueden interesar
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px'
            }}>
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
                  }}
                >
                  {/* Imagen del producto */}
                  <div style={{
                    width: '100%',
                    height: '200px',
                    backgroundColor: 'var(--color-bg-tertiary)',
                    overflow: 'hidden'
                  }}>
                    <img
                      src={suggestedProduct.images?.[0] || '/placeholder.png'}
                      alt={suggestedProduct.nombre_producto}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                  </div>

                  {/* Información del producto */}
                  <div style={{ 
                    padding: '16px', 
                    display: 'flex', 
                    flexDirection: 'column', 
                    flex: 1,
                    minHeight: 0
                  }}>
                    {/* Nombre del producto */}
                    <h4 style={{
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
                    <div style={{ 
                      marginBottom: '16px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}>
                      {suggestedProduct.precio_original && suggestedProduct.precio_original > suggestedProduct.precio_base && (
                        <div style={{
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
                        <span style={{
                          fontSize: suggestedProduct.precio_original && suggestedProduct.precio_original > suggestedProduct.precio_base ? '28px' : '28px',
                          fontWeight: 700,
                          color: '#10b981'
                        }}>
                          {formatPrice(suggestedProduct.precio_base)}
                        </span>
                        
                        {suggestedProduct.descuento > 0 && (
                          <span style={{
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

                    {/* Calificación y Categoría - en la parte inferior */}
                    <div style={{
                      marginTop: 'auto',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingTop: '12px',
                      borderTop: '1px solid var(--color-border-primary)'
                    }}>
                      {/* Calificación - Izquierda */}
                      {suggestedProduct.calificacion_promedio > 0 ? (
                        <div style={{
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

                      {/* Categoría - Derecha */}
                      <div style={{
                        fontSize: '11px',
                        color: 'var(--color-text-secondary)',
                        fontWeight: 600,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        backgroundColor: 'var(--color-bg-tertiary)',
                        padding: '4px 10px',
                        borderRadius: '6px'
                      }}>
                        {suggestedProduct.categoria}
                      </div>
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
