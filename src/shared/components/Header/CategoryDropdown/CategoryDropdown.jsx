import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { mapCategoriesToDropdown } from '../../../data/Plazoletas/categoryIcons';
// CSS importado en _app.jsx

/**
 * CategoryDropdown - Mega menú estilo Tesla con hover
 * Muestra categorías en un grid amplio y visualmente atractivo
 * 
 * DATOS CENTRALIZADOS: Usa context de Plazoletas para evitar múltiples llamadas a la API
 */
const CategoryDropdown = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [plazoletas, setPlazoletas] = useState(null);
  const dropdownRef = useRef(null);
  const timeoutRef = useRef(null);
  const navigate = useNavigate();

  // Intentar usar context, pero con fallback si no está disponible
  let contextData = null;
  try {
    const { usePlazoletas } = require('../../../context/PlazoletasContext');
    contextData = usePlazoletas();
  } catch (err) {
    // Context no disponible, usaremos datos por defecto
  }

  useEffect(() => {
    if (contextData?.plazoletas) {
      setPlazoletas(contextData.plazoletas);
    } else {
      // Usar datos por defecto si no hay context
      setPlazoletas(null);
    }
  }, [contextData?.plazoletas]);

  // Generar categoryTree desde datos del context o usar fallback
  let categoryTree = [];
  if (plazoletas) {
    categoryTree = mapCategoriesToDropdown(plazoletas);
  } else {
    // Fallback: categorías básicas
    categoryTree = [
      {
        id: '1',
        label: 'Electrónica',
        path: '/categoria/electronica',
        icon: null,
        description: 'Gadgets y dispositivos'
      },
      {
        id: '2',
        label: 'Ropa',
        path: '/categoria/ropa',
        icon: null,
        description: 'Moda y accesorios'
      },
      {
        id: '3',
        label: 'Alimentos',
        path: '/categoria/alimentos',
        icon: null,
        description: 'Comida y bebidas'
      },
      {
        id: '4',
        label: 'Hogar',
        path: '/categoria/hogar',
        icon: null,
        description: 'Muebles y decoración'
      },
      {
        id: '5',
        label: 'Deportes',
        path: '/categoria/deportes',
        icon: null,
        description: 'Equipo deportivo'
      },
      {
        id: '6',
        label: 'Belleza',
        path: '/categoria/belleza',
        icon: null,
        description: 'Cuidado personal'
      }
    ];
  }

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  const handleButtonClick = () => {
    setIsOpen(!isOpen);
  };

  // Bloquear scroll de la página principal cuando el menú está abierto en móviles
  useEffect(() => {
    if (isOpen && window.innerWidth <= 768) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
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
    
    setTimeout(() => {
      window.location.href = path;
    }, onNavigate ? 150 : 0);
  };

  const handleBackdropClick = () => {
    setIsOpen(false);
  };

  return (
    <div 
      className="category-dropdown" 
      ref={dropdownRef}
    >
      <button
        className="category-dropdown-trigger"
        onClick={handleButtonClick}
        onMouseEnter={handleMouseEnter}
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

      {isOpen && (
        <>
          <div className="category-dropdown-backdrop" onClick={handleBackdropClick} />
          <div 
            className="category-dropdown-mega-menu"
            onMouseLeave={handleMouseLeave}
          >
            <div className="mega-menu-container">
              {/* Botón de cerrar para móviles */}
              <button 
                className="mega-menu-close-btn" 
                onClick={handleBackdropClick}
                aria-label="Cerrar menú de categorías"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                <span>Cerrar</span>
              </button>

              <div className="mega-menu-grid">
                {categoryTree && categoryTree.length > 0 ? (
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
                ) : (
                  <p style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px' }}>
                    Cargando categorías...
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CategoryDropdown;
