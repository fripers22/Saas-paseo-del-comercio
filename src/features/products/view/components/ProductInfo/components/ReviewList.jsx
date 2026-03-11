/**
 * Lista de reseñas con paginación
 */
import React from 'react';
import ReviewCard from './ReviewCard';

export function ReviewList({
  reviews,
  currentReviews,
  loadingReviews,
  currentPage,
  setCurrentPage,
  totalPages,
  onImageClick,
  isDark
}) {
  return (
    <div>
      <h3 style={{
        fontSize: '20px',
        fontWeight: 700,
        color: isDark ? '#ffffff' : '#1f2937',
        marginBottom: '20px',
        paddingBottom: '12px',
        borderBottom: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
        margin: 0,
        marginBottom: '20px'
      }}>
        Reseñas de clientes ({reviews.length})
      </h3>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px'
      }}>
        {loadingReviews ? (
          <p style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: isDark ? '#9ca3af' : '#6b7280',
            fontSize: '15px',
            fontStyle: 'italic'
          }}>
            Cargando reseñas...
          </p>
        ) : reviews.length === 0 ? (
          <p style={{ 
            textAlign: 'center', 
            padding: '40px',
            color: isDark ? '#9ca3af' : '#6b7280',
            fontSize: '15px',
            fontStyle: 'italic'
          }}>
            Aún no hay reseñas. ¡Sé el primero en opinar!
          </p>
        ) : (
          <>
            {currentReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={review}
                onImageClick={onImageClick}
                isDark={isDark}
              />
            ))}
            
            {/* Paginación */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '12px',
                marginTop: '24px',
                paddingTop: '24px',
                borderTop: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
              }}>
                <button
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: 600,
                    border: isDark ? '2px solid #374151' : '2px solid #d1d5db',
                    borderRadius: '8px',
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    color: currentPage === 1 ? (isDark ? '#4b5563' : '#9ca3af') : (isDark ? '#e5e7eb' : '#374151'),
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  ← Anterior
                </button>
                
                <span style={{
                  fontSize: '14px',
                  fontWeight: 600,
                  color: isDark ? '#e5e7eb' : '#374151'
                }}>
                  Página {currentPage} de {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '8px 16px',
                    fontSize: '14px',
                    fontWeight: 600,
                    border: isDark ? '2px solid #374151' : '2px solid #d1d5db',
                    borderRadius: '8px',
                    backgroundColor: isDark ? '#1f2937' : '#ffffff',
                    color: currentPage === totalPages ? (isDark ? '#4b5563' : '#9ca3af') : (isDark ? '#e5e7eb' : '#374151'),
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    transition: 'all 0.2s'
                  }}
                >
                  Siguiente →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ReviewList;
