import React from 'react';
import './CategoryFilter.css';

/**
 * 🔍 COMPONENTE FILTRO DE CATEGORÍAS
 * Filtro responsivo para categorías de productos SHEIN
 * Diseño elegante con paleta negro, dorado y blanco
 */
const CategoryFilter = ({ categories, selectedCategory, onCategorySelect }) => (
  <div className="category-filter-responsive">
    <h3 className="filter-title-responsive">🏷️ Buscar por categoría</h3>
    <div className="category-chips-responsive">
      {categories.map(cat => (
        <button
          key={cat.id}
          className={`category-chip-responsive ${selectedCategory === cat.id ? 'active' : ''}`}
          style={{ 
            '--category-color': cat.color, 
            borderColor: selectedCategory === cat.id ? cat.color : 'transparent' 
          }}
          onClick={() => onCategorySelect(cat.id)}
        >
          <span className="chip-icon">{cat.icon}</span>
          <span className="chip-name">{cat.name}</span>
        </button>
      ))}
    </div>
  </div>
);

export default CategoryFilter;