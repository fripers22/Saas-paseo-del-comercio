export default function ProductGrid({ productos, isDark, cargando, error }) {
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
        gridTemplateColumns: 'repeat(5, 1fr)', 
        gap: '1.5rem' 
      }}>
        {productos.map(producto => (
          <div key={producto.id} style={{ 
            background: isDark ? '#1a1a1a' : '#ffffff', 
            borderRadius: '12px', 
            padding: '1rem',
            boxShadow: isDark ? '0 4px 12px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.1)',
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
                  height: '120px', 
                  objectFit: 'cover',
                  borderRadius: '8px',
                  marginBottom: '0.75rem'
                }}
              />
            )}
            <h3 style={{ marginBottom: '0.5rem', color: isDark ? '#f3f4f6' : '#111', fontSize: '0.95rem', fontWeight: '600', lineHeight: '1.2' }}>
              {producto.nombre}
            </h3>
            <p style={{ color: isDark ? '#9ca3af' : '#666', fontSize: '0.8rem', marginBottom: '0.75rem', minHeight: '1.8rem', flex: '1' }}>
              {producto.descripcion}
            </p>
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              gap: '0.75rem',
              paddingTop: '0.75rem',
              borderTop: `1px solid ${isDark ? '#2d2d2d' : '#e8e8e8'}`
            }}>
              <span style={{ fontWeight: '700', color: '#d4af37', fontSize: '1rem', whiteSpace: 'nowrap' }}>
                ${producto.precio.toLocaleString('en-US')}
              </span>
              <button 
                onClick={() => alert(`Agregado: ${producto.nombre}`)}
                style={{
                  padding: '0.5rem 0.75rem',
                  background: '#d4af37',
                  color: '#000000',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontWeight: '600',
                  fontSize: '1rem',
                  minWidth: '40px',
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
