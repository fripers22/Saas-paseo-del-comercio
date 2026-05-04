import { useRef } from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';
// CSS importado en _app.jsx

export function ProductsSlider({ products, formatPrice, onProductClick, title = 'Productos' }) {
  const scrollRef = useRef(null);

  const scrollLeft = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  return (
    <section className="products-slider">
      <h2 className="products-slider-title">{title}</h2>
      
      <div className="products-slider-container">
        <button 
          className="products-scroll-btn products-scroll-btn--left"
          onClick={scrollLeft}
          aria-label="Desplazar a la izquierda"
        >
          ‹
        </button>
        
        <div className="products-slider-scroll" ref={scrollRef}>
          {products.map((product) => (
            <div 
              key={product.id} 
              className="products-slider-item"
              onClick={() => onProductClick(product)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onProductClick(product)}
            >
              <div className="slider-product-image">
                {product.image ? (
                  <img src={buildImageUrl(product.image, 'mdlarge')} alt={product.name} />
                ) : (
                  <div className="slider-product-placeholder"></div>
                )}
              </div>
              <div className="slider-product-info">
                <span className="slider-product-name">{product.name}</span>
                <span className="slider-product-price">{formatPrice(product.price)}</span>
              </div>
            </div>
          ))}
        </div>
        
        <button 
          className="products-scroll-btn products-scroll-btn--right"
          onClick={scrollRight}
          aria-label="Desplazar a la derecha"
        >
          ›
        </button>
      </div>
    </section>
  );
}

export default ProductsSlider;
