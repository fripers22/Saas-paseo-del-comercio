import { useState, useEffect } from 'react';
import { toProxyUrl } from '@/shared/utils/imageProxy';
import { selectBestImageUrl } from '@/components/OptimizedImage';

export default function StoresCarousel({ tiendas, isDark, onTiendaClick, tiendaActiva, screenWidth = 0 }) {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [hoveredStoreId, setHoveredStoreId] = useState(null);
  const [logoSize, setLogoSize] = useState(100);
  const [showButtons, setShowButtons] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [paginaActual, setPaginaActual] = useState(0);

  useEffect(() => {
    const w = screenWidth || (typeof window !== 'undefined' ? window.innerWidth : 1024);
    
    setIsMobile(w <= 768);
    
    if (w < 500) setLogoSize(110);
    else if (w < 768) setLogoSize(140);
    else setLogoSize(138);
    
    setShowButtons(tiendas && tiendas.length > (w > 768 ? 5 : w > 500 ? 4 : 3));
  }, [tiendas, screenWidth]);

  const scroll = (direction) => {
    const container = document.getElementById('stores-carousel');
    const scrollAmount = 300;
    if (direction === 'left') {
      container.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
      setScrollPosition(Math.max(0, scrollPosition - scrollAmount));
    } else {
      container.scrollBy({ left: scrollAmount, behavior: 'smooth' });
      setScrollPosition(scrollPosition + scrollAmount);
    }
  };

  const w = screenWidth || (typeof window !== 'undefined' ? window.innerWidth : 1024);

  // Para móvil: dividir tiendas en páginas de 4 (2x2)
  const storesPorPagina = isMobile ? 4 : tiendas.length;
  const totalPaginas = isMobile ? Math.ceil(tiendas.length / storesPorPagina) : 1;
  const tiendasPaginadas = isMobile 
    ? tiendas.slice(paginaActual * storesPorPagina, (paginaActual + 1) * storesPorPagina)
    : tiendas;

  const irAPagina = (pagina) => {
    setPaginaActual(Math.max(0, Math.min(pagina, totalPaginas - 1)));
  };

  if (!tiendas || tiendas.length === 0) {
    return null;
  }

  return (
    <div style={{ position: 'relative', margin: '0 0' }}>
      {/* DESKTOP - CARRUSEL HORIZONTAL */}
      {!isMobile && (
        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {/* Botón izquierda */}
          {showButtons && (
             <button
               onClick={() => scroll('left')}
               style={{
                 position: 'absolute',
                 left: '10px',
                 top: '50%',
                 transform: 'translateY(-50%)',
                 zIndex: 20,
                 background: 'var(--btn-gtk-primary-bg)',
                 color: 'var(--btn-gtk-primary-text)',
                 border: 'none',
                 borderRadius: '50%',
                 width: '40px',
                 height: '40px',
                 cursor: 'pointer',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 fontSize: '1.2rem',
                 fontWeight: 'bold',
                 transition: 'all 0.2s ease',
                 boxShadow: 'var(--btn-gtk-primary-shadow)'
               }}
               onMouseOver={(e) => {
                 e.target.style.background = 'var(--btn-gtk-primary-hover)';
                 e.target.style.transform = 'translateY(-50%) scale(1.1)';
               }}
               onMouseOut={(e) => {
                 e.target.style.background = 'var(--btn-gtk-primary-bg)';
                 e.target.style.transform = 'translateY(-50%)';
               }}
             >
               ◀
             </button>
          )}

          {/* Carrusel */}
          <div
            id="stores-carousel"
            style={{
              display: 'flex',
              gap: '1rem',
              overflowX: 'auto',
              scrollBehavior: 'smooth',
              padding: '0.5rem 0',
              scrollbarWidth: 'none',
              justifyContent: 'center',
              alignItems: 'center',
              margin: '0 auto'
            }}
          >
            {tiendas.map(tienda => (
              <div
                key={tienda.id}
                style={{
                  flex: `0 0 ${logoSize + 20}px`,
                  position: 'relative',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={() => setHoveredStoreId(tienda.id)}
                onMouseLeave={() => setHoveredStoreId(null)}
              >
                 {/* Logo Container - CIRCULAR */}
                  <div
                   onClick={() => onTiendaClick && onTiendaClick(tienda.id)}
                   style={{
                     width: `${logoSize}px`,
                     height: `${logoSize}px`,
                     borderRadius: '50%',
                     overflow: 'hidden',
                     background: isDark ? 'var(--color-bg-primary)' : 'var(--color-bg-primary)',
                     border: `2px solid ${
                       tiendaActiva === tienda.id 
                         ? 'var(--color-border-accent-gtk)' 
                         : hoveredStoreId === tienda.id 
                           ? 'var(--color-border-accent-gtk)' 
                           : isDark 
                             ? 'var(--color-border-primary)' 
                             : 'var(--color-border-primary)'
                     }`,
                     padding: '8px',
                     display: 'flex',
                     alignItems: 'center',
                     justifyContent: 'center',
                     boxShadow: tiendaActiva === tienda.id
                       ? 'var(--glow-gtk-strong)'
                       : hoveredStoreId === tienda.id 
                         ? 'var(--glow-gtk-medium)'
                         : isDark ? 'var(--shadow-gtk-md)' : 'var(--shadow-gtk-sm)',
                     transform: tiendaActiva === tienda.id 
                       ? 'translateY(-8px) scale(1.08)'
                       : hoveredStoreId === tienda.id ? 'translateY(-8px) scale(1.05)' : 'translateY(0) scale(1)',
                     transition: 'all 0.3s ease',
                     background: tiendaActiva === tienda.id 
                       ? isDark ? 'linear-gradient(135deg, var(--color-bg-tertiary) 0%, var(--color-bg-primary) 100%)' : 'linear-gradient(135deg, rgba(249, 246, 240, 0.9) 0%, rgba(240, 235, 224, 0.9) 100%)'
                       : isDark ? 'var(--color-bg-primary)' : 'var(--color-bg-primary)'
                   }}
                 >
                  {tienda.logo || tienda.image || tienda.logo_url ? (
                    <img
                      src={selectBestImageUrl(tienda.logo || tienda.image || tienda.logo_url, 'thumb')}
                      alt={tienda.nombre}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                        objectPosition: 'center'
                      }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.parentElement.innerHTML = '<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:#f0f0f0;color:#999;font-size:2rem">🏪</div>';
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isDark ? '#2d2d2d' : '#f0f0f0',
                        color: isDark ? '#d1d5db' : '#999',
                        fontSize: '2rem'
                      }}
                    >
                      🏪
                    </div>
                  )}
                </div>

                {/* Nombre de la tienda */}
                 <div
                  style={{
                    textAlign: 'center',
                    color: isDark ? 'var(--color-text-primary)' : 'var(--color-text-primary)',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '100%',
                    width: `${logoSize}px`
                  }}
                >
                  {tienda.nombre}
                </div>
              </div>
            ))}
          </div>

          {/* Botón derecha */}
          {showButtons && (
              <button
               onClick={() => scroll('right')}
               style={{
                 position: 'absolute',
                 right: '10px',
                 top: '50%',
                 transform: 'translateY(-50%)',
                 zIndex: 20,
                 background: 'var(--btn-gtk-primary-bg)',
                 color: 'var(--btn-gtk-primary-text)',
                 border: 'none',
                 borderRadius: '50%',
                 width: '40px',
                 height: '40px',
                 cursor: 'pointer',
                 display: 'flex',
                 alignItems: 'center',
                 justifyContent: 'center',
                 fontSize: '1.2rem',
                 fontWeight: 'bold',
                 transition: 'all 0.2s ease',
                 boxShadow: 'var(--btn-gtk-primary-shadow)'
               }}
               onMouseOver={(e) => {
                 e.target.style.background = 'var(--btn-gtk-primary-hover)';
                 e.target.style.transform = 'translateY(-50%) scale(1.1)';
               }}
               onMouseOut={(e) => {
                 e.target.style.background = 'var(--btn-gtk-primary-bg)';
                 e.target.style.transform = 'translateY(-50%)';
               }}
             >
               ▶
             </button>
          )}
        </div>
      )}
{/* MOBILE - SCROLLER HORIZONTAL (2 visibles) sin botones */}
{isMobile && (
  <div
    id="stores-carousel-mobile"
    style={{
      width: '100%',
      overflowX: 'auto',
      WebkitOverflowScrolling: 'touch',
      scrollSnapType: 'x mandatory',

      display: 'grid',
      gridAutoFlow: 'column',
      gridAutoColumns: 'calc((100% - 1rem) / 2)', // ✅ 2 visibles
      gap: '1rem',
      padding: '1rem',
      boxSizing: 'border-box',

      cursor: 'grab',
      scrollbarWidth: 'none',
      touchAction: 'pan-x'
    }}


    
    onPointerDown={(e) => {
      const el = e.currentTarget;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      el.setPointerCapture?.(e.pointerId);
      el.dataset.drag = '1';
      el.dataset.startX = String(e.clientX);
      el.dataset.startScroll = String(el.scrollLeft);
      el.style.cursor = 'grabbing';
      el.style.userSelect = 'none';
    }}
    onPointerMove={(e) => {
      const el = e.currentTarget;
      if (el.dataset.drag !== '1') return;
      const startX = Number(el.dataset.startX || 0);
      const startScroll = Number(el.dataset.startScroll || 0);
      const dx = e.clientX - startX;
      el.scrollLeft = startScroll - dx;
    }}
    onPointerUp={(e) => {
      const el = e.currentTarget;
      el.dataset.drag = '0';
      el.releasePointerCapture?.(e.pointerId);
      el.style.cursor = 'grab';
      el.style.userSelect = 'auto';
    }}
    onPointerLeave={(e) => {
      const el = e.currentTarget;
      el.dataset.drag = '0';
      el.style.cursor = 'grab';
      el.style.userSelect = 'auto';
    }}
  >
    {tiendas.map((tienda) => (
      <div key={tienda.id} style={{ scrollSnapAlign: 'start', justifySelf: 'center' }}>
        <div
          style={{
            position: 'relative',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.5rem',
            transition: 'all 0.3s ease',
            width: '100%',
            maxWidth: '160px'
          }}
          onMouseEnter={() => setHoveredStoreId(tienda.id)}
          onMouseLeave={() => setHoveredStoreId(null)}
        >
          <div
            onClick={() => onTiendaClick && onTiendaClick(tienda.id)}
            style={{
              width: '140px',
              height: '140px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: `2px solid ${
                tiendaActiva === tienda.id
                  ? 'var(--color-border-accent-gtk)'
                  : hoveredStoreId === tienda.id
                    ? 'var(--color-border-accent-gtk)'
                    : 'var(--color-border-primary)'
              }`,
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow:
                tiendaActiva === tienda.id
                  ? 'var(--glow-gtk-strong)'
                  : hoveredStoreId === tienda.id
                    ? 'var(--glow-gtk-medium)'
                    : isDark ? 'var(--shadow-gtk-md)' : 'var(--shadow-gtk-sm)',
              transform:
                tiendaActiva === tienda.id
                  ? 'translateY(-8px) scale(1.08)'
                  : hoveredStoreId === tienda.id
                    ? 'translateY(-8px) scale(1.05)'
                    : 'translateY(0) scale(1)',
              transition: 'all 0.3s ease',
              background: isDark ? 'var(--color-bg-primary)' : 'var(--color-bg-primary)'
            }}
          >
            {tienda.logo || tienda.image || tienda.logo_url ? (
              <img
                src={selectBestImageUrl(tienda.logo || tienda.image || tienda.logo_url, 'thumb')}
                alt={tienda.nombre}
                style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center' }}
                draggable={false}
              />
            ) : (
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: isDark ? '#2d2d2d' : '#f0f0f0',
                  color: isDark ? '#d1d5db' : '#999',
                  fontSize: '2.5rem'
                }}
              >
                🏪
              </div>
            )}
          </div>

          <div
            style={{
              textAlign: 'center',
              color: isDark ? '#ffffff' : '#000000',
              fontSize: '0.8rem',
              fontWeight: '600',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              maxWidth: '140px',
              width: '100%'
            }}
          >
            {tienda.nombre}
          </div>
        </div>
      </div>
    ))}
  </div>
)}


      <style jsx>{`
        div[id="stores-carousel"] {
          -ms-overflow-style: none;
        }
        div[id="stores-carousel"]::-webkit-scrollbar {
          display: none;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(-50%) translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateX(-50%) translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
