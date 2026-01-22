// CSS importado en _app.jsx

export function StarRating({ rating = 0, maxStars = 5, showCount = false, count = 0 }) {
  const stars = [];
  
  for (let i = 1; i <= maxStars; i++) {
    const isFilled = i <= Math.floor(rating);
    const isHalf = !isFilled && i === Math.ceil(rating) && rating % 1 >= 0.5;
    
    stars.push(
      <span 
        key={i} 
        className={`star ${isFilled ? 'filled' : ''} ${isHalf ? 'half' : ''}`}
      >
        ★
      </span>
    );
  }
  
  return (
    <div className="star-rating">
      <div className="stars-container">{stars}</div>
      {showCount && <span className="review-count">({count})</span>}
    </div>
  );
}

export default StarRating;
