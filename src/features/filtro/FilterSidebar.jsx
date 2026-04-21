import { getFiltroData } from './viewmodel/filtro-data.contract';
import { useState, useEffect } from 'react';
import styled from '@emotion/styled';

const filtrosData = getFiltroData();

/* ============================================
   COMPONENTES ESTILIZADOS CON EMOTION - GTK DESIGN SYSTEM
   ============================================ */

const FilterSidebarContainer = styled.aside(({ isMobile }) => ({
  width: '100%',
  backgroundColor: 'var(--color-bg-secondary)',
  border: '1px solid var(--color-border-primary)',
  borderRadius: isMobile ? '0' : 'var(--radius-lg)',
  padding: isMobile ? '12px' : 'var(--space-5)',
  boxShadow: 'var(--shadow-gtk-sm)',
  color: 'var(--color-text-primary)',
  height: isMobile ? 'auto' : 'fit-content',
  position: isMobile ? 'relative' : 'sticky',
  top: isMobile ? 'auto' : '60px',
  transition: 'all 0.3s ease',
}));

const FilterHeader = styled.h2(({ isMobile }) => ({
  color: 'var(--color-text-primary)',
  marginBottom: isMobile ? 'var(--space-4)' : 'var(--space-5)',
  fontSize: isMobile ? 'var(--font-size-base)' : 'var(--font-size-lg)',
  fontWeight: 'var(--font-weight-bold)',
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
}));

const SectionContainer = styled.div(({ isMobile }) => ({
  marginBottom: isMobile ? 'var(--space-3)' : 'var(--space-5)',
}));

const SectionToggle = styled.div(({ isDark }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  cursor: 'pointer',
  marginBottom: 'var(--space-4)',
  padding: 'var(--space-3)',
  backgroundColor: isDark ? 'rgba(30, 30, 30, 0.8)' : 'rgba(249, 249, 249, 0.9)',
  borderRadius: 'var(--radius-md)',
  transition: 'all 0.2s ease',
  border: `1px solid ${isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)'}`,
  
  '&:hover': {
    borderColor: 'var(--color-border-accent-gtk-dark)',
    backgroundColor: isDark ? 'rgba(212, 175, 55, 0.15)' : 'rgba(212, 175, 55, 0.1)',
    boxShadow: 'var(--glow-gtk-light)',
  },
}));

const SectionTitle = styled.h3(({ isMobile }) => ({
  color: 'var(--color-text-primary)',
  fontSize: isMobile ? 'var(--font-size-sm)' : 'var(--font-size-base)',
  fontWeight: 'var(--font-weight-bold)',
  margin: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 'var(--space-2)',
}));

const ToggleIcon = styled.span(({ isExpanded }) => ({
  color: 'var(--color-accent-primary)',
  fontSize: '1.2rem',
  transform: isExpanded ? 'rotate(0deg)' : 'rotate(-90deg)',
  transition: 'transform 0.3s ease',
}));

const SearchInput = styled.input(({ isDark, isMobile }) => ({
  width: '100%',
  padding: isMobile ? 'var(--space-2) var(--space-3)' : 'var(--space-3) var(--space-4)',
  border: `2px solid ${isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)'}`,
  borderRadius: 'var(--radius-md)',
  backgroundColor: isDark ? 'var(--color-bg-tertiary)' : 'var(--color-bg-primary)',
  color: 'var(--color-text-primary)',
  fontSize: isMobile ? 'var(--font-size-sm)' : 'var(--font-size-base)',
  transition: 'all 0.2s ease',
  outline: 'none',
  boxSizing: 'border-box',
  
  '&:focus': {
    borderColor: 'var(--input-focus-gtk-border)',
    boxShadow: 'var(--input-focus-gtk-shadow)',
  },
  
  '&::placeholder': {
    color: 'var(--color-text-muted)',
  },
}));

const PriceDisplay = styled.div(({ isDark }) => ({
  backgroundColor: isDark ? 'var(--color-bg-tertiary)' : 'var(--color-bg-secondary)',
  padding: 'var(--space-4)',
  borderRadius: 'var(--radius-md)',
  marginBottom: 'var(--space-4)',
  border: `1px solid ${isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)'}`,
}));

