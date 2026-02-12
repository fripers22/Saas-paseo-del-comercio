import { useState, useEffect, useRef, useMemo } from 'react';
import { toProxyUrl } from '@/shared/utils/imageProxy';
import { selectBestImageUrl } from '@/components/OptimizedImage';

export default function ProductGrid({ productos, isDark, cargando, error, onProductClick }) {
  const [isMobile, setIsMobile] = useState(false);
  const [activePage, setActivePage] = useState(0);

  const scrollerRef = useRef(null);
  const drag = useRef({ isDown: false, startX: 0, scrollLeft: 0 });

  // 🔥 2 productos por "página"
  const pages = useMemo(() => {
    const out = [];
    for (let i = 0; i < (productos?.length || 0); i += 2) {
      out.push(productos.slice(i, i + 2));
    }
    return out;
  }, [productos]);

  const totalPages = pages.length;

  const onPointerDown = (e) => {
    if (!scrollerRef.current) return;
    drag.current.isDown = true;
    scrollerRef.current.style.cursor = 'grabbing';
    scrollerRef.current.style.userSelect = 'none';
    drag.current.startX = e.clientX;
    drag.current.scrollLeft = scrollerRef.current.scrollLeft;
    scrollerRef.current.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!drag.current.isDown || !scrollerRef.current) return;
    const dx = e.clientX - drag.current.startX;
    scrollerRef.current.scrollLeft = drag.current.scrollLeft - dx;
  };

  const endDrag = (e) => {
    if (!scrollerRef.current) return;
    drag.current.isDown = false;
    scrollerRef.current.style.cursor = 'grab';
    scrollerRef.current.style.userSelect = 'auto';
    try {
      scrollerRef.current.releasePointerCapture?.(e.pointerId);
    } catch {}
  };

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // ✅ actualizar puntos según el scroll (cada página = 2 productos)
  useEffect(() => {
    if (!isMobile) return;
    const el = scrollerRef.current;
    if (!el) return;

    let raf = 0;

    const compute = () => {
      const pageWidth = el.clientWidth || 1;
      const idx = Math.round(el.scrollLeft / pageWidth);
      const clamped = Math.max(0, Math.min(idx, Math.max(0, totalPages - 1)));
      setActivePage(clamped);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        compute();
      });
    };

    el.addEventListener('scroll', onScroll, { passive: true });
    compute();

    return () => {
      el.removeEventListener('scroll', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [isMobile, totalPages]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price);
  };

  const getGap = () => {
    if (typeof window === 'undefined') return '0.75rem';
    if (window.innerWidth > 1280) return '1rem';
    if (window.innerWidth > 960) return '0.85rem';
    if (window.innerWidth > 768) return '0.75rem';
    return '0.5rem';
  };

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: 'var(--color-text-secondary)' }}>Cargando productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div
        style={{
          background: isDark ? 'var(--color-error)' : 'rgba(224, 27, 36, 0.1)',
          color: isDark ? 'var(--color-text-inverse)' : 'var(--color-error)',
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          marginBottom: '2rem',
          border: `1px solid var(--color-error)`
        }}
      >
        ⚠️ {error}
      </div>
    );
  }

  const Card = ({ producto }) => {
    const rating = producto.rating || 0;
    const reviewCount = producto.reviewCount || 0;
    const hasDiscount = producto.discount && producto.discount > 0;
    const hasOriginalPrice = producto.originalPrice && producto.originalPrice > producto.precio;

    return (
      <article
        key={producto.id}
        onClick={() => onProductClick && onProductClick(producto)}
        style={{
          background: 'var(--color-bg-primary)',
          border: `1px solid var(--color-border-primary)`,
          borderRadius: 'var(--radius-lg)',
          overflow: 'hidden',
          cursor: 'pointer',
          transition: 'all 0.25s ease',
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          boxShadow: 'var(--shadow-gtk-sm)',
          minWidth: 0
        }}
        onMouseEnter={(e) => {
          if (isMobile) return;
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = 'var(--glow-gtk-medium)';
          e.currentTarget.style.borderColor = 'var(--color-border-accent-gtk-dark)';
          e.currentTarget.style.borderWidth = '2px';
        }}
        onMouseLeave={(e) => {
          if (isMobile) return;
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'var(--shadow-gtk-sm)';
          e.currentTarget.style.borderColor = 'var(--color-border-primary)';
          e.currentTarget.style.borderWidth = '1px';
        }}
      >
        {/* IMAGEN 1:1 */}
        <div
          style={{
            width: '100%',
            paddingBottom: '100%',
            position: 'relative',
            background: 'var(--color-bg-tertiary)',
            overflow: 'hidden'
          }}
        >
          {producto.imagen ? (
            <img
              src={selectBestImageUrl(producto.imagen, 'medium')}
              alt={producto.nombre}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover'
              }}
              onError={(e) => {
                // Si falla la carga, mostrar placeholder
                e.target.style.display = 'none';
                const placeholder = e.target.parentElement.querySelector('.placeholder');
                if (placeholder) placeholder.style.display = 'flex';
              }}
            />
          ) : null}
          <div
            className="placeholder"
            style={{
              position: 'absolute',
              inset: 0,
              display: producto.imagen ? 'none' : 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              opacity: 0.5
            }}
          >
            📦
          </div>
        </div>

        {/* CONTENIDO */}
        <div
          style={{
            padding: isMobile ? '0.9rem' : '1rem',
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
            justifyContent: 'space-between',
            minHeight: 0
          }}
        >
          <h3
            style={{
              fontSize: '13px',
              fontWeight: '600',
              color: 'var(--color-text-primary)',
              margin: 0,
              marginBottom: '0.6rem',
              lineHeight: '1.3',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical'
            }}
          >
            {producto.nombre}
          </h3>

          {/* PRECIO */}
          <div
            style={{
              margin: '0.4rem 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.35rem'
            }}
          >
            {hasOriginalPrice && (
              <div
                style={{
                  fontSize: '12px',
                  color: '#9ca3af',
                  textDecoration: 'line-through',
                  fontWeight: '500'
                }}
              >
                {formatPrice(producto.originalPrice)}
              </div>
            )}

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.6rem',
                flexWrap: 'wrap'
              }}
            >
              <span
                style={{
                  fontSize: isMobile ? '20px' : '24px',
                  fontWeight: '700',
                  color: 'var(--color-accent-primary)',
                  letterSpacing: '-0.5px'
                }}
              >
                {formatPrice(producto.precio)}
              </span>

              {hasDiscount && (
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: '700',
                    color: '#ffffff',
                    background: '#ef4444',
                    padding: '4px 8px',
                    borderRadius: '4px',
                    whiteSpace: 'nowrap'
                  }}
                >
                  -{producto.discount}%
                </span>
              )}
            </div>
          </div>

          {/* RATING */}
          <div
            style={{
              marginTop: '0.5rem',
              paddingTop: '0.75rem',
              borderTop: `1px solid var(--color-border-primary)`,
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              minHeight: '28px'
            }}
          >
            {rating > 0 ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '4px',
                  width: '100%'
                }}
              >
                <div style={{ display: 'flex', gap: '1px', alignItems: 'center' }}>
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
                <span
                  style={{
                    fontSize: '12px',
                    fontWeight: '600',
                    color: isDark ? '#b0b8c1' : '#666666',
                    marginLeft: '3px'
                  }}
                >
                  {rating.toFixed(1)}
                </span>
                <span style={{ fontSize: '11px', color: isDark ? '#8f9299' : '#999999' }}>
                  ({reviewCount})
                </span>
              </div>
            ) : (
              <div
                style={{
                  fontSize: '12px',
                  color: isDark ? '#8f9299' : '#999999',
                  fontWeight: '500'
                }}
              >
                Sin reseñas
              </div>
            )}
          </div>
        </div>
      </article>
    );
  };

  const MAX_DOTS = 7;

  const activeDot =
    totalPages <= MAX_DOTS
      ? activePage
      : Math.round((activePage / (totalPages - 1)) * (MAX_DOTS - 1));

  const dotsToShow = Math.min(totalPages, MAX_DOTS);

  return (
    <div style={{ width: '100%', maxWidth: '100%', boxSizing: 'border-box' }}>

      {isMobile ? (
        <>
          {/* ✅ PADRE: recorta y da padding */}
          <div style={{ width: '100%', overflow: 'hidden', padding: '0 0.75rem', boxSizing: 'border-box' }}>
            {/* ✅ SCROLLER: 1 página = 2 productos */}
            <div
              ref={scrollerRef}
              data-role="product-scroller"
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={endDrag}
              onPointerLeave={endDrag}
              style={{
                width: '100%',
                overflowX: 'auto',
                WebkitOverflowScrolling: 'touch',
                scrollSnapType: 'x mandatory',

                display: 'grid',
                gridAutoFlow: 'column',
                gridAutoColumns: '100%', // 👈 cada scroll = una pantalla (2 productos)
                gap: 0,

                padding: 0,
                boxSizing: 'border-box',
                cursor: 'grab',
                scrollbarWidth: 'none',
                touchAction: 'pan-x'
              }}
            >
              {pages.map((page, pageIdx) => (
                <div
                  key={pageIdx}
                  style={{
                    scrollSnapAlign: 'start',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gap: '0.75rem',
                    boxSizing: 'border-box'
                  }}
                >
                  {page.map((p) => (
                    <Card key={p.id} producto={p} />
                  ))}

                  {/* Si queda solo 1 producto en la última "página", rellena el hueco */}
                  {page.length === 1 && <div />}
                </div>
              ))}
            </div>

            {/* ✅ DOTS */}
            {totalPages > 1 && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: '0.5rem',
                  paddingTop: '0.75rem',
                  paddingBottom: '0.25rem'
                }}
              >
               {Array.from({ length: dotsToShow }).map((_, i) => {
  const active = i === activeDot;

                  return (
                    <span
                      key={i}
                      style={{
                        width: active ? '10px' : '8px',
                        height: active ? '10px' : '8px',
                        borderRadius: '999px',
                        background: active ? 'var(--color-accent-primary)' : 'var(--color-border-primary)',
                        opacity: active ? 1 : 0.55,
                        transition: 'all 0.2s ease'
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* ✅ INDICADOR "Página X de Y" */}
{totalPages > 1 && (
  <div
    style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: '0.25rem',
      paddingBottom: '0.75rem',
      fontSize: '12px',
      fontWeight: 600,
      color: 'var(--color-text-secondary)',
      gap: '0.4rem'
    }}
  >
    <span>Página</span>
    <span style={{ color: 'var(--color-text-primary)' }}>
      {activePage + 1}
    </span>
    <span>de</span>
    <span style={{ color: 'var(--color-text-primary)' }}>
      {totalPages}
    </span>
  </div>
)}

          </div>

          <style jsx>{`
            div[data-role='product-scroller']::-webkit-scrollbar {
              display: none;
            }
          `}</style>
        </>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
            gap: getGap(),
            width: '100%',
            boxSizing: 'border-box',
            placeContent: 'start stretch',
            justifyItems: 'stretch',
            alignItems: 'stretch'
          }}
        >
          {productos.map((p) => (
            <Card key={p.id} producto={p} />
          ))}
        </div>
      )}
    </div>
  );
}
