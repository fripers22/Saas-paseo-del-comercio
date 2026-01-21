import { useState, useEffect } from 'react';

export default function StoresCarousel({ tiendas, isDark, onTiendaClick, tiendaActiva, screenWidth = 0 }) {
  const [scrollPosition, setScrollPosition] = useState(0);
  const [hoveredStoreId, setHoveredStoreId] = useState(null);
  const [logoSize, setLogoSize] = useState(100);
  const [showButtons, setShowButtons] = useState(true);

  useEffect(() => {
    const w = screenWidth || (typeof window !== 'undefined' ? window.innerWidth : 1024);
    
    if (w < 500) setLogoSize(55);
    else if (w < 768) setLogoSize(70);
    else setLogoSize(100);
    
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

  if (!tiendas || tiendas.length === 0) {
    return null;
  }

  return (
    <div style={{ position: 'relative', margin: '0 0' }}>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Botón izquierda */}
        {showButtons && w > 768 && (
          <button
            onClick={() => scroll('left')}
            style={{
              position: 'absolute',
              left: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 20,
              background: '#d4af37',
              border: 'none',
              borderRadius: '50%',
              width: w > 768 ? '40px' : '35px',
              height: w > 768 ? '40px' : '35px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: w > 768 ? '1.2rem' : '1rem',
              fontWeight: 'bold',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(212,175,55,0.3)'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#c19a1f';
              e.target.style.transform = 'translateY(-50%) scale(1.1)';
            }}
            onMouseOut={(e) => {
              e.target.style.background = '#d4af37';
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
            flexWrap: w <= 768 ? 'wrap' : 'nowrap',
            gap: w > 768 ? '1rem' : w > 500 ? '0.6rem' : '0.5rem',
            overflowX: w <= 768 ? 'visible' : 'auto',
            scrollBehavior: 'smooth',
            padding: '0.5rem 0',
            scrollbarWidth: 'none',
            justifyContent: w <= 768 ? 'flex-start' : 'center',
            alignItems: 'center',
            margin: '0 auto'
          }}
        >
          {tiendas.map(tienda => (
            <div
              key={tienda.id}
              style={{
                flex: w <= 768 ? `0 0 calc(25% - ${w > 500 ? '0.45rem' : '0.375rem'})` : `0 0 ${logoSize}px`,
                height: `${logoSize}px`,
                position: 'relative',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={() => setHoveredStoreId(tienda.id)}
              onMouseLeave={() => setHoveredStoreId(null)}
            >
              {/* Logo Container */}
              <div
                onClick={() => onTiendaClick && onTiendaClick(tienda.id)}
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '16px',
                  overflow: 'hidden',
                  background: isDark ? '#1a1a1a' : '#ffffff',
                  border: `2px solid ${
                    tiendaActiva === tienda.id 
                      ? '#d4af37' 
                      : hoveredStoreId === tienda.id 
                        ? '#d4af37' 
                        : isDark 
                          ? '#2d2d2d' 
                          : '#e0e0e0'
                  }`,
                  padding: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: tiendaActiva === tienda.id
                    ? isDark ? '0 8px 32px rgba(212,175,55,0.4)' : '0 8px 32px rgba(212,175,55,0.25)'
                    : hoveredStoreId === tienda.id 
                      ? isDark ? '0 8px 24px rgba(212,175,55,0.25)' : '0 8px 24px rgba(212,175,55,0.15)'
                      : isDark ? '0 4px 12px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.1)',
                  transform: tiendaActiva === tienda.id 
                    ? 'translateY(-8px) scale(1.08)'
                    : hoveredStoreId === tienda.id ? 'translateY(-8px) scale(1.05)' : 'translateY(0) scale(1)',
                  transition: 'all 0.3s ease',
                  background: tiendaActiva === tienda.id 
                    ? isDark ? 'linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%)' : 'linear-gradient(135deg, #f9f6f0 0%, #f0ebe0 100%)'
                    : isDark ? '#1a1a1a' : '#ffffff'
                }}
              >
                {tienda.logo || tienda.image || tienda.logo_url ? (
                  <img
                    src={tienda.logo || tienda.image || tienda.logo_url}
                    alt={tienda.nombre}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center'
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

              {/* Tooltip - Nombre de la tienda */}
              {hoveredStoreId === tienda.id && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '-45px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: '#d4af37',
                    color: '#000000',
                    padding: '0.5rem 1rem',
                    borderRadius: '8px',
                    fontSize: '0.85rem',
                    fontWeight: '600',
                    whiteSpace: 'nowrap',
                    zIndex: 30,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                    animation: 'fadeIn 0.2s ease'
                  }}
                >
                  {tienda.nombre}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Botón derecha */}
        {showButtons && w > 768 && (
          <button
            onClick={() => scroll('right')}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              zIndex: 20,
              background: '#d4af37',
              border: 'none',
              borderRadius: '50%',
              width: w > 768 ? '40px' : '35px',
              height: w > 768 ? '40px' : '35px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: w > 768 ? '1.2rem' : '1rem',
              fontWeight: 'bold',
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(212,175,55,0.3)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = '#c19a1f';
            e.target.style.transform = 'translateY(-50%) scale(1.1)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = '#d4af37';
            e.target.style.transform = 'translateY(-50%)';
          }}
        >
          ▶
        </button>
        )}
      </div>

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
