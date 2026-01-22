import { useState, useEffect } from 'react';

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
                background: '#d4af37',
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

                {/* Nombre de la tienda */}
                <div
                  style={{
                    textAlign: 'center',
                    color: isDark ? '#ffffff' : '#000000',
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
                background: '#d4af37',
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
      )}

      {/* MOBILE - GRID 2x2 CON PAGINACIÓN */}
      {isMobile && (
        <div style={{ width: '100%' }}>
          {/* Grid 2x2 */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, 1fr)',
              gap: '1rem',
              padding: '1rem',
              justifyItems: 'center',
              alignItems: 'start'
            }}
          >
            {tiendasPaginadas.map(tienda => (
              <div
                key={tienda.id}
                style={{
                  position: 'relative',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.3s ease',
                  width: '100%',
                  maxWidth: '140px'
                }}
                onMouseEnter={() => setHoveredStoreId(tienda.id)}
                onMouseLeave={() => setHoveredStoreId(null)}
              >
                {/* Logo Container - CIRCULAR */}
                <div
                  onClick={() => onTiendaClick && onTiendaClick(tienda.id)}
                  style={{
                    width: '140px',
                    height: '140px',
                    borderRadius: '50%',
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
                        fontSize: '2.5rem'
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
            ))}
          </div>

          {/* Paginación */}
          {totalPaginas > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '1rem 0',
                marginTop: '0.5rem'
              }}
            >
              {/* Botón anterior */}
              <button
                onClick={() => irAPagina(paginaActual - 1)}
                disabled={paginaActual === 0}
                style={{
                  background: paginaActual === 0 ? '#cccccc' : '#d4af37',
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
                      background: paginaActual === i ? '#d4af37' : isDark ? '#555' : '#ccc',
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
                  background: paginaActual === totalPaginas - 1 ? '#cccccc' : '#d4af37',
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
