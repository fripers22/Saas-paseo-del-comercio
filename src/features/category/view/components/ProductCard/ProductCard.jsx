import { useEffect, useRef } from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import { useTracking } from '@/shared/hooks/useTracking';
// CSS importado en _app.jsx

export function ProductCard({ product, formatPrice, onClick }) {
  const { isDark } = useTheme();
  const { trackView } = useTracking();
  const cardRef = useRef(null);
  const hasTracked = useRef(false);
  
  // Trackear visualización cuando el producto es visible en viewport
  useEffect(() => {
    if (!product?.id || hasTracked.current) return;
    
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTracked.current) {
            hasTracked.current = true;
            trackView(product.id, product.storeId);
          }
        });
      },
      {
        threshold: 0.5, // Se considera visible cuando 50% del producto está en viewport
        rootMargin: '0px'
      }
    );
    
    if (cardRef.current) {
      observer.observe(cardRef.current);
    }
    
    return () => {
      if (cardRef.current) {
        observer.unobserve(cardRef.current);
      }
    };
  }, [product?.id, product?.storeId, trackView]);
  
  return (
    <article 
      ref={cardRef}
      className="product-card"
      onClick={() => onClick(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(product)}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = 'var(--card-hover-shadow)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'var(--card-shadow)';
      }}
    >
      {/* Imagen del producto */}
      <div className="product-card-image">
        {product.image ? (
          <img 
            src={product.image} 
            alt={product.name}
            onError={(e) => {
              // Evitar bucle infinito: ocultar la imagen y mostrar placeholder
              e.target.style.display = 'none';
              const placeholder = e.target.parentElement.querySelector('.product-image-placeholder');
              if (!placeholder) {
                const div = document.createElement('div');
                div.className = 'product-image-placeholder';
                div.innerHTML = '<div class="placeholder-icon">🛍️</div>';
                e.target.parentElement.appendChild(div);
              }
            }}
          />
        ) : (
          <div className="product-image-placeholder">
            <div className="placeholder-icon">🛍️</div>
          </div>
        )}
      </div>
      
      {/* Información del producto */}
      <div className="product-card-content">
        {/* Nombre del producto */}
        <h3 className="product-card-title">{product.name}</h3>
        
        {/* Precio */}
        <div className="product-card-price-container">
          {product.originalPrice && product.originalPrice > product.price && (
            <div className="product-card-original-price">
              {formatPrice(product.originalPrice)}
            </div>
          )}
          
          <div className="product-card-price-wrapper">
            <span className="product-card-price">
              {formatPrice(product.price)}
            </span>
            
            {product.discount > 0 && (
              <span className="product-card-discount">
                -{product.discount}%
              </span>
            )}
          </div>
        </div>
        
        {/* Calificación */}
        <div className="product-card-footer">
          {product.rating > 0 ? (
            <div className="product-card-rating">
              <div className="product-card-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span 
                    key={star}
                    className={star <= Math.round(product.rating) ? 'star-filled' : 'star-empty'}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="product-card-rating-value">
                {product.rating.toFixed(1)}
              </span>
              <span className="product-card-rating-count">
                ({product.reviewCount || 0})
              </span>
            </div>
          ) : (
            <div className="product-card-no-rating">Sin reseñas</div>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
