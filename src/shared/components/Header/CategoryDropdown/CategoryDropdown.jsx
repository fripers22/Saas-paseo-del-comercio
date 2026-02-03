import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from '../../../../lib/navigation';
import { mapCategoriesToDropdown } from '../../../data/Plazoletas/categoryIcons';
import { useFlexibleTheme } from '../../../context/useFlexibleTheme';
import { CATEGORIES_ARRAY } from '../../../data/Plazoletas/categories';
// CSS importado en _app.jsx

/**
 * CategoryDropdown - Mega menú estilo Tesla con hover
 * Muestra categorías en un grid amplio y visualmente atractivo
 * 
 * DATOS CENTRALIZADOS: Usa context de Plazoletas para evitar múltiples llamadas a la API
 */
const CategoryDropdown = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [plazoletas, setPlazoletas] = useState(CATEGORIES_ARRAY);
  const dropdownRef = useRef(null);
  const megaMenuRef = useRef(null);
  const timeoutRef = useRef(null);
  const navigate = useNavigate();
  const { isDark } = useFlexibleTheme();

  // Intentar cargar categorías desde el contexto si está disponible
  useEffect(() => {
    const loadCategorias = async () => {
      try {
        // Intentar usar el contexto si está disponible
        const { usePlazoletas } = await import('../../../context/PlazoletasContext');
        // Si llegamos aquí, el hook está disponible pero no podemos llamarlo directamente en useEffect
        // Intentamos cargar desde la API directamente
        const { getAllPlazoletas } = await import('../../../data/Plazoletas/service');
        const categorias = await getAllPlazoletas();
        if (categorias && categorias.length > 0) {
          setPlazoletas(categorias);
        }
      } catch (err) {
        // Contexto no disponible o error al cargar, usar valores por defecto (CATEGORIES_ARRAY)
        console.log('Usando categorías por defecto');
      }
    };
    
    loadCategorias();
  }, []);

  // Generar categoryTree desde datos del context
  const categoryTree = mapCategoriesToDropdown(plazoletas);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsOpen(true);
  };

  const handleMouseLeave = (e) => {
    // Verificar si el mouse realmente ha salido del elemento o si pasó a uno relacionado
    try {
      if (megaMenuRef.current && e.relatedTarget instanceof Node && megaMenuRef.current.contains(e.relatedTarget)) {
        return;
      }
    } catch (error) {
      // Ignorar errores de contains() y proceder a cerrar
    }
    
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 300);
  };

  const handleMegaMenuMouseLeave = (e) => {
    // Verificar si el mouse está pasando al dropdown trigger o a otra parte del dropdown
    try {
      if (dropdownRef.current && e.relatedTarget instanceof Node && dropdownRef.current.contains(e.relatedTarget)) {
        return;
      }
    } catch (error) {
      // Ignorar errores de contains() y proceder a cerrar
    }
    
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 300);
  };

  const handleButtonClick = () => {
    setIsOpen(!isOpen);
  };

  // Bloquear scroll de la página principal cuando el menú está abierto
  useEffect(() => {
    if (isOpen) {
      // Bloquear scroll en body y html
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      // Restaurar scroll
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCategoryClick = (path) => {
    setIsOpen(false);
    
    if (onNavigate) {
      onNavigate();
    }
    
    // Usar navigate en lugar de window.location.href para transición suave
    setTimeout(() => {
      navigate(path);
    }, onNavigate ? 150 : 0);
  };

  const handleBackdropClick = () => {
    setIsOpen(false);
  };

  return (
    <div 
      className="category-dropdown" 
      ref={dropdownRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      data-theme={isDark ? 'dark' : 'light'}
    >
      <button
        className="category-dropdown-trigger"
        onClick={handleButtonClick}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span>Categorías</span>
        <svg
          className={`dropdown-arrow ${isOpen ? 'open' : ''}`}
          width="12"
          height="8"
          viewBox="0 0 12 8"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path d="M1 1L6 6L11 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Portal para renderizar mega-menu FUERA del header (escapa del stacking context) */}
      {isOpen && createPortal(
        <>
          <div 
            className="category-dropdown-backdrop" 
            onClick={handleBackdropClick}
            onMouseEnter={handleMouseEnter}
          />
          <div 
            className="category-dropdown-mega-menu"
            ref={megaMenuRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMegaMenuMouseLeave}
          >
            <div className="mega-menu-container">
              {/* Header con botón de cerrar - En la parte superior */}
              <div className="mega-menu-header">
                <h3 className="mega-menu-header-title">Categorías</h3>
                <button 
                  className="mega-menu-header-close-btn" 
                  onClick={handleBackdropClick}
                  aria-label="Cerrar menú de categorías"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              </div>
              
              <div className="mega-menu-grid">
                {categoryTree && categoryTree.length > 0 && (
                  categoryTree.map((category) => (
                    <button
                      key={category.id}
                      className="mega-menu-card"
                      onClick={() => handleCategoryClick(category.path)}
                    >
                      {category.icon && (
                        <div className="mega-menu-icon">
                          <img src={category.icon} alt="" />
                        </div>
                      )}
                      <div className="mega-menu-content">
                        <h3 className="mega-menu-title">{category.label}</h3>
                        {category.description && (
                          <p className="mega-menu-description">{category.description}</p>
                        )}
                      </div>
                    </button>
                  ))
                )}
                {/* Espaciador invisible para generar margen en móviles */}
                <div className="mega-menu-spacer-mobile" />
              </div>
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  );
};

export default CategoryDropdown;
