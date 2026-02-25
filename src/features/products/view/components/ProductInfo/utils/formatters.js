/**
 * Utilidades de formateo para ProductInfo
 */
import React from 'react';

/**
 * Formatear precio en pesos colombianos
 * @param {number} price - Precio a formatear
 * @returns {string} Precio formateado
 */
export const formatPrice = (price) => {
  if (!price) return '$0 COP';
  const formatted = new Intl.NumberFormat('es-CO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(price);
  return `$${formatted} COP`;
};

/**
 * Renderizar estrellas de calificación
 * @param {number} rating - Calificación (0-5)
 * @param {number} size - Tamaño en px de las estrellas
 * @returns {Array} Array de elementos span con estrellas
 */
export const renderStars = (rating, size = 20) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < 5; i++) {
    if (i < fullStars) {
      stars.push(<span key={i} style={{ fontSize: `${size}px`, color: '#FFD700' }}>★</span>);
    } else if (i === fullStars && hasHalfStar) {
      stars.push(<span key={i} style={{ fontSize: `${size}px`, color: '#FFD700' }}>★</span>);
    } else {
      stars.push(<span key={i} style={{ fontSize: `${size}px`, color: '#d1d5db' }}>☆</span>);
    }
  }
  return stars;
};

/**
 * Obtener icono emoji para tipo de detalle personalizado
 * @param {string} type - Tipo de detalle
 * @returns {string} Emoji correspondiente
 */
export const getIconForType = (type) => {
  switch (type) {
    case 'ingredients': return '🌿';
    case 'delivery': return '🚚';
    case 'tips': return '💡';
    default: return '📋';
  }
};

/**
 * Calcular estadísticas de calificación
 * @param {Array} reviews - Array de reseñas
 * @returns {Array} Estadísticas por estrella
 */
export const calculateRatingStats = (reviews) => {
  const stats = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  
  reviews.forEach(review => {
    if (review.calificacion >= 1 && review.calificacion <= 5) {
      stats[review.calificacion]++;
    }
  });

  const total = reviews.length || 1; // Evitar división por cero
  
  return [5, 4, 3, 2, 1].map(stars => ({
    stars,
    count: stats[stars],
    percentage: Math.round((stats[stars] / total) * 100)
  }));
};
