import StarRating from '../StarRating';
// CSS importado en _app.jsx

export function ProductCard({ product, formatPrice, onClick }) {
  return (
    <article 
      className="product-card"
      onClick={() => onClick(product)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick(product)}
    >
      <div className="product-card-image">
        {product.image ? (
          <img src={product.image} alt={product.name} />
        ) : (
          <div className="product-image-placeholder">
            <div className="placeholder-icon">🛍️</div>
          </div>
        )}
      </div>
      
      <div className="product-card-content">
        <h3 className="product-card-title">{product.name}</h3>
        <p className="product-card-price">{formatPrice(product.price)}</p>
        
        <StarRating 
          rating={product.rating} 
          showCount={true} 
          count={product.reviewCount} 
        />
        
        <p className="product-card-description">{product.description}</p>
      </div>
    </article>
  );
}

export default ProductCard;