const PriceValue = styled.p({
  color: 'var(--color-accent-primary)',
  fontWeight: 'var(--font-weight-bold)',
  marginBottom: 'var(--space-2)',
  fontSize: 'var(--font-size-base)',
});

const PriceInputsContainer = styled.div({
  display: 'flex',
  gap: 'var(--space-2)',
  marginBottom: 'var(--space-4)',
});

const PriceInputWrapper = styled.div({
  flex: 1,
});

const PriceLabel = styled.label(({ isDark }) => ({
  fontSize: 'var(--font-size-xs)',
  color: isDark ? 'var(--color-text-muted)' : 'var(--color-text-secondary)',
  display: 'block',
  marginBottom: 'var(--space-1)',
  fontWeight: 'var(--font-weight-semibold)',
}));

const PriceInput = styled.input(({ isDark }) => ({
  width: '100%',
  padding: 'var(--space-2)',
  border: `2px solid ${isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)'}`,
  borderRadius: 'var(--radius-sm)',
  backgroundColor: isDark ? 'var(--color-bg-tertiary)' : 'var(--color-bg-primary)',
  color: 'var(--color-text-primary)',
  fontSize: 'var(--font-size-sm)',
  transition: 'all 0.2s ease',
  boxSizing: 'border-box',
  
  '&:focus': {
    borderColor: 'var(--input-focus-gtk-border)',
    boxShadow: 'var(--input-focus-gtk-shadow)',
  },
}));

const SliderContainer = styled.div({
  position: 'relative',
  marginBottom: 'var(--space-2)',
});

const RangeSlider = styled.input(({ isDark }) => ({
  WebkitAppearance: 'none',
  appearance: 'none',
  width: '100%',
  height: '6px',
  borderRadius: '3px',
  background: isDark ? 'var(--slider-track-gtk)' : 'var(--slider-track-gtk)',
  outline: 'none',
  position: 'absolute',
  top: '50%',
  transform: 'translateY(-50%)',
  
  '&::-webkit-slider-thumb': {
    WebkitAppearance: 'none',
    appearance: 'none',
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    background: 'var(--slider-thumb-gtk)',
    cursor: 'pointer',
    border: `2px solid var(--bg-primary)`,
    boxShadow: 'var(--shadow-gtk-sm)',
    transition: 'all 0.2s ease',
  },
  
  '&::-webkit-slider-thumb:hover': {
    background: 'var(--slider-thumb-hover-gtk)',
    transform: 'scale(1.2)',
  },
  
  '&::-moz-range-thumb': {
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    background: 'var(--slider-thumb-gtk)',
    cursor: 'pointer',
    border: `2px solid var(--bg-primary)`,
    boxShadow: 'var(--shadow-gtk-sm)',
    transition: 'all 0.2s ease',
  },
  
  '&::-moz-range-thumb:hover': {
    background: 'var(--slider-thumb-hover-gtk)',
    transform: 'scale(1.2)',
  },
}));

const CategoriesGrid = styled.div(({ isMobile }) => ({
  display: 'grid',
  gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr',
  gap: isMobile ? 'var(--space-2)' : 'var(--space-3)',
}));

const CategoryButton = styled.button(({ isSelected, isDark, isMobile }) => ({
  padding: isMobile ? 'var(--space-1) var(--space-2)' : 'var(--space-2) var(--space-3)',
  height: isMobile ? '36px' : '44px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: isSelected 
    ? 'var(--color-accent-primary)' 
    : isDark ? 'var(--color-bg-tertiary)' : 'var(--color-bg-secondary)',
  color: isSelected 
    ? 'var(--color-text-inverse)' 
    : isDark ? 'var(--color-text-primary)' : 'var(--color-text-primary)',
  border: `2px solid ${isSelected ? 'var(--color-accent-primary)' : isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)'}`,
  borderRadius: 'var(--radius-md)',
  cursor: 'pointer',
  transition: 'all 0.25s ease',
  fontSize: isMobile ? 'var(--font-size-xs)' : 'var(--font-size-sm)',
  fontWeight: isSelected ? 'var(--font-weight-bold)' : 'var(--font-weight-semibold)',
  textAlign: 'center',
  boxShadow: isSelected 
    ? 'var(--glow-gtk-medium)' 
    : isDark ? 'var(--shadow-gtk-sm)' : '0 4px 12px rgba(212, 175, 55, 0.25)',
  transform: isSelected ? 'scale(1.02)' : 'scale(1)',
  letterSpacing: '0.3px',
  whiteSpace: 'nowrap',
  
  '&:hover': {
    backgroundColor: isSelected 
      ? 'var(--color-accent-primary-dark)' 
      : isDark ? 'var(--color-bg-secondary)' : 'var(--color-bg-primary)',
    borderColor: 'var(--color-accent-primary)',
    transform: 'scale(1.05)',
    boxShadow: isDark 
      ? '0 4px 12px rgba(0,0,0,0.4), var(--glow-gtk-light)' 
      : '0 4px 12px rgba(0,0,0,0.12), var(--glow-gtk-light)',
  },
}));

