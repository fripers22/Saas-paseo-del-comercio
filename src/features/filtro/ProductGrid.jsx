export default function ProductGrid({ productos, isDark, cargando, error }) {
  // Calcular columnas responsive
  const getGridColumns = () => {
    if (typeof window === 'undefined') return 5;
    if (window.innerWidth > 1400) return 5;
    if (window.innerWidth > 1024) return 4;
    if (window.innerWidth > 768) return 3;
    if (window.innerWidth > 500) return 2;
    return 1;
  };

  const columnas = getGridColumns();

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: '2rem' }}>
        <p style={{ color: isDark ? '#d1d5db' : '#666' }}>Cargando productos...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        background: isDark ? '#7f1d1d' : '#fee2e2', 
        color: isDark ? '#fecaca' : '#991b1b', 
        padding: '1rem', 
        borderRadius: '8px',
        marginBottom: '2rem'
      }}>
        ⚠️ {error}
      </div>
    );
  }

  return (
    <div>
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: `repeat(${columnas}, 1fr)`,
        gap: window.innerWidth > 1024 ? '1.5rem' : window.innerWidth > 768 ? '1.2rem' : window.innerWidth > 500 ? '0.8rem' : '0.6rem'
      }}>
        {productos.map(producto => (
          <div key={producto.id} style={{ 
            background: isDark ? '#1a1a1a' : '#ffffff', 
            borderRadius: '12px', 
            padding: window.innerWidth > 768 ? '1rem' : window.innerWidth > 500 ? '0.75rem' : '0.6rem',
            boxShadow: isDark ? '0 2px 8px rgba(0,0,0,0.4)' : '0 2px 8px rgba(0,0,0,0.08)',
            transition: 'all 0.2s ease',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = isDark ? '0 8px 20px rgba(0,0,0,0.6)' : '0 8px 20px rgba(0,0,0,0.15)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = isDark ? '0 4px 12px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.1)';
          }}
          >
            {producto.imagen && (
              <img 
                src={producto.imagen} 
                alt={producto.nombre}
                style={{ 
                  width: '100%', 
                  height: window.innerWidth > 1024 ? '120px' : window.innerWidth > 768 ? '100px' : window.innerWidth > 500 ? '85px' : '70px',
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginBottom: window.innerWidth > 768 ? '0.75rem' : window.innerWidth > 500 ? '0.5rem' : '0.4rem'
                }}
              />
            )}
            <h3 style={{ 
              marginBottom: '0.5rem', 
              color: isDark ? '#f3f4f6' : '#111', 
              fontSize: window.innerWidth > 768 ? '0.95rem' : '0.85rem', 
              fontWeight: '600', 
              lineHeight: '1.2' 
            }}>
              {producto.nombre}
            </h3>
            <p style={{ 
              color: isDark ? '#9ca3af' : '#666', 
              fontSize: window.innerWidth > 768 ? '0.8rem' : '0.75rem', 
              marginBottom: window.innerWidth > 768 ? '0.75rem' : '0.5rem', 
              minHeight: window.innerWidth > 768 ? '1.8rem' : 'auto', 
              flex: '1',
              display: window.innerWidth > 768 ? 'block' : 'none'
            }}>
              {producto.descripcion}
            </p>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              gap: window.innerWidth > 768 ? '0.75rem' : '0.5rem',
              paddingTop: window.innerWidth > 768 ? '0.75rem' : '0.5rem',
              borderTop: `1px solid ${isDark ? '#2d2d2d' : '#e8e8e8'}`
            }}>
              <span style={{ 
                fontWeight: '700', 
                color: '#d4af37', 
                fontSize: window.innerWidth > 1024 ? '1rem' : window.innerWidth > 768 ? '0.95rem' : window.innerWidth > 500 ? '0.85rem' : '0.8rem', 
                whiteSpace: 'nowrap' 
              }}>
                ${producto.precio.toLocaleString('en-US')}
              </span>
              <button 
                onClick={() => alert(`Agregado: ${producto.nombre}`)}
                style={{
                  padding: window.innerWidth > 768 ? '0.5rem 0.75rem' : '0.4rem 0.5rem',
                  background: '#d4af37',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontWeight: '600',
                  fontSize: window.innerWidth > 768 ? '1rem' : '0.9rem',
                  minWidth: '35px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                onMouseOver={(e) => e.target.style.background = '#c19a1f'}
                onMouseOut={(e) => e.target.style.background = '#d4af37'}
              >
                🛒
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
