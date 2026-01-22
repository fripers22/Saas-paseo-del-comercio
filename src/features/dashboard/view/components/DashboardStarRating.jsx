import React from 'react';

export default function DashboardStarRating({ rating = 0, maxStars = 5, showCount = false, count = 0 }) {
  const stars = [];
  for (let i = 1; i <= maxStars; i++) {
    const isFilled = i <= Math.floor(rating);
    const isHalf = !isFilled && i === Math.ceil(rating) && rating % 1 >= 0.5;
    stars.push(
      <span 
        key={i} 
        style={{
          color: isFilled ? '#f59e0b' : isHalf ? '#f59e0b' : '#e5e7eb',
          fontSize: '14px'
        }}
      >
        ★
      </span>
    );
  }
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div style={{ display: 'flex' }}>{stars}</div>
      {showCount && (
        <span style={{ fontSize: '12px', color: '#6b7280' }}>({count})</span>
      )}
    </div>
  );
}
