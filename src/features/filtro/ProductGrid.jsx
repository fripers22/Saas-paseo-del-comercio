import { useState, useEffect } from 'react';
import { toProxyUrl } from '../../shared/utils/imageProxy';

export default function ProductGrid({ productos, isDark, cargando, error, onProductClick }) {
  const [isMobile, setIsMobile] = useState(false);
  const [paginaActual, setPaginaActual] = useState(0);

  // Detectar si es móvil
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Calcular columnas responsive (solo para desktop)
  const getGridColumns = () => {
    if (typeof window === 'undefined') return 5;
    if (window.innerWidth > 1400) return 5;
    if (window.innerWidth > 1024) return 4;
    if (window.innerWidth > 960) return 4;
    if (window.innerWidth > 768) return 2;
    if (window.innerWidth > 640) return 2;
    if (window.innerWidth > 480) return 2;
    return 2;
  };

  // Para móvil: dividir productos en páginas de 4 (2x2)
  const productosPorPagina = isMobile ? 4 : productos.length;
  const totalPaginas = isMobile ? Math.ceil(productos.length / productosPorPagina) : 1;
  const productosPaginados = isMobile 
    ? productos.slice(paginaActual * productosPorPagina, (paginaActual + 1) * productosPorPagina)
    : productos;

  const irAPagina = (pagina) => {
    setPaginaActual(Math.max(0, Math.min(pagina, totalPaginas - 1)));
  };

  const columnas = isMobile ? 2 : getGridColumns();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: isDark ? 'var(--color-text-secondary)' : 'var(--color-text-secondary)' }}>Cargando productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        background: isDark ? 'var(--color-error)' : 'rgba(224, 27, 36, 0.1)', 
        color: isDark ? 'var(--color-text-inverse)' : 'var(--color-error)', 
        padding: '1rem', 
        borderRadius: 'var(--radius-md)',
        marginBottom: '2rem',
        border: `1px solid ${isDark ? 'var(--color-error)' : 'var(--color-error)'}`
      }}>
        ⚠️ {error}
      </div>
    );
  }

  const getGap = () => {
    if (typeof window === 'undefined') return '0.75rem';
    if (window.innerWidth > 1280) return '1rem';
    if (window.innerWidth > 960) return '0.85rem';
    if (window.innerWidth > 768) return '0.75rem';
    if (window.innerWidth > 640) return '0.5rem';
    if (window.innerWidth > 480) return '0.5rem';
    return '0.5rem';
  };

  return (
    <div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: `repeat(${columnas}, 1fr)`,
        gap: getGap(),
        width: '100%',
        padding: isMobile ? '0 0.25rem' : '0'
      }}>
        {productosPaginados.map(producto => {
          const rating = producto.rating || 0;
          const reviewCount = producto.reviewCount || 0;
          const hasDiscount = producto.discount && producto.discount > 0;
          const hasOriginalPrice = producto.originalPrice && producto.originalPrice > producto.precio;

          return (
            <article
              key={producto.id}
              onClick={() => onProductClick && onProductClick(producto)}
              style={{
                background: isDark ? 'var(--color-bg-primary)' : 'var(--color-bg-primary)',
                border: `1px solid ${isDark ? 'var(--color-border-primary)' : 'var(--color-border-primary)'}`,
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                boxShadow: 'var(--shadow-gtk-sm)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)';
                e.currentTarget.style.boxShadow = 'var(--glow-gtk-medium)';
                e.currentTarget.style.borderColor = 'var(--color-border-accent-gtk-dark)';
                e.currentTarget.style.borderWidth = '2px';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'var(--shadow-gtk-sm)';
                e.currentTarget.style.borderColor = isDark ? 'var(--color-border-primary)' : 'var(--color-border-primary)';
                e.currentTarget.style.borderWidth = '1px';
              }}
            >
              {/* IMAGEN - PROPORCIÓN CUADRADA 1:1 */}
              <div style={{
                width: '100%',
                paddingBottom: '100%',
                position: 'relative',
                background: isDark ? 'var(--color-bg-tertiary)' : 'var(--color-bg-tertiary)',
                overflow: 'hidden'
              }}>
                {producto.imagen ? (
                  <img 
                    src={toProxyUrl(producto.imagen)} 
                    alt={producto.nombre}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                ) : (
                  <div style={{ 
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2.5rem',
                    opacity: 0.5
                  }}>
                    🛍️
                  </div>
                )}
              </div>

              {/* CONTENIDO */}
              <div style={{
                padding: isMobile ? '1.25rem 1rem' : '1rem',
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                justifyContent: 'space-between'
              }}>
                {/* SECCIÓN SUPERIOR - TÍTULO */}
                <div>
                  <h3 style={{
                    fontSize: '13px',
                    fontWeight: '600',
                     color: isDark ? 'var(--color-text-primary)' : 'var(--color-text-primary)',
                    margin: 0,
                    marginBottom: '0.75rem',
                    lineHeight: '1.3',
                    height: '38px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {producto.nombre}
                  </h3>
                </div>

                {/* SECCIÓN MEDIA - PRECIO */}
                <div style={{
                  margin: '0.5rem 0',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.35rem'
                }}>
                  {hasOriginalPrice && (
                    <div style={{
                      fontSize: '12px',
                      color: '#9ca3af',
                      textDecoration: 'line-through',
                      fontWeight: '500'
                    }}>
                      {formatPrice(producto.originalPrice)}
                    </div>
                  )}

                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.75rem',
                    flexWrap: 'wrap'
                  }}>
                    <span style={{
                      fontSize: '24px',
                      fontWeight: '700',
                       color: 'var(--color-accent-primary)',
                      letterSpacing: '-0.5px'
                    }}>
                      {formatPrice(producto.precio)}
                    </span>

                    {hasDiscount && (
                      <span style={{
                        fontSize: '11px',
                        fontWeight: '700',
                        color: '#ffffff',
                        background: '#ef4444',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        whiteSpace: 'nowrap'
                      }}>
                        -{producto.discount}%
                      </span>
                    )}
                  </div>
                </div>

                {/* SECCIÓN INFERIOR - RATING */}
                <div style={{
                  marginTop: '0.5rem',
                  paddingTop: '0.75rem',
                   borderTop: `1px solid ${isDark ? 'var(--color-border-primary)' : 'var(--color-border-primary)'}`,
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  minHeight: '28px'
                }}>
                  {rating > 0 ? (
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '4px',
                      width: '100%'
                    }}>
                      <div style={{ 
                        display: 'flex', 
                        gap: '1px',
                        alignItems: 'center'
                      }}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            style={{
                              color: star <= Math.round(rating) ? '#f59e0b' : '#d1d5db',
                              fontSize: '13px',
                              lineHeight: '1'
                            }}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span style={{
                        fontSize: '12px',
                        fontWeight: '600',
                        color: isDark ? '#b0b8c1' : '#666666',
                        marginLeft: '3px'
                      }}>
                        {rating.toFixed(1)}
                      </span>
                      <span style={{
                        fontSize: '11px',
                        color: isDark ? '#8f9299' : '#999999'
                      }}>
                        ({reviewCount})
                      </span>
                    </div>
                  ) : (
                    <div style={{
                      fontSize: '12px',
                      color: isDark ? '#8f9299' : '#999999',
                      fontWeight: '500'
                    }}>
                      Sin reseñas
                    </div>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Paginación en móvil */}
      {isMobile && totalPaginas > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '1.5rem 0',
            marginTop: '1rem'
          }}
        >
          {/* Botón anterior */}
          <button
            onClick={() => irAPagina(paginaActual - 1)}
            disabled={paginaActual === 0}
            style={{
               background: paginaActual === 0 ? 'var(--color-border-primary)' : 'var(--color-accent-gold)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              cursor: paginaActual === 0 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              fontWeight: 'bold',
              color: '#000',
              transition: 'all 0.2s ease',
              opacity: paginaActual === 0 ? 0.5 : 1
            }}
          >
            ◀
          </button>

          {/* Indicadores de página */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {Array.from({ length: totalPaginas }).map((_, i) => (
              <button
                key={i}
                onClick={() => irAPagina(i)}
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  border: 'none',
                   background: paginaActual === i ? 'var(--color-accent-gold)' : isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  transform: paginaActual === i ? 'scale(1.3)' : 'scale(1)'
                }}
              />
            ))}
          </div>

          {/* Botón siguiente */}
          <button
            onClick={() => irAPagina(paginaActual + 1)}
            disabled={paginaActual === totalPaginas - 1}
            style={{
               background: paginaActual === totalPaginas - 1 ? 'var(--color-border-primary)' : 'var(--color-accent-gold)',
              border: 'none',
              borderRadius: '50%',
              width: '32px',
              height: '32px',
              cursor: paginaActual === totalPaginas - 1 ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1rem',
              fontWeight: 'bold',
              color: '#000',
              transition: 'all 0.2s ease',
              opacity: paginaActual === totalPaginas - 1 ? 0.5 : 1
            }}
          >
            ▶
          </button>
        </div>
      )}
    </div>
  );
}
