import React, { useState } from 'react';
import { IconInfoCircle, IconStar } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import ReviewForm from './ReviewForm';
import styles from './ModalTabs.module.css';

/**
 * ModalTabs - Tabs de Información y Reseñas (Desktop: tabs, Móvil: acordeón)
 * 
 * @param {Object} props
 * @param {string} props.description - Descripción del producto
 * @param {Object} props.specifications - Especificaciones técnicas
 * @param {Array} props.reviews - Array de reseñas
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 * @param {boolean} props.enableReviews - Habilitar sección de reseñas
 * @param {number} props.productId - ID del producto para formulario de reseñas
 * @param {Function} props.onReviewSubmitted - Callback cuando se envía una reseña
 */
export default function ModalTabs({ 
  description, 
  specifications, 
  reviews = [], 
  isMobile = false,
  enableReviews = true,
  productId,
  onReviewSubmitted
}) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const [activeTab, setActiveTab] = useState('info');
  const [showFullDescription, setShowFullDescription] = useState(false);

  const shouldTruncate = description && description.length > 200;
  const displayDescription = shouldTruncate && !showFullDescription 
    ? description.substring(0, 200) + '...' 
    : description;

  // En móvil, usar acordeón; en desktop, tabs
  if (isMobile) {
    return (
      <div className={`${styles.accordion} ${isDarkMode ? styles.dark : ''}`}>
        {/* Información */}
        <div className={styles.accordionItem}>
          <button
            onClick={() => setActiveTab(activeTab === 'info' ? '' : 'info')}
            className={`${styles.accordionHeader} ${activeTab === 'info' ? styles.active : ''}`}
            type="button"
          >
            <IconInfoCircle size={20} />
            <span>Información</span>
            <span className={styles.accordionIcon}>
              {activeTab === 'info' ? '−' : '+'}
            </span>
          </button>
          {activeTab === 'info' && (
            <div className={styles.accordionContent}>
              {description ? (
                <>
                  <p className={styles.description}>{displayDescription}</p>
                  {shouldTruncate && (
                    <button
                      onClick={() => setShowFullDescription(!showFullDescription)}
                      className={styles.toggleButton}
                      type="button"
                    >
                      {showFullDescription ? 'Ver menos' : 'Ver más'}
                    </button>
                  )}
                </>
              ) : (
                <p className={styles.noData}>No hay descripción disponible</p>
              )}
            </div>
          )}
        </div>

        {/* Reseñas */}
        {enableReviews && (
          <div className={styles.accordionItem}>
            <button
              onClick={() => setActiveTab(activeTab === 'reviews' ? '' : 'reviews')}
              className={`${styles.accordionHeader} ${activeTab === 'reviews' ? styles.active : ''}`}
              type="button"
            >
              <IconStar size={20} />
              <span>Reseñas ({reviews.length})</span>
              <span className={styles.accordionIcon}>
                {activeTab === 'reviews' ? '−' : '+'}
              </span>
            </button>
            {activeTab === 'reviews' && (
              <div className={styles.accordionContent}>
                {reviews.length > 0 ? (
                  <div className={styles.reviewsList}>
                    {reviews.map((review, index) => (
                      <div key={index} className={styles.reviewCard}>
                        <div className={styles.reviewHeader}>
                          <span className={styles.reviewAuthor}>{review.nombre_usuario || 'Anónimo'}</span>
                          <span className={styles.reviewRating}>⭐ {review.calificacion || 0}</span>
                        </div>
                        <p className={styles.reviewText}>{review.comentario}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.noData}>No hay reseñas todavía</p>
                )}
                
                {/* Formulario de reseñas */}
                {productId && (
                  <ReviewForm 
                    productId={productId} 
                    onReviewSubmitted={onReviewSubmitted}
                    isMobile={isMobile}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // Desktop: tabs tradicionales
  return (
    <div className={`${styles.tabs} ${isDarkMode ? styles.dark : ''}`}>
      <div className={styles.tabHeaders}>
        <button
          onClick={() => setActiveTab('info')}
          className={`${styles.tabHeader} ${activeTab === 'info' ? styles.active : ''}`}
          type="button"
        >
          Información del Producto
        </button>
        {enableReviews && (
          <button
            onClick={() => setActiveTab('reviews')}
            className={`${styles.tabHeader} ${activeTab === 'reviews' ? styles.active : ''}`}
            type="button"
          >
            Reseñas ({reviews.length})
          </button>
        )}
      </div>

      <div className={styles.tabContent}>
        {activeTab === 'info' && (
          <div className={styles.infoContent}>
            {description ? (
              <>
                <p className={styles.description}>{displayDescription}</p>
                {shouldTruncate && (
                  <button
                    onClick={() => setShowFullDescription(!showFullDescription)}
                    className={styles.toggleButton}
                    type="button"
                  >
                    {showFullDescription ? 'Ver menos' : 'Ver más'}
                  </button>
                )}
              </>
            ) : (
              <p className={styles.noData}>No hay descripción disponible</p>
            )}
          </div>
        )}

        {activeTab === 'reviews' && enableReviews && (
          <div className={styles.reviewsContent}>
            <div className={styles.reviewsLayout}>
              {/* Columna izquierda: Resumen de calificaciones */}
              <div className={styles.reviewsSummary}>
                <h3 className={styles.summaryTitle}>Reseñas de clientes ({reviews.length})</h3>
                
                {reviews.length > 0 ? (
                  <>
                    {/* Rating promedio */}
                    <div className={styles.averageRating}>
                      <div className={styles.bigRating}>
                        {(reviews.reduce((acc, r) => acc + (r.calificacion || 0), 0) / reviews.length).toFixed(1)}
                      </div>
                      <div className={styles.starsDisplay}>
                        {'⭐'.repeat(Math.round(reviews.reduce((acc, r) => acc + (r.calificacion || 0), 0) / reviews.length))}
                      </div>
                      <div className={styles.totalReviews}>
                        {reviews.length} reseñ{reviews.length === 1 ? 'a' : 'as'}
                      </div>
                    </div>

                    {/* Barras de porcentaje por estrellas */}
                    <div className={styles.ratingBars}>
                      {[5, 4, 3, 2, 1].map(star => {
                        const count = reviews.filter(r => r.calificacion === star).length;
                        const percentage = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
                        return (
                          <div key={star} className={styles.ratingBar}>
                            <span className={styles.starLabel}>{star} ⭐</span>
                            <div className={styles.barContainer}>
                              <div className={styles.barFill} style={{ width: `${percentage}%` }} />
                            </div>
                            <span className={styles.percentage}>{percentage}%</span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Lista de reseñas */}
                    <div className={styles.reviewsList}>
                      {reviews.map((review, index) => (
                        <div key={index} className={styles.reviewCard}>
                          <div className={styles.reviewHeader}>
                            <span className={styles.reviewAuthor}>{review.nombre_usuario || 'Anónimo'}</span>
                            <span className={styles.reviewRating}>⭐ {review.calificacion || 0}</span>
                          </div>
                          <p className={styles.reviewText}>{review.comentario}</p>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className={styles.noData}>No hay reseñas todavía</p>
                )}
              </div>

              {/* Columna derecha: Formulario de reseña */}
              <div className={styles.reviewFormColumn}>
                {productId && (
                  <ReviewForm 
                    productId={productId} 
                    onReviewSubmitted={onReviewSubmitted}
                    isMobile={isMobile}
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
