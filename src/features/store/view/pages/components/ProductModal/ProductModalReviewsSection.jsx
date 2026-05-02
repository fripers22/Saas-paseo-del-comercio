import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';

export function ProductModalReviewsSection({
  reviewMessage,
  handleSubmitReview,
  reviewForm,
  setReviewForm,
  submittingReview,
  reviews,
  loadingReviews,
}) {
  return (
    <div className="product-modal-reviews">
      <h3>✍️ Reseñas de clientes</h3>

      <div className="review-form-container">
        <h4>Escribe tu reseña</h4>

        {reviewMessage.text && (
          <div className={`review-message ${reviewMessage.type}`}>
            {reviewMessage.text}
          </div>
        )}

        <form onSubmit={handleSubmitReview} className="review-form">
          <div className="form-field">
            <label>Tu nombre</label>
            <input
              type="text"
              value={reviewForm.nombre_usuario}
              onChange={(e) =>
                setReviewForm((prev) => ({
                  ...prev,
                  nombre_usuario: e.target.value,
                }))
              }
              placeholder="Ingresa tu nombre"
              maxLength={50}
              required
            />
          </div>

          <div className="form-field">
            <label>Calificación</label>
            <div className="star-rating">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-btn ${star <= reviewForm.calificacion ? 'active' : ''}`}
                  onClick={() =>
                    setReviewForm((prev) => ({
                      ...prev,
                      calificacion: star,
                    }))
                  }
                >
                  ⭐
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label>Tu opinión</label>
            <textarea
              value={reviewForm.comentario}
              onChange={(e) =>
                setReviewForm((prev) => ({
                  ...prev,
                  comentario: e.target.value,
                }))
              }
              placeholder="Cuéntanos sobre tu experiencia con este producto..."
              rows="4"
              maxLength={500}
              required
            />
            <small>{reviewForm.comentario.length}/500</small>
          </div>

          <button type="submit" className="btn-submit-review" disabled={submittingReview}>
            {submittingReview ? 'Publicando...' : 'Publicar reseña'}
          </button>
        </form>
      </div>

      <div className="reviews-list">
        <h4>Opiniones de otros clientes ({reviews.length})</h4>

        {loadingReviews ? (
          <p className="loading-reviews">Cargando reseñas...</p>
        ) : reviews.length === 0 ? (
          <p className="no-reviews">Aún no hay reseñas. ¡Sé el primero en opinar!</p>
        ) : (
          reviews.map((review) => (
            <div key={review.id} className="review-item">
              <div className="review-header">
                <div className="review-author">
                  <span className="author-name">{review.usuario?.nombre_completo || 'Usuario'}</span>
                  <span className="review-stars">{'⭐'.repeat(review.calificacion)}</span>
                </div>
                <span className="review-date">
                  {new Date(review.fecha_creacion).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </span>
              </div>
              <p className="review-comment">{review.comentario}</p>

              {review.imagenes && review.imagenes.length > 0 && (
                <div className="review-images-gallery">
                  {review.imagenes.map((imgUrl, idx) => (
                    <div key={idx} className="review-image-wrapper">
                      <img
                        src={buildImageUrl(imgUrl, 'xlarge')}
                        alt={`Foto ${idx + 1} de la reseña`}
                        className="review-image"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}