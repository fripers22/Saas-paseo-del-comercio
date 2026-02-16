import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from '../../../../lib/navigation';
import { mapCategoriesToDropdown } from '../../../data/Plazoletas/categoryIcons';
import { useFlexibleTheme } from '../../../context/useFlexibleTheme';
import { CATEGORIES_ARRAY } from '../../../data/Plazoletas/categories';
import { selectBestImageUrl } from '@/components/OptimizedImage';
// CSS importado en _app.jsx

/**
 * CategoryDropdown - Mega menú estilo Tesla con hover
 * Muestra categorías en un grid amplio y visualmente atractivo
 * 
 * DATOS CENTRALIZADOS: Usa context de Plazoletas para evitar múltiples llamadas a la API
 * 
 * @param {boolean} inMobileMenu - Si está dentro del menú móvil (desactiva hover automático)
 */
const CategoryDropdown = ({ onNavigate, inMobileMenu = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [plazoletas, setPlazoletas] = useState(CATEGORIES_ARRAY);
  const dropdownRef = useRef(null);
  const megaMenuRef = useRef(null);
  const timeoutRef = useRef(null);
  const openedByClickRef = useRef(false); // Rastrear si se abrió por clic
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
    // No abrir automáticamente con hover si está en el menú móvil
    if (inMobileMenu) {
      return;
    }
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsOpen(true);
  };

  const handleMouseLeave = (e) => {
    // No cerrar automáticamente con hover si está en el menú móvil
    if (inMobileMenu) {
      return;
    }
    
    // Si el dropdown se abrió por clic, no crear timer en mouseleave del botón
    // Esto evita que se cierre inmediatamente después de abrir con clic
    if (openedByClickRef.current && isOpen) {
      return;
    }
    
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
      openedByClickRef.current = false; // Resetear al cerrar
    }, 500);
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
      openedByClickRef.current = false; // Resetear al cerrar
    }, 500);
  };

  const handleButtonClick = () => {
    const wasOpen = isOpen;
    setIsOpen(!isOpen);
    
    // Si estamos ABRIENDO el dropdown, marcar que fue por clic
    if (!wasOpen) {
      openedByClickRef.current = true;
      
      // Después de 1 segundo, permitir que mouseLeave funcione normalmente
      // Esto da tiempo al usuario de mover el cursor al mega-menu
      setTimeout(() => {
        openedByClickRef.current = false;
      }, 1000);
    } else {
      openedByClickRef.current = false;
    }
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

  // Asegurar que la variable --header-height esté actualizada cuando el dropdown está abierto
  useEffect(() => {
    if (!isOpen) return;

    let resizeTimeout;
    let rafId;
    
    const updatePosition = () => {
      // Usar requestAnimationFrame para sincronizar con el navegador
      rafId = requestAnimationFrame(() => {
        const headerElement = document.querySelector('.site-header');
        if (headerElement) {
          const height = headerElement.offsetHeight;
          document.documentElement.style.setProperty('--header-height', `${height}px`);
        }
      });
    };

    const handleResize = () => {
      if (resizeTimeout) {
        clearTimeout(resizeTimeout);
      }
      
      // Actualizar inmediatamente
      updatePosition();
      
      // Y después de que se estabilice el resize
      resizeTimeout = setTimeout(() => {
        updatePosition();
      }, 150);
    };

    window.addEventListener('resize', handleResize);
    
    // Actualizar una vez al abrir
    updatePosition();
    
    return () => {
      window.removeEventListener('resize', handleResize);
      if (resizeTimeout) clearTimeout(resizeTimeout);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isOpen]);

  const handleCategoryClick = (path) => {
    setIsOpen(false);
    openedByClickRef.current = false; // Resetear al cerrar
    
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
    openedByClickRef.current = false; // Resetear al cerrar
  };

  return (
    <div 
      className="category-dropdown" 
      ref={dropdownRef}
      onMouseEnter={inMobileMenu ? undefined : handleMouseEnter}
      onMouseLeave={inMobileMenu ? undefined : handleMouseLeave}
      data-theme={isDark ? 'dark' : 'light'}
    >
      <button
        className={`category-dropdown-trigger${inMobileMenu ? " is-mobile" : ""}`}
        onClick={handleButtonClick}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {inMobileMenu && <span className="category-dropdown-text">Categorias</span>}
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
            onMouseEnter={inMobileMenu ? undefined : handleMouseEnter}
          />
          <div 
            className="category-dropdown-mega-menu"
            ref={megaMenuRef}
            onMouseEnter={inMobileMenu ? undefined : handleMouseEnter}
            onMouseLeave={inMobileMenu ? undefined : handleMegaMenuMouseLeave}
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
                  categoryTree.map((category) => {
                    const iconUrl = category.icon
                      ? selectBestImageUrl(category.icon, 'thumb')
                      : '';

                    return (
                    <button
                      key={category.id}
                      className="mega-menu-card"
                      onClick={() => handleCategoryClick(category.path)}
                    >
                      {iconUrl && (
                        <div className="mega-menu-icon">
                          <img src={iconUrl} alt="" />
                        </div>
                      )}
                      <div className="mega-menu-content">
                        <h3 className="mega-menu-title">{category.label}</h3>
                        {category.description && (
                          <p className="mega-menu-description">{category.description}</p>
                        )}
                      </div>
                    </button>
                  );
                })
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
