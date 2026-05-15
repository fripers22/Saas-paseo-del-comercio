/**
 * Formulario para agregar/editar reseña
 */
import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';

export function ReviewForm({
  existingReviewId,
  reviewForm,
  setReviewForm,
  hoverRating,
  setHoverRating,
  imagePreview,
  submittingReview,
  handleSubmitReview,
  handleImageChange,
  handleRemoveImage,
  isDark
}) {
  return (
    <div>
      <div style={{
        backgroundColor: isDark ? '#1f2937' : '#f0fdf4',
        border: isDark ? '2px solid #374151' : '2px solid #86efac',
        borderRadius: '12px',
        padding: '20px',
        height: 'auto',
        maxHeight: 'none',
        overflowY: 'auto'
      }}>
        <h4 style={{
          fontSize: '18px',
          fontWeight: 700,
          color: isDark ? '#25D366' : '#166534',
          marginBottom: '16px',
          margin: 0,
          marginBottom: '16px'
        }}>
          {existingReviewId ? '✏️ Edita tu reseña' : '✍️ Escribe tu reseña'}
        </h4>
        
        {existingReviewId && (
          <p style={{
            fontSize: '13px',
            color: isDark ? '#9ca3af' : '#6b7280',
            marginBottom: '12px',
            fontStyle: 'italic'
          }}>
            Ya has reseñado este producto. Puedes modificar tu reseña aquí.
          </p>
        )}
          
        <form onSubmit={handleSubmitReview} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          
          {/* Calificación */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 600,
              color: isDark ? '#e5e7eb' : '#1f2937',
              marginBottom: '6px'
            }}>
              Calificación
            </label>
            <div style={{ display: 'flex', gap: '6px' }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: '28px',
                    cursor: 'pointer',
                    padding: 0,
                    color: star <= (hoverRating || reviewForm.rating) ? '#f59e0b' : '#d1d5db',
                    transition: 'color 0.15s'
                  }}
                >
                  ★
                </button>
              ))}
            </div>
            {reviewForm.rating > 0 && (
              <span style={{ fontSize: '12px', color: isDark ? '#9ca3af' : '#6b7280', marginTop: '4px', display: 'block' }}>
                {reviewForm.rating} {reviewForm.rating === 1 ? 'estrella' : 'estrellas'}
              </span>
            )}
          </div>

          {/* Comentario */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 600,
              color: isDark ? '#e5e7eb' : '#1f2937',
              marginBottom: '6px'
            }}>
              Tu opinión
            </label>
            <textarea
              value={reviewForm.comment}
              onChange={(e) => {
                if (e.target.value.length <= 500) {
                  setReviewForm({ ...reviewForm, comment: e.target.value });
                }
              }}
              placeholder="Cuéntanos sobre tu experiencia con este producto..."
              rows={4}
              maxLength={500}
              style={{
                width: '100%',
                padding: '10px 14px',
                fontSize: '14px',
                border: isDark ? '1px solid #374151' : '1px solid #d1d5db',
                borderRadius: '8px',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit',
                lineHeight: '1.5',
                transition: 'border-color 0.2s',
                boxSizing: 'border-box',
                color: isDark ? '#ffffff' : '#1f2937',
                backgroundColor: isDark ? '#1f2937' : '#ffffff',
                pointerEvents: 'auto',
                userSelect: 'text',
                cursor: 'text',
                position: 'relative',
                zIndex: 1
              }}
              onFocus={(e) => e.target.style.borderColor = '#10b981'}
              onBlur={(e) => e.target.style.borderColor = isDark ? '#374151' : '#d1d5db'}
            />
            <div style={{
              fontSize: '12px',
              color: isDark ? '#9ca3af' : '#6b7280',
              marginTop: '4px',
              textAlign: 'right'
            }}>
              {reviewForm.comment.length} / 500 caracteres
            </div>
          </div>

          {/* Subir Imágenes */}
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: 600,
              color: isDark ? '#e5e7eb' : '#1f2937',
              marginBottom: '6px'
            }}>
              Imágenes (Opcional - Máx. 4)
            </label>
            
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              style={{ display: 'none' }}
              id="review-image-upload"
            />
            
            <label
              htmlFor="review-image-upload"
              style={{
                display: 'inline-block',
                padding: '10px 16px',
                backgroundColor: isDark ? '#1f2937' : '#ffffff',
                border: isDark ? '2px dashed #374151' : '2px dashed #d1d5db',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                color: isDark ? '#9ca3af' : '#6b7280',
                transition: 'all 0.2s',
                textAlign: 'center'
              }}
              onMouseEnter={(e) => {
                e.target.style.borderColor = '#10b981';
                e.target.style.backgroundColor = isDark ? '#1a3a1a' : '#f0fdf4';
              }}
              onMouseLeave={(e) => {
                e.target.style.borderColor = isDark ? '#374151' : '#d1d5db';
                e.target.style.backgroundColor = isDark ? '#1f2937' : '#ffffff';
              }}
            >
              📷 Seleccionar imágenes
            </label>

            {/* Preview de imágenes */}
            {imagePreview.length > 0 && (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
                gap: '8px',
                marginTop: '12px'
              }}>
                {imagePreview.map((preview, index) => (
                  <div
                    key={index}
                    style={{
                      position: 'relative',
                      paddingTop: '100%',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
                    }}
                  >
                    <img
                      src={buildImageUrl(preview, 'medium')}
                      alt={`Preview ${index + 1}`}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        backgroundColor: '#ef4444',
                        color: 'white',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: 0
                      }}
                      title="Eliminar imagen"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Botón enviar */}
          <button
            type="submit"
            disabled={submittingReview}
            style={{
              backgroundColor: submittingReview 
                ? (isDark ? '#4b5563' : '#9ca3af')
                : (isDark ? '#25D366' : '#10b981'),
              color: 'white',
              fontSize: '15px',
              fontWeight: 600,
              padding: '12px 24px',
              borderRadius: '8px',
              border: 'none',
              cursor: submittingReview ? 'not-allowed' : 'pointer',
              transition: 'background-color 0.2s',
              opacity: submittingReview ? 0.6 : 1
            }}
            onMouseEnter={(e) => {
              if (!submittingReview) {
                e.target.style.backgroundColor = isDark ? '#20BA5A' : '#059669';
              }
            }}
            onMouseLeave={(e) => {
              if (!submittingReview) {
                e.target.style.backgroundColor = isDark ? '#25D366' : '#10b981';
              }
            }}
          >
            {submittingReview 
              ? '⏳ Enviando...' 
              : (existingReviewId ? 'Actualizar reseña' : 'Publicar reseña')
            }
          </button>
        </form>
      </div>
    </div>
  );
}

export default ReviewForm;
