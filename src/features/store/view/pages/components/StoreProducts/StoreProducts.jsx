/**
 * Store Products Component
 * 
 * Displays responsive grid of products belonging to a specific store.
 * Shows product cards with images, pricing, ratings, and click handlers.
 * Renders empty state when no products are available.
 * Uses Colombian peso (COP) currency formatting for prices.
 * 
 * @param {Object} props - Component props
 * @param {Array} props.products - Array of product objects to display (default: [])
 * @param {Function} props.onProductClick - Callback when a product is clicked
 * @component
 */

import React from 'react';
import { toProxyUrl } from '@/shared/utils/imageProxy';
import { selectBestImageUrl } from '@/components/OptimizedImage';
// CSS importado en _app.jsx

const StoreProducts = ({ products = [], onProductClick }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price);
  };

  if (products.length === 0) {
    return (
      <div className="store-products-empty">
        <div className="empty-icon">📦</div>
        <h3>No hay productos disponibles</h3>
        <p>Esta tienda aún no ha agregado productos</p>
      </div>
    );
  }

  return (
    <section className="store-products">
      <div className="products-header">
        <h2 className="products-title">Productos</h2>
        <span className="products-count">{products.length} productos</span>
      </div>

      <div className="products-grid">
        {products.map((product) => (
          <article 
            key={product.id} 
            className="product-card"
            onClick={() => onProductClick?.(product)}
            tabIndex={0}
            role="button"
            aria-label={`Ver detalles de ${product.name}`}
          >
            <div className="product-image-container">
              <img 
                src={selectBestImageUrl(product.image, 'thumb')} 
                alt={product.name}
                className="product-image"
                loading="lazy"
              />
              {product.discount && (
                <span className="product-discount">-{product.discount}%</span>
              )}
            </div>

            <div className="product-info">
              <h3 className="product-name">{product.name}</h3>
              <p className="product-description">{product.description}</p>
              
              <div className="product-rating">
                <span className="rating-stars">
                  {'★'.repeat(Math.floor(product.rating || 0))}
                  {'☆'.repeat(5 - Math.floor(product.rating || 0))}
                </span>
                <span className="rating-count">({product.reviewCount || 0})</span>
              </div>

              <div className="product-price-row">
                <span className="product-price">{formatPrice(product.price)}</span>
                {product.originalPrice && (
                  <span className="product-original-price">
                    {formatPrice(product.originalPrice)}
                  </span>
                )}
              </div>

              <button className="product-add-btn">
                <span className="btn-icon">→</span>
                Ver detalles
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};

export default StoreProducts;
