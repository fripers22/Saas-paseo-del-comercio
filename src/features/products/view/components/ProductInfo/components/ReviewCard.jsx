/**
 * Tarjeta individual de reseña
 */
import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';

export function ReviewCard({ 
  review, 
  onImageClick,
  isDark 
}) {
  return (
    <div style={{
      paddingBottom: '24px',
      borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <div>
          <div style={{ fontWeight: 600, color: isDark ? '#ffffff' : '#1f2937', fontSize: '15px', marginBottom: '4px' }}>
            {review.usuario?.nombre_completo || 'Usuario'}
          </div>
          <div style={{ display: 'flex', gap: '3px' }}>
            {[1,2,3,4,5].map(i => (
              <span key={i} style={{ fontSize: '16px', color: i <= review.calificacion ? '#f59e0b' : (isDark ? '#374151' : '#d1d5db') }}>★</span>
            ))}
          </div>
        </div>
        <div style={{ fontSize: '13px', color: isDark ? '#6b7280' : '#9ca3af' }}>
          {new Date(review.fecha_creacion).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </div>
      </div>
      <p style={{ 
        fontSize: '14px', 
        lineHeight: '1.6', 
        color: isDark ? '#d1d5db' : '#4b5563', 
        margin: 0, 
        marginBottom: '12px',
        wordWrap: 'break-word',
        overflowWrap: 'break-word',
        wordBreak: 'break-word'
      }}>
        {review.comentario}
      </p>
      
      {/* Imágenes de la reseña */}
      {review.imagenes && review.imagenes.length > 0 && (
        <div style={{
          display: 'flex',
          gap: '8px',
          marginTop: '12px',
          flexWrap: 'wrap'
        }}>
          {review.imagenes.map((imagen, imgIndex) => (
            <div
              key={imgIndex}
              onClick={() => onImageClick(review.imagenes, imgIndex)}
              style={{
                width: '80px',
                height: '80px',
                borderRadius: '8px',
                overflow: 'hidden',
                cursor: 'pointer',
                border: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                transition: 'all 0.2s',
                position: 'relative'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'scale(1.05)';
                e.currentTarget.style.borderColor = '#3b82f6';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'scale(1)';
                e.currentTarget.style.borderColor = isDark ? '#374151' : '#e5e7eb';
              }}
            >
              <img
                src={buildImageUrl(imagen, 'thumb')}
                alt={`Imagen ${imgIndex + 1} de reseña`}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ReviewCard;