const RatingsGrid = styled.div({
  display: 'grid',
  gridTemplateColumns: '1fr',
  gap: 'var(--space-3)',
  padding: 'var(--space-2) 0',
});

const RatingButton = styled.button(({ isSelected, isDark }) => {
  const bgSelected = isDark 
    ? 'linear-gradient(135deg, var(--color-accent-primary) 0%, var(--color-accent-primary-dark) 100%)'
    : 'linear-gradient(135deg, var(--color-accent-primary) 0%, var(--color-accent-primary-dark) 100%)';
  
  const bgUnselected = isDark ? 'var(--color-bg-tertiary)' : 'var(--color-bg-primary)';
  const borderSelected = 'var(--color-accent-primary)';
  const borderUnselected = isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)';
  const shadowSelected = isDark
    ? 'var(--glow-gtk-strong), inset 0 -2px 0 rgba(0,0,0,0.3)'
    : 'var(--glow-gtk-medium), inset 0 -2px 0 rgba(0,0,0,0.1)';
  const shadowUnselected = isDark ? 'var(--shadow-gtk-sm)' : 'var(--shadow-gtk-sm)';
  const textColorSelected = 'var(--color-text-inverse)';
  const textColorUnselected = isDark ? 'var(--color-text-primary)' : 'var(--color-text-primary)';
  const starColorFilled = isSelected ? 'var(--color-text-inverse)' : 'var(--color-accent-primary)';
  const starColorEmpty = isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)';
  
  return {
    padding: 'var(--space-3) var(--space-4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    background: isSelected ? bgSelected : bgUnselected,
    color: isSelected ? textColorSelected : textColorUnselected,
    border: `2px solid ${isSelected ? borderSelected : borderUnselected}`,
    borderRadius: 'var(--radius-md)',
    cursor: 'pointer',
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    fontSize: 'var(--font-size-sm)',
    fontWeight: isSelected ? 'var(--font-weight-bold)' : 'var(--font-weight-semibold)',
    textAlign: 'left',
    boxShadow: isSelected ? shadowSelected : shadowUnselected,
    transform: isSelected ? 'translateY(-3px)' : 'translateY(0)',
    position: 'relative',
    overflow: 'hidden',
    
    '&:hover': {
      backgroundColor: isDark ? 'var(--color-bg-secondary)' : 'var(--color-bg-secondary)',
      borderColor: 'var(--color-accent-primary)',
      transform: 'translateY(-2px)',
      boxShadow: isDark 
        ? '0 6px 16px rgba(0,0,0,0.4), var(--glow-gtk-medium)'
        : '0 6px 16px rgba(0,0,0,0.12), var(--glow-gtk-medium)',
    },
  };
});

const StarsContainer = styled.div({
  display: 'flex',
  gap: '0.15rem',
  fontSize: '1.15rem',
  letterSpacing: '0.02rem',
});

const StarFull = styled.span(({ isSelected }) => ({
  color: isSelected ? 'var(--color-text-inverse)' : 'var(--color-accent-primary)',
  textShadow: isSelected ? 'none' : '0 1px 3px rgba(212, 175, 55, 0.5)',
  transition: 'all 0.2s ease',
}));

const StarEmpty = styled.span(({ isDark }) => ({
  color: isDark ? 'var(--color-border-secondary)' : 'var(--color-border-primary)',
  opacity: 0.5,
  transition: 'all 0.2s ease',
}));

const RatingLabel = styled.span(({ isSelected, isDark }) => ({
  fontSize: 'var(--font-size-xs)',
  opacity: isSelected ? 1 : (isDark ? 0.65 : 0.7),
  fontWeight: 'var(--font-weight-medium)',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
}));

