/**
 * Products Grid Component
 * 
 * Displays products in responsive grid layout with 2-5 columns based on screen size.
 * Renders product cards with images, pricing, ratings, and click handlers.
 * 
 * @param {Object} props - Component props
 * @param {Array} props.products - Array of product objects to display
 * @param {Function} props.formatPrice - Formatter function for currency display
 * @param {Function} props.onProductClick - Callback when a product is clicked
 * @param {string} props.title - Optional section title (default: 'Productos destacados')
 * @param {string|Object} props.backgroundImage - Background image URL or object with variants
 */

import ProductCard from '../ProductCard';
import { selectBestImageUrl } from '@/components/OptimizedImage';
// CSS importado en _app.jsx

export function ProductsGrid({ products, formatPrice, onProductClick, title = 'Productos destacados', backgroundImage }) {
  // Fondo de sección usa 'xxlarge' (1200px q=95) para calidad óptima en fondos de ancho completo
  const optimizedBgUrl = selectBestImageUrl(backgroundImage, 'xxlarge');
  
  return (
    <section 
      className="products-grid-section"
      style={optimizedBgUrl ? {
        backgroundImage: `url(${optimizedBgUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        backgroundAttachment: 'fixed'
      } : {}}
    >
      <div className="products-grid-container">
        {title && <h2 className="products-grid-title">{title}</h2>}
        
        <div className="products-grid">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            product={product}
            formatPrice={formatPrice}
            onClick={onProductClick}
          />
        ))}
        </div>
      </div>
    </section>
  );
}

export default ProductsGrid;
