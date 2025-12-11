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

import { useNavigate } from '../../../../../lib/navigation';
import './CategoryNavigation.css';

const CategoryNavigation = ({ currentCategory }) => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 'technology',
      name: 'Tecnología',
      icon: '💻',
      description: 'Electrónica y gadgets',
      backgroundImage: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'food',
      name: 'Comida',
      icon: '🍔',
      description: 'Restaurantes y bebidas',
      backgroundImage: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'fashion',
      name: 'Moda',
      icon: '👔',
      description: 'Ropa y accesorios',
      backgroundImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'home',
      name: 'Hogar',
      icon: '🏠',
      description: 'Muebles y decoración',
      backgroundImage: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'health',
      name: 'Salud',
      icon: '💊',
      description: 'Farmacia y bienestar',
      backgroundImage: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'services',
      name: 'Servicios',
      icon: '🔧',
      description: 'Bancos y más',
      backgroundImage: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'automotive',
      name: 'Automóviles',
      icon: '🚗',
      description: 'Concesionarios y repuestos',
      backgroundImage: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'toys',
      name: 'Juguetes',
      icon: '🧸',
      description: 'Juguetería y entretenimiento',
      backgroundImage: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&h=600&fit=crop&q=80',
    },
    {
      id: 'professional',
      name: 'Profesionales',
      icon: '💼',
      description: 'Servicios especializados',
      backgroundImage: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=600&fit=crop&q=80',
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
            <div 
              className="category-nav-background"
              style={{
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.6)), url(${category.backgroundImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            >
              <div className="category-nav-icon-wrapper">
                <div className="category-nav-icon">{category.icon}</div>
              </div>
              <h3 className="category-nav-name">{category.name}</h3>
            </div>
            {category.id === currentCategory && (
              <div className="category-nav-active-badge">Actual</div>
            )}
            <p className="category-nav-description">{category.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CategoryNavigation;
