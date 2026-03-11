/**
 * Estadísticas de calificación del producto
 */
import React from 'react';
import { renderStars } from '../utils/formatters';

export function ReviewStats({ 
  calificacion_promedio,
  total_valoraciones,
  ratingStats,
  isDark 
}) {
  return (
    <div style={{
      height: '530px',
      display: 'flex',
      flexDirection: 'column'
    }}>
      <div style={{
        backgroundColor: 'transparent',
        padding: '40px',
        borderRadius: '12px',
        border: 'none',
        textAlign: 'center',
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}>
        <div>
          <div style={{ fontSize: '56px', fontWeight: 800, color: isDark ? '#ffffff' : '#1f2937', marginBottom: '12px' }}>
            {calificacion_promedio.toFixed(1)}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '4px', marginBottom: '12px' }}>
            {renderStars(calificacion_promedio)}
          </div>
          <div style={{ fontSize: '14px', color: isDark ? '#9ca3af' : '#6b7280' }}>
            {total_valoraciones} {total_valoraciones === 1 ? 'reseña' : 'reseñas'}
          </div>
        </div>

        {/* Distribución de Estrellas */}
        <div style={{ 
          marginTop: '24px',
          flex: 1,
          overflow: 'auto'
        }}>
          {ratingStats.map(({ stars, count, percentage }) => (
            <div key={stars} style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <span style={{ fontSize: '13px', color: isDark ? '#9ca3af' : '#6b7280', width: '25px' }}>{stars} ★</span>
              <div style={{ 
                flex: 1, 
                height: '8px', 
                backgroundColor: isDark ? '#374151' : '#e5e7eb', 
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{ 
                  width: `${percentage}%`, 
                  height: '100%', 
                  backgroundColor: '#f59e0b',
                  transition: 'width 0.5s ease'
                }} />
              </div>
              <span style={{ fontSize: '13px', color: isDark ? '#6b7280' : '#9ca3af', width: '40px', textAlign: 'right' }}>
                {percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ReviewStats;
