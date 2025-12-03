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
 */

import ProductCard from '../ProductCard';
import './ProductsGrid.css';

export function ProductsGrid({ products, formatPrice, onProductClick, title = 'Productos destacados' }) {
  return (
    <section className="products-grid-section">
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
    </section>
  );
}

export default ProductsGrid;
