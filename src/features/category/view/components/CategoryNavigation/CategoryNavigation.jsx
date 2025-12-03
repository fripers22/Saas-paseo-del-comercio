/**
 * Category Navigation Component
 * 
 * Displays navigation cards for exploring different category floors.
 * Shows "Explorar Otros Pisos" section with clickable category cards.
 * Highlights current category and enables navigation between technology and food floors.
 * 
 * @param {Object} props - Component props
 * @param {string} props.currentCategory - ID of the currently active category
 */

import { useNavigate } from 'react-router-dom';
import './CategoryNavigation.css';

const CategoryNavigation = ({ currentCategory }) => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 'technology',
      name: 'Tecnología',
      icon: '💻',
      description: 'Electrónica y gadgets',
    },
    {
      id: 'food',
      name: 'Comida',
      icon: '🍔',
      description: 'Restaurantes y bebidas',
    },
  ];

  const handleCategoryClick = (categoryId) => {
    if (categoryId !== currentCategory) {
      navigate(`/category/${categoryId}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="category-navigation">
      <div className="category-nav-header">
        <h2 className="category-nav-title">Explorar Otros Pisos</h2>
        <p className="category-nav-subtitle">Descubre más productos en nuestro centro comercial</p>
      </div>

      <div className="category-nav-grid">
        {categories.map((category) => (
          <div
            key={category.id}
            className={`category-nav-card ${
              category.id === currentCategory ? 'category-nav-card--active' : ''
            }`}
            onClick={() => handleCategoryClick(category.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                handleCategoryClick(category.id);
              }
            }}
          >
            <div className="category-nav-icon-wrapper">
              <div className="category-nav-icon">{category.icon}</div>
              {category.id === currentCategory && (
                <div className="category-nav-active-badge">Actual</div>
              )}
            </div>
            <h3 className="category-nav-name">{category.name}</h3>
            <p className="category-nav-description">{category.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryNavigation;