const ClearButton = styled.button({
  width: '100%',
  padding: 'var(--space-3) var(--space-4)',
  backgroundColor: 'var(--btn-gtk-primary-bg)',
  color: 'var(--btn-gtk-primary-text)',
  border: 'none',
  borderRadius: 'var(--radius-md)',
  cursor: 'pointer',
  fontSize: 'var(--font-size-base)',
  fontWeight: 'var(--font-weight-bold)',
  transition: 'all 0.2s ease',
  boxShadow: 'var(--btn-gtk-primary-shadow)',
  
  '&:hover': {
    backgroundColor: 'var(--btn-gtk-primary-hover)',
    transform: 'translateY(-2px)',
    boxShadow: 'var(--glow-gtk-medium)',
  },
});

/* ============================================
   COMPONENTE PRINCIPAL - FilterSidebar
   ============================================ */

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

  // Función para calcular productos por rating
  const getProductsWithRating = (rating) => {
    if (rating === 5) {
      return productos.filter(p => (p.rating || 0) >= 4.5).length;
    } else if (rating === 4) {
      return productos.filter(p => (p.rating || 0) >= 3.5 && (p.rating || 0) < 4.5).length;
    } else if (rating === 3) {
      return productos.filter(p => (p.rating || 0) >= 2.5 && (p.rating || 0) < 3.5).length;
    } else if (rating === 2) {
      return productos.filter(p => (p.rating || 0) >= 1.5 && (p.rating || 0) < 2.5).length;
    } else if (rating === 1) {
      return productos.filter(p => (p.rating || 0) < 1.5).length;
    }
    return 0;
  };

  return (
    <FilterSidebarContainer isMobile={isMobile}>
      <FilterHeader isMobile={isMobile}>
        🔍 Filtrar
      </FilterHeader>
      
      {/* Búsqueda */}
      <SectionContainer isMobile={isMobile}>
        <SectionToggle 
          isDark={isDark}
          onClick={() => toggleSection('busqueda')}
        >
          <SectionTitle isMobile={isMobile}>
            🔎 Producto
          </SectionTitle>
          <ToggleIcon isExpanded={expandedSections.busqueda}>
            ▼
          </ToggleIcon>
        </SectionToggle>
        
        {expandedSections.busqueda && (
          <SearchInput
            type="text"
            placeholder="Buscar producto..."
            value={busquedaProducto}
            onChange={(e) => onBusquedaChange(e.target.value)}
            isDark={isDark}
            isMobile={isMobile}
          />
        )}
      </SectionContainer>
      
      {/* Rango de Precio */}
      <SectionContainer isMobile={isMobile}>
        <SectionToggle 
          isDark={isDark}
          onClick={() => toggleSection('precio')}
        >
          <SectionTitle isMobile={isMobile}>
            💰 Precio
          </SectionTitle>
          <ToggleIcon isExpanded={expandedSections.precio}>
            ▼
          </ToggleIcon>
        </SectionToggle>

        {expandedSections.precio && (
          <>
            <PriceDisplay isDark={isDark}>
              <PriceValue>
                ${rangoPrecio[0].toLocaleString('en-US')} - ${rangoPrecio[1].toLocaleString('en-US')}
              </PriceValue>
            </PriceDisplay>
            
            {/* Inputs numéricos */}
            <PriceInputsContainer>
              <PriceInputWrapper>
                <PriceLabel isDark={isDark}>
                  Mín.
                </PriceLabel>
                <PriceInput
                  type="number"
                  min="0"
                  max="10000000"
                  value={rangoPrecio[0]}
                  onChange={(e) => {
                    const val = Math.max(0, Math.min(Number(e.target.value), rangoPrecio[1]));
                    onRangoPrecioChange(val, rangoPrecio[1]);
                  }}
                  isDark={isDark}
                />
              </PriceInputWrapper>
              <PriceInputWrapper>
                <PriceLabel isDark={isDark}>
                  Máx.
                </PriceLabel>
                <PriceInput
                  type="number"
                  min="0"
                  max="10000000"
                  value={rangoPrecio[1]}
                  onChange={(e) => {
                    const val = Math.max(rangoPrecio[0], Math.min(Number(e.target.value), 10000000));
                    onRangoPrecioChange(rangoPrecio[0], val);
                  }}
                  isDark={isDark}
                />
              </PriceInputWrapper>
            </PriceInputsContainer>

            {/* Range Sliders */}
            <SliderContainer>
              <RangeSlider
                type="range"
                min="0"
                max="10000000"
                value={rangoPrecio[0]}
                onChange={(e) => {
                  const val = Math.min(Number(e.target.value), rangoPrecio[1]);
                  onRangoPrecioChange(val, rangoPrecio[1]);
                }}
                isDark={isDark}
              />
              <RangeSlider
                type="range"
                min="0"
                max="10000000"
                value={rangoPrecio[1]}
                onChange={(e) => {
                  const val = Math.max(rangoPrecio[0], Number(e.target.value));
                  onRangoPrecioChange(rangoPrecio[0], val);
                }}
                isDark={isDark}
              />
            </SliderContainer>
          </>
        )}
      </SectionContainer>
      
      {/* Categorías */}
      <SectionContainer isMobile={isMobile}>
        <SectionToggle 
          isDark={isDark}
          onClick={() => toggleSection('categorias')}
        >
          <SectionTitle isMobile={isMobile}>
            🏷️ Categorías
          </SectionTitle>
          <ToggleIcon isExpanded={expandedSections.categorias}>
            ▼
          </ToggleIcon>
        </SectionToggle>

        {expandedSections.categorias && (
          <CategoriesGrid isMobile={isMobile}>
            {filtrosData.categorias.map(categoria => {
              const isSelected = filtrosActivos.categoria === categoria.valor;
              return (
                <CategoryButton
                  key={categoria.id}
                  onClick={() => onFiltroChange('categoria', 
                    isSelected ? '' : categoria.valor
                  )}
                  isSelected={isSelected}
                  isDark={isDark}
                  isMobile={isMobile}
                >
                  {categoria.nombre}
                </CategoryButton>
              );
            })}
          </CategoriesGrid>
        )}
      </SectionContainer>
      
      {/* Valoraciones */}
      <SectionContainer isMobile={isMobile}>
        <SectionToggle 
          isDark={isDark}
          onClick={() => toggleSection('rating')}
        >
          <SectionTitle isMobile={isMobile}>
            ⭐ Valoración
          </SectionTitle>
          <ToggleIcon isExpanded={expandedSections.rating}>
            ▼
          </ToggleIcon>
        </SectionToggle>

        {expandedSections.rating && (
          <RatingsGrid>
            {[5, 4, 3, 2, 1].map((rating) => {
              const isSelected = (filtrosActivos.ratingMin || 0) === rating;
              
              return (
                <RatingButton
                  key={rating}
                  onClick={() => {
                    const ratingMinActual = filtrosActivos.ratingMin || 0;
                    const nuevoRating = ratingMinActual === rating ? 0 : rating;
                    onFiltroChange('ratingMin', nuevoRating);
                  }}
                  isSelected={isSelected}
                  isDark={isDark}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', flex: 1 }}>
                    {/* Estrellas */}
                    <StarsContainer>
                      {[...Array(rating)].map((_, i) => (
                        <StarFull key={`full-${i}`} isSelected={isSelected}>
                          ★
                        </StarFull>
                      ))}
                      {[...Array(5 - rating)].map((_, i) => (
                        <StarEmpty key={`empty-${i}`} isDark={isDark}>
                          ★
                        </StarEmpty>
                      ))}
                    </StarsContainer>
                    
                    {/* Etiqueta descriptiva */}
                    <RatingLabel isSelected={isSelected} isDark={isDark}>
                      {rating === 5 && 'Excelente'}
                      {rating === 4 && 'Muy Bueno'}
                      {rating === 3 && 'Bueno'}
                      {rating === 2 && 'Aceptable'}
                      {rating === 1 && 'Pobre'}
                    </RatingLabel>
                  </div>
                </RatingButton>
              );
            })}
          </RatingsGrid>
        )}
      </SectionContainer>
      
      {/* Botón Limpiar */}
      <ClearButton onClick={onLimpiarFiltros}>
        ✨ Limpiar Filtros
      </ClearButton>
    </FilterSidebarContainer>
  );
}
