import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { categoryTree } from '../../../../features/home/view/data/plazaCategories';
import './CategoryDropdown.css';

/**
 * CategoryDropdown - Mega menú estilo Tesla con hover
 * Muestra categorías en un grid amplio y visualmente atractivo
 */
const CategoryDropdown = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const timeoutRef = useRef(null);
  const navigate = useNavigate();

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

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleCategoryClick = (path) => {
    navigate(path);
    setIsOpen(false);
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
              <div className="mega-menu-grid">
                {categoryTree.map((category) => (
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
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CategoryDropdown;
