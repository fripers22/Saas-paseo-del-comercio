import filtrosData from '../../shared/data/Filtro/index';
import { useState, useEffect } from 'react';

export default function FilterSidebar({
  filtrosActivos,
  rangoPrecio,
  busquedaProducto,
  isDark,
  onFiltroChange,
  onRangoPrecioChange,
  onBusquedaChange,
  onLimpiarFiltros,
  productos = []
}) {
  const [expandedSections, setExpandedSections] = useState({
    busqueda: false,
    precio: false,
    categorias: false,
    rating: false
  });
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  return (
    <aside style={{ 
      background: isDark ? '#0f0f0f' : '#ffffff', 
      padding: isMobile ? '0.6rem' : '1.2rem', 
      borderRadius: isMobile ? '12px' : '16px', 
      boxShadow: isDark 
        ? '0 8px 24px rgba(0,0,0,0.5)' 
        : '0 4px 12px rgba(0,0,0,0.06)',
      color: isDark ? '#e5e7eb' : '#1a1a1a',
      height: isMobile ? 'auto' : 'fit-content',
      position: isMobile ? 'relative' : 'sticky',
      top: isMobile ? 'auto' : '60px',
      border: `1px solid ${isDark ? '#404040' : '#e5e5e5'}`,
      transition: 'all 0.3s ease'
    }}>
      <h2 style={{ 
        color: isDark ? '#ffffff' : '#000000', 
        marginBottom: isMobile ? '1rem' : '1.5rem',
        fontSize: isMobile ? '1rem' : '1.3rem',
        fontWeight: '700',
        display: 'flex',
        alignItems: 'center',
        gap: '0.5rem'
      }}>
        🔍 Filtrar
      </h2>
      
      {/* Búsqueda */}
      <div style={{ marginBottom: isMobile ? '0.8rem' : '1.5rem' }}>
        <div 
          onClick={() => toggleSection('busqueda')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            marginBottom: isMobile ? '0.6rem' : '1rem',
            padding: isMobile ? '0.6rem 0.5rem' : '0.75rem',
            background: isDark ? 'rgba(30, 30, 30, 0.8)' : 'rgba(249, 249, 249, 0.9)',
            borderRadius: '10px',
            transition: 'all 0.2s ease',
            border: `1px solid ${isDark ? '#404040' : '#e5e5e5'}`
          }}
        >
          <h3 style={{ 
            color: isDark ? '#ffffff' : '#000000', 
            fontSize: isMobile ? '0.9rem' : '0.95rem', 
            fontWeight: '700',
            margin: 0
          }}>
            🔎 Producto
          </h3>
          <span style={{
            color: '#d4af37',
            fontSize: '1.2rem',
            transform: expandedSections.busqueda ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 0.3s ease'
          }}>
            ▼
          </span>
        </div>
        
        {expandedSections.busqueda && (
          <input
            type="text"
            placeholder="Buscar producto..."
            value={busquedaProducto}
            onChange={(e) => onBusquedaChange(e.target.value)}
            style={{ 
              width: '100%',
              padding: isMobile ? '0.5rem 0.6rem' : '0.75rem', 
              border: `2px solid ${isDark ? '#2d2d2d' : '#e0e0e0'}`,
              borderRadius: '10px',
              background: isDark ? '#0f0f0f' : '#f8f8f8',
              color: isDark ? '#e5e7eb' : '#333',
              fontSize: isMobile ? '0.85rem' : '0.95rem',
              transition: 'all 0.2s ease',
              outline: 'none',
              boxSizing: 'border-box'
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#d4af37';
              e.target.style.boxShadow = '0 0 0 3px rgba(212,175,55,0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = isDark ? '#2d2d2d' : '#e0e0e0';
              e.target.style.boxShadow = 'none';
            }}
          />
        )}
      </div>
      
      {/* Rango de Precio */}
      <div style={{ marginBottom: isMobile ? '0.8rem' : '1.5rem' }}>
        <div 
          onClick={() => toggleSection('precio')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            marginBottom: '1rem',
            padding: '0.75rem',
            background: isDark ? 'rgba(30, 30, 30, 0.8)' : 'rgba(249, 249, 249, 0.9)',
            borderRadius: '10px',
            transition: 'all 0.2s ease',
            border: `1px solid ${isDark ? '#404040' : '#e5e5e5'}`
          }}
        >
          <h3 style={{ 
            color: isDark ? '#ffffff' : '#000000', 
            fontSize: '0.95rem', 
            fontWeight: '700',
            margin: 0
          }}>
            💰 Precio
          </h3>
          <span style={{
            color: '#d4af37',
            fontSize: '1.2rem',
            transform: expandedSections.precio ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 0.3s ease'
          }}>
            ▼
          </span>
        </div>

        {expandedSections.precio && (
          <>
            <div style={{ 
              background: isDark ? '#0f0f0f' : '#f8f8f8', 
              padding: '1rem',
              borderRadius: '10px',
              marginBottom: '1rem',
              border: `1px solid ${isDark ? '#2d2d2d' : '#e8e8e8'}`
            }}>
              <p style={{ color: '#d4af37', fontWeight: '700', marginBottom: '0.5rem', fontSize: '0.95rem' }}>
                ${rangoPrecio[0].toLocaleString('en-US')} - ${rangoPrecio[1].toLocaleString('en-US')}
              </p>
            </div>
            
            {/* Inputs numéricos */}
            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.75rem', color: isDark ? '#9ca3af' : '#666', display: 'block', marginBottom: '0.4rem', fontWeight: '600' }}>
                  Mín.
                </label>
                <input
                  type="number"
                  min="0"
                  max="10000000"
                  value={rangoPrecio[0]}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(Number(e.target.value), rangoPrecio[1]));
                    onRangoPrecioChange(val, rangoPrecio[1]);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: `2px solid ${isDark ? '#2d2d2d' : '#e0e0e0'}`,
                    borderRadius: '8px',
                    background: isDark ? '#0f0f0f' : '#f8f8f8',
                    color: isDark ? '#e5e7eb' : '#333',
                    fontSize: '0.9rem',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: '0.75rem', color: isDark ? '#9ca3af' : '#666', display: 'block', marginBottom: '0.4rem', fontWeight: '600' }}>
                  Máx.
                </label>
                <input
                  type="number"
                  min="0"
                  max="10000000"
                  value={rangoPrecio[1]}
                  onChange={(e) => {
                    const val = Math.max(rangoPrecio[0], Math.min(Number(e.target.value), 10000000));
                    onRangoPrecioChange(rangoPrecio[0], val);
                  }}
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    border: `2px solid ${isDark ? '#2d2d2d' : '#e0e0e0'}`,
                    borderRadius: '8px',
                    background: isDark ? '#0f0f0f' : '#f8f8f8',
                    color: isDark ? '#e5e7eb' : '#333',
                    fontSize: '0.9rem',
                    transition: 'all 0.2s ease',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Range Sliders */}
            <div style={{ position: 'relative', marginBottom: '0.5rem' }}>
              <style jsx>{`
                input[type='range'] {
                  -webkit-appearance: none;
                  appearance: none;
                  width: 100%;
                  height: 6px;
                  border-radius: 3px;
                  background: ${isDark ? '#2d2d2d' : '#e5e7eb'};
                  outline: none;
                  position: absolute;
                  top: 50%;
                  transform: translateY(-50%);
                }
                input[type='range']::-webkit-slider-thumb {
                  -webkit-appearance: none;
                  appearance: none;
                  width: 18px;
                  height: 18px;
                  border-radius: 50%;
                  background: #d4af37;
                  cursor: pointer;
                  border: 2px solid ${isDark ? '#1a1a1a' : '#ffffff'};
                  box-shadow: 0 2px 8px rgba(212,175,55,0.4);
                  transition: all 0.2s ease;
                }
                input[type='range']::-webkit-slider-thumb:hover {
                  transform: scale(1.2);
                  box-shadow: 0 4px 12px rgba(212,175,55,0.6);
                }
                input[type='range']::-moz-range-thumb {
                  width: 18px;
                  height: 18px;
                  border-radius: 50%;
                  background: #d4af37;
                  cursor: pointer;
                  border: 2px solid ${isDark ? '#1a1a1a' : '#ffffff'};
                  box-shadow: 0 2px 8px rgba(212,175,55,0.4);
                  transition: all 0.2s ease;
                }
              `}</style>
              <input
                type="range"
                min="0"
                max="10000000"
                value={rangoPrecio[0]}
                onChange={(e) => {
                  const val = Math.min(Number(e.target.value), rangoPrecio[1]);
                  onRangoPrecioChange(val, rangoPrecio[1]);
                }}
              />
              <input
                type="range"
                min="0"
                max="10000000"
                value={rangoPrecio[1]}
                onChange={(e) => {
                  const val = Math.max(rangoPrecio[0], Number(e.target.value));
                  onRangoPrecioChange(rangoPrecio[0], val);
                }}
              />
            </div>
          </>
        )}
      </div>
      
      {/* Categorías */}
      <div style={{ marginBottom: '2rem' }}>
        <div 
          onClick={() => toggleSection('categorias')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            marginBottom: '1rem',
            padding: '0.75rem',
            background: isDark ? 'rgba(30, 30, 30, 0.8)' : 'rgba(249, 249, 249, 0.9)',
            borderRadius: '10px',
            transition: 'all 0.2s ease',
            border: `1px solid ${isDark ? '#404040' : '#e5e5e5'}`
          }}
        >
          <h3 style={{ 
            color: isDark ? '#ffffff' : '#000000', 
            fontSize: '0.95rem', 
            fontWeight: '700',
            margin: 0
          }}>
            🏷️ Categorías
          </h3>
          <span style={{
            color: '#d4af37',
            fontSize: '1.2rem',
            transform: expandedSections.categorias ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 0.3s ease'
          }}>
            ▼
          </span>
        </div>

        {expandedSections.categorias && (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr',
            gap: isMobile ? '0.4rem' : '0.75rem'
          }}>
            {filtrosData.categorias.map(categoria => (
              <button
                key={categoria.id}
                onClick={() => onFiltroChange('categoria', 
                  filtrosActivos.categoria === categoria.valor ? '' : categoria.valor
                )}
                style={{ 
                  padding: isMobile ? '0.45rem 0.3rem' : '0.8rem',
                  height: isMobile ? '36px' : '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: filtrosActivos.categoria === categoria.valor 
                    ? '#d4af37' 
                    : isDark ? '#2a2a2a' : '#f5f5f5',
                  color: filtrosActivos.categoria === categoria.valor 
                    ? '#000000' 
                    : isDark ? '#ffffff' : '#1a1a1a',
                  border: `2px solid ${filtrosActivos.categoria === categoria.valor ? '#d4af37' : isDark ? '#505050' : '#d5d5d5'}`,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'all 0.25s ease',
                  fontSize: isMobile ? '0.7rem' : '0.85rem',
                  fontWeight: filtrosActivos.categoria === categoria.valor ? '700' : '600',
                  textAlign: 'center',
                  boxShadow: filtrosActivos.categoria === categoria.valor 
                    ? '0 4px 12px rgba(212,175,55,0.4)' 
                    : isDark ? '0 2px 4px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
                  transform: filtrosActivos.categoria === categoria.valor ? 'scale(1.02)' : 'scale(1)',
                  letterSpacing: '0.3px',
                  whiteSpace: 'nowrap'
                }}
                onMouseOver={(e) => {
                  if (filtrosActivos.categoria !== categoria.valor) {
                    e.currentTarget.style.background = isDark ? '#383838' : '#efefef';
                    e.currentTarget.style.transform = 'scale(1.05)';
                    e.currentTarget.style.borderColor = '#d4af37';
                    e.currentTarget.style.boxShadow = isDark 
                      ? '0 4px 12px rgba(0,0,0,0.4), 0 0 8px rgba(212,175,55,0.2)' 
                      : '0 4px 12px rgba(0,0,0,0.12), 0 0 8px rgba(212,175,55,0.15)';
                  }
                }}
                onMouseOut={(e) => {
                  if (filtrosActivos.categoria !== categoria.valor) {
                    e.currentTarget.style.background = isDark ? '#2a2a2a' : '#f5f5f5';
                    e.currentTarget.style.transform = 'scale(1)';
                    e.currentTarget.style.borderColor = isDark ? '#505050' : '#d5d5d5';
                    e.currentTarget.style.boxShadow = isDark ? '0 2px 4px rgba(0,0,0,0.3)' : '0 1px 3px rgba(0,0,0,0.1)';
                  }
                }}
              >
                {categoria.nombre}
              </button>
            ))}
          </div>
        )}
      </div>
      
      {/* Valoraciones - MEJORADO CON TEMAS */}
      <div style={{ marginBottom: '2rem' }}>
        <div 
          onClick={() => toggleSection('rating')}
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            marginBottom: '1rem',
            padding: '0.75rem',
            background: isDark ? 'rgba(15, 15, 15, 0.8)' : 'rgba(249, 249, 249, 0.9)',
            borderRadius: '10px',
            transition: 'all 0.2s ease',
            border: `1px solid ${isDark ? '#404040' : '#e0e0e0'}`
          }}
        >
          <h3 style={{ 
            color: isDark ? '#f3f4f6' : '#111111', 
            fontSize: '0.95rem', 
            fontWeight: '600',
            margin: 0,
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            ⭐ Valoración
          </h3>
          <span style={{
            color: '#d4af37',
            fontSize: '1.2rem',
            transform: expandedSections.rating ? 'rotate(0deg)' : 'rotate(-90deg)',
            transition: 'transform 0.3s ease'
          }}>
            ▼
          </span>
        </div>

        {expandedSections.rating && (
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: '1fr',
            gap: '0.85rem',
            padding: '0.5rem 0'
          }}>
            {[5, 4, 3, 2, 1].map((rating) => {
              // Lógica de rangos reales para ratings
              let productsWithRating = 0;
              
              if (rating === 5) {
                productsWithRating = productos.filter(p => (p.rating || 0) >= 4.5).length;
              } else if (rating === 4) {
                productsWithRating = productos.filter(p => (p.rating || 0) >= 3.5 && (p.rating || 0) < 4.5).length;
              } else if (rating === 3) {
                productsWithRating = productos.filter(p => (p.rating || 0) >= 2.5 && (p.rating || 0) < 3.5).length;
              } else if (rating === 2) {
                productsWithRating = productos.filter(p => (p.rating || 0) >= 1.5 && (p.rating || 0) < 2.5).length;
              } else if (rating === 1) {
                productsWithRating = productos.filter(p => (p.rating || 0) < 1.5).length;
              }
              
              const isSelected = (filtrosActivos.ratingMin || 0) === rating;
              
              // No deshabilitar los botones, solo mostrar información visual
              
              // Colores específicos para cada tema
              const bgSelected = isDark 
                ? 'linear-gradient(135deg, #d4af37 0%, #c19a1f 100%)'
                : 'linear-gradient(135deg, #d4af37 0%, #c19a1f 100%)';
              
              const bgUnselected = isDark
                ? '#1a1a1a'
                : '#ffffff';
              
              const borderSelected = '#d4af37';
              const borderUnselected = isDark ? '#404040' : '#d0d0d0';
              
              const shadowSelected = isDark
                ? '0 8px 24px rgba(212,175,55,0.4), inset 0 -2px 0 rgba(0,0,0,0.3)'
                : '0 8px 24px rgba(212,175,55,0.3), inset 0 -2px 0 rgba(0,0,0,0.1)';
              
              const shadowUnselected = isDark
                ? '0 2px 6px rgba(0,0,0,0.4)'
                : '0 2px 6px rgba(0,0,0,0.08)';
              
              const textColorSelected = '#000000';
              const textColorUnselected = isDark ? '#e5e7eb' : '#222222';
              
              const starColorFilled = isSelected ? '#000000' : '#d4af37';
              const starColorEmpty = isDark ? '#3a3a3a' : '#e0e0e0';
              
              return (
                <button
                  key={rating}
                  onClick={() => {
                    const ratingMinActual = filtrosActivos.ratingMin || 0;
                    const nuevoRating = ratingMinActual === rating ? 0 : rating;
                    onFiltroChange('ratingMin', nuevoRating);
                  }}
                  style={{ 
                    padding: '1.1rem 1.2rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: isSelected ? bgSelected : bgUnselected,
                    color: isSelected ? textColorSelected : textColorUnselected,
                    border: `2px solid ${isSelected ? borderSelected : borderUnselected}`,
                    borderRadius: '12px',
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    fontSize: '0.95rem',
                    fontWeight: isSelected ? '700' : '600',
                    textAlign: 'left',
                    boxShadow: isSelected ? shadowSelected : shadowUnselected,
                    transform: isSelected ? 'translateY(-3px)' : 'translateY(0)',
                    position: 'relative',
                    overflow: 'hidden'
                  }}
                  onMouseOver={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = isDark ? '#242424' : '#f9f9f9';
                      e.currentTarget.style.borderColor = '#d4af37';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = isDark 
                        ? '0 6px 16px rgba(0,0,0,0.4), 0 0 16px rgba(212,175,55,0.25)'
                        : '0 6px 16px rgba(0,0,0,0.12), 0 0 16px rgba(212,175,55,0.2)';
                    }
                  }}
                  onMouseOut={(e) => {
                    if (!isSelected) {
                      e.currentTarget.style.background = bgUnselected;
                      e.currentTarget.style.borderColor = borderUnselected;
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = shadowUnselected;
                    }
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                    {/* Estrellas con mejor visual */}
                    <div style={{
                      display: 'flex',
                      gap: '0.15rem',
                      fontSize: '1.15rem',
                      letterSpacing: '0.02rem'
                    }}>
                      {[...Array(rating)].map((_, i) => (
                        <span key={`full-${i}`} style={{
                          color: starColorFilled,
                          textShadow: isSelected 
                            ? 'none' 
                            : '0 1px 3px rgba(212,175,55,0.4)',
                          transition: 'all 0.2s ease'
                        }}>
                          ★
                        </span>
                      ))}
                      {[...Array(5 - rating)].map((_, i) => (
                        <span key={`empty-${i}`} style={{
                          color: starColorEmpty,
                          opacity: 0.5,
                          transition: 'all 0.2s ease'
                        }}>
                          ★
                        </span>
                      ))}
                    </div>
                    {/* Etiqueta descriptiva */}
                    <span style={{
                      fontSize: '0.75rem',
                      opacity: isSelected ? 1 : (isDark ? 0.65 : 0.7),
                      fontWeight: '500',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px'
                    }}>
                      {rating === 5 && 'Excelente'}
                      {rating === 4 && 'Muy Bueno'}
                      {rating === 3 && 'Bueno'}
                      {rating === 2 && 'Aceptable'}
                      {rating === 1 && 'Pobre'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
      
      {/* Botón Limpiar */}
      <button 
        onClick={onLimpiarFiltros}
        style={{
          width: '100%',
          padding: '0.85rem',
          background: '#d4af37',
          color: '#000000',
          border: 'none',
          borderRadius: '10px',
          cursor: 'pointer',
          fontSize: '0.95rem',
          fontWeight: '700',
          transition: 'all 0.2s ease',
          boxShadow: '0 4px 12px rgba(212,175,55,0.2)'
        }}
        onMouseOver={(e) => {
          e.target.style.background = '#c19a1f';
          e.target.style.transform = 'translateY(-2px)';
          e.target.style.boxShadow = '0 6px 20px rgba(212,175,55,0.3)';
        }}
        onMouseOut={(e) => {
          e.target.style.background = '#d4af37';
          e.target.style.transform = 'translateY(0)';
          e.target.style.boxShadow = '0 4px 12px rgba(212,175,55,0.2)';
        }}
      >
        ✨ Limpiar Filtros
      </button>
    </aside>
  );
}
