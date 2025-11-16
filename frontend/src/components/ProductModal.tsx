import { useState, useEffect } from 'react';
import type { Producto } from '../types';
import '../styles/ProductModal.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

interface ProductModalProps {
  producto: Producto;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ producto, isOpen, onClose }: ProductModalProps) {
  const [imagenActual, setImagenActual] = useState(0);
  const [transitionDirection, setTransitionDirection] = useState<'left' | 'right'>('right');
  const [transitionType, setTransitionType] = useState<'slide' | 'fade' | 'zoom' | 'flip' | 'rotate'>('slide');
  const [isPaused, setIsPaused] = useState(false);
  const [productosRelacionados, setProductosRelacionados] = useState<Producto[]>([]);
  const [productoActual, setProductoActual] = useState<Producto>(producto);

  // Mapeo de categorías con emojis y colores
  const categoriasInfo: Record<string, { emoji: string; color: string; nombre: string }> = {
    restaurante: { emoji: '🍽️', color: '#ef4444', nombre: 'Restaurante' },
    belleza: { emoji: '💅', color: '#ec4899', nombre: 'Belleza' },
    automotriz: { emoji: '🚗', color: '#06b6d4', nombre: 'Automotriz' },
    ropa: { emoji: '👕', color: '#8b5cf6', nombre: 'Moda' },
    tecnologia: { emoji: '💻', color: '#3b82f6', nombre: 'Tecnología' },
    hogar: { emoji: '🏠', color: '#f97316', nombre: 'Hogar' },
    salud: { emoji: '⚕️', color: '#14b8a6', nombre: 'Salud' },
    alimentacion: { emoji: '🍔', color: '#10b981', nombre: 'Alimentación' },
    deportes: { emoji: '⚽', color: '#f59e0b', nombre: 'Deportes' },
    electronica: { emoji: '📱', color: '#6366f1', nombre: 'Electrónica' },
    muebles: { emoji: '🛋️', color: '#8b4513', nombre: 'Muebles' },
    juguetes: { emoji: '🧸', color: '#ff6b9d', nombre: 'Juguetes' },
    libros: { emoji: '📚', color: '#059669', nombre: 'Libros' }
  };

  // Obtener información de la categoría actual
  const categoriaActual = categoriasInfo[productoActual.categoria_producto] || { emoji: '📦', color: '#6b7280', nombre: productoActual.categoria_producto };

  // Preparar imágenes antes de los useEffect
  const imagenes = productoActual.imagenes?.length > 0 
    ? productoActual.imagenes.sort((a, b) => a.orden - b.orden)
    : [];

  // Cargar productos relacionados de la misma categoría
  useEffect(() => {
    if (isOpen && productoActual.categoria_producto) {
      fetch(`${API_BASE_URL}/producto/categoria/${productoActual.categoria_producto}?excluir=${productoActual.producto_id}&limite=4`)
        .then(res => res.json())
        .then(data => {
          setProductosRelacionados(data.productos || []);
        })
        .catch(err => console.error('Error cargando productos relacionados:', err));
    }
  }, [isOpen, productoActual.categoria_producto, productoActual.producto_id]);

  // Actualizar producto actual cuando cambia el prop
  useEffect(() => {
    setProductoActual(producto);
    setImagenActual(0);
  }, [producto]);

  // Controlar overflow del body
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  // Transición automática de imágenes cada 4 segundos
  useEffect(() => {
    if (imagenes.length <= 1 || isPaused || !isOpen) return;

    const transitionTypes: Array<'slide' | 'fade' | 'zoom' | 'flip' | 'rotate'> = ['slide', 'fade', 'zoom', 'flip', 'rotate'];
    
    const interval = setInterval(() => {
      // Cambiar a tipo de transición aleatorio
      const randomType = transitionTypes[Math.floor(Math.random() * transitionTypes.length)];
      setTransitionType(randomType);
      
      // Avanzar a la siguiente imagen
      setImagenActual((prev) => {
        const next = prev === imagenes.length - 1 ? 0 : prev + 1;
        setTransitionDirection(next > prev ? 'right' : 'left');
        return next;
      });
    }, 4000); // Cambiar cada 4 segundos

    return () => clearInterval(interval);
  }, [imagenes.length, isPaused, isOpen]);

  // Funciones de control
  const handleProductoRelacionadoClick = (productoNuevo: Producto) => {
    setProductoActual(productoNuevo);
    setImagenActual(0);
  };

  // Early return DESPUÉS de todos los hooks
  if (!isOpen) return null;

  const siguienteImagen = () => {
    setTransitionType('slide');
    setTransitionDirection('right');
    setImagenActual((prev) => (prev + 1) % imagenes.length);
  };

  const anteriorImagen = () => {
    setTransitionType('slide');
    setTransitionDirection('left');
    setImagenActual((prev) => (prev - 1 + imagenes.length) % imagenes.length);
  };

  const getImageUrl = (url: string) => {
    if (!url) {
      console.warn('[ProductModal] getImageUrl: url vacía');
      return null;
    }
    if (url.startsWith('http')) {
      console.log('[ProductModal] getImageUrl: url http', url);
      return url;
    }
    if (url.startsWith('/static/')) {
      const fullUrl = `${API_BASE_URL}${url}`;
      console.log('[ProductModal] getImageUrl: url /static/', fullUrl);
      return fullUrl;
    }
    if (url.startsWith('static/')) {
      const fullUrl = `${API_BASE_URL}/${url}`;
      console.log('[ProductModal] getImageUrl: url static/', fullUrl);
      return fullUrl;
    }
    const fallbackUrl = `${API_BASE_URL}/static/${url.replace(/^\/*/, '')}`;
    console.log('[ProductModal] getImageUrl: fallback', fallbackUrl);
    return fallbackUrl;
  };

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Botón cerrar */}
        <button className="product-modal-close" onClick={onClose}>
          <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <div className="product-modal-content">
          {/* Galería de imágenes */}
          <div className="product-modal-gallery">
            {/* Imagen principal */}
            <div className="product-modal-image">
              {/* Badge de envío gratis */}
              <div className="product-modal-badge-shipping">
                <svg className="badge-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                <span>Envío GRATIS</span>
              </div>
              {imagenes.length > 0 ? (
                (() => {
                  const imgObj = imagenes[imagenActual];
                  const imgUrl = getImageUrl(imgObj?.url_imagen);
                  console.log('[ProductModal] Render img', {
                    imagenActual,
                    imgObj,
                    imgUrl
                  });
                  return (
                    <img 
                      key={`${imagenActual}-${transitionType}`}
                      src={imgUrl || ''} 
                      alt={productoActual.nombre}
                      className={`product-modal-image-animated image-transition-${transitionType}-${transitionDirection}`}
                      onError={e => {
                        console.error('[ProductModal] Error cargando imagen', imgUrl, e);
                      }}
                    />
                  );
                })()
              ) : (
                <div className="product-modal-no-image">
                  <span>📦</span>
                </div>
              )}

              {/* Navegación de imágenes */}
              {imagenes.length > 1 && (
                <>
                  <button className="product-modal-nav prev" onClick={anteriorImagen}>
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  <button className="product-modal-nav next" onClick={siguienteImagen}>
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>

                  {/* Indicadores */}
                  <div className="product-modal-indicators">
                    <span className="indicator-text">{imagenActual + 1} / {imagenes.length}</span>
                    
                    {/* Botón de play/pause integrado */}
                    <button
                      className="play-pause-btn-inline"
                      onClick={() => setIsPaused(!isPaused)}
                      type="button"
                      aria-label={isPaused ? 'Reproducir' : 'Pausar'}
                      title={isPaused ? 'Reproducir slideshow' : 'Pausar slideshow'}
                    >
                      {isPaused ? (
                        <svg fill="currentColor" viewBox="0 0 24 24">
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      ) : (
                        <svg fill="currentColor" viewBox="0 0 24 24">
                          <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Información del producto */}
          <div className="product-modal-info">
            {/* Contenedor principal de información */}
            <div className="product-modal-info-container">
              {/* Header con rating, ventas y categoría */}
              <div className="product-modal-header-new">
                {/* Izquierda: Rating y ventas */}
                <div className="product-modal-left-info">
                  <div className="rating-display">
                    {'⭐'.repeat(5)}
                    <span className="rating-number">4.9</span>
                    <span className="rating-count">(89)</span>
                  </div>
                  <div className="sales-display">
                    <span className="fire-icon">🔥</span>
                    <span className="sales-number">156 vendidos</span>
                  </div>
                </div>

                {/* Derecha: Categoría badge */}
                <div 
                  className="category-badge-modern" 
                  style={{ 
                    borderColor: categoriaActual.color,
                    color: categoriaActual.color,
                    background: `linear-gradient(135deg, ${categoriaActual.color}15, ${categoriaActual.color}08)`
                  }}
                >
                  <span>{categoriaActual.emoji}</span>
                  <span>{categoriaActual.nombre}</span>
                </div>
              </div>

              {/* Nombre */}
              <h2 className="product-modal-name">{productoActual.nombre}</h2>

              {/* Precio */}
              <div className="price-card-centered">
                <div className="price-row">
                  {productoActual.precio_descuento && (
                    <span className="price-label-old">${productoActual.precio?.toLocaleString()}</span>
                  )}
                  <span className="price-current-big">
                    ${(productoActual.precio_descuento || productoActual.precio)?.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Disponibilidad */}
              <div className="stock-indicator-centered">
                <div className="stock-dot available"></div>
                <span className="stock-text">Disponible</span>
              </div>

              {/* Botones de acción */}
              <div className="action-buttons-centered">
                <button className="btn-add-cart">
                  <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <span>Agregar al carrito</span>
                </button>
                
                <button className="btn-whatsapp">
                  <svg className="btn-icon" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                  </svg>
                  <span>Consultar</span>
                </button>
              </div>
            </div>

            {/* Garantías */}
            <div className="guarantees-section-centered">
              <div className="guarantee-item-modern">
                <svg className="guarantee-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <div>
                  <strong>Compra protegida</strong>
                  <small>Garantía 100%</small>
                </div>
              </div>
              <div className="guarantee-item-modern">
                <svg className="guarantee-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <div>
                  <strong>Devolución gratis</strong>
                  <small>30 días</small>
                </div>
              </div>
              <div className="guarantee-item-modern">
                <svg className="guarantee-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <div>
                  <strong>Envío rápido</strong>
                  <small>2-5 días</small>
                </div>
              </div>
            </div>

            {/* Características */}
            <div className="specs-section-centered">
              <h2 className="section-title-modern">
                <svg className="title-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Características
              </h2>
              <div className="specs-grid-centered">
                <div className="spec-item">
                  <span className="spec-label">Marca:</span>
                  <span className="spec-value">nike</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Modelo:</span>
                  <span className="spec-value">Propia</span>
                </div>
                <div className="spec-item">
                  <span className="spec-label">Garantía:</span>
                  <span className="spec-value">1 mes</span>
                </div>
              </div>
            </div>

            {/* Descripción */}
            <div className="description-section-centered">
              <h2 className="section-title-modern">
                <svg className="title-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
                </svg>
                Descripción del producto
              </h2>
              <div 
                className="description-text-modern"
                dangerouslySetInnerHTML={{ __html: productoActual.descripcion }}
              />
            </div>

            {/* Productos recomendados */}
            <div className="recommended-section-centered">
              <h2 className="section-title-modern">
                <svg className="title-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
                Productos recomendados
              </h2>
              <div className="recommended-grid">
                {productosRelacionados.length > 0 ? (
                  productosRelacionados.map((prod) => (
                    <div 
                      key={prod.producto_id} 
                      className="recommended-card"
                      onClick={() => handleProductoRelacionadoClick(prod)}
                    >
                      <div className="recommended-image-placeholder">
                        {prod.imagenes && prod.imagenes.length > 0 ? (
                          <img 
                            src={`${API_BASE_URL}${prod.imagenes[0].url_imagen}`} 
                            alt={prod.nombre}
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }}
                          />
                        ) : (
                          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        )}
                      </div>
                      <div className="recommended-info">
                        <h3>{prod.nombre}</h3>
                        <p className="recommended-price">${(prod.precio_descuento || prod.precio)?.toLocaleString()}</p>
                        <div className="recommended-rating">⭐ 4.8</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#64748b', padding: '20px' }}>
                    No hay productos relacionados disponibles
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
