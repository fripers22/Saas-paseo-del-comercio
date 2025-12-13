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
// CSS importado en _app.jsx

const CategoryNavigation = ({ currentCategory }) => {
  const navigate = useNavigate();

  const categories = [
    {
      id: 'technology',
      name: 'Tecnología',
      icon: '💻',
      description: 'Electrónica y gadgets',
      backgroundImage: '/assets/fondocards/ftecnologia.avif',
    },
    {
      id: 'food',
      name: 'Comida',
      icon: '🍔',
      description: 'Restaurantes y bebidas',
      backgroundImage: '/assets/fondocards/fcomidas.avif',
    },
    {
      id: 'fashion',
      name: 'Moda',
      icon: '👔',
      description: 'Ropa y accesorios',
      backgroundImage: '/assets/fondocards/fropa.avif',
    },
    {
      id: 'home',
      name: 'Hogar',
      icon: '🏠',
      description: 'Muebles y decoración',
      backgroundImage: '/assets/fondocards/fhogar.avif',
    },
    {
      id: 'health',
      name: 'Salud',
      icon: '💊',
      description: 'Farmacia y bienestar',
      backgroundImage: '/assets/fondocards/fsalud.avif',
    },
    {
      id: 'services',
      name: 'Servicios',
      icon: '🔧',
      description: 'Bancos y más',
      backgroundImage: '/assets/fondocards/fservicios.avif',
    },
    {
      id: 'automotive',
      name: 'Automóviles',
      icon: '🚗',
      description: 'Concesionarios y repuestos',
      backgroundImage: '/assets/fondocards/fautos.avif',
    },
    {
      id: 'toys',
      name: 'Juguetes',
      icon: '🧸',
      description: 'Juguetería y entretenimiento',
      backgroundImage: '/assets/fondocards/fjuguetes.avif',
    },
    {
      id: 'sports',
      name: 'Deportes',
      icon: '⚽',
      description: 'Artículos deportivos y fitness',
      backgroundImage: '/assets/fondocards/fdeportes.avif',
    },
    {
      id: 'beauty',
      name: 'Belleza',
      icon: '💄',
      description: 'Cosméticos y cuidado personal',
      backgroundImage: '/assets/fondocards/fbelleza.avif',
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
