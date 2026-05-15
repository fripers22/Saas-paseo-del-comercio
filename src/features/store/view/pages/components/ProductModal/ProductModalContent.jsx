import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';
import { ProductModalReviewsSection } from './ProductModalReviewsSection';
import { WhatsAppIcon, InstagramIcon, FacebookIcon } from './ProductModalIcons';

export function ProductModalContent({
  product,
  store,
  images,
  selectedImage,
  setSelectedImage,
  formatPriceCOP,
  reviewMessage,
  handleSubmitReview,
  reviewForm,
  setReviewForm,
  submittingReview,
  reviews,
  loadingReviews,
  handleContact,
  handleInstagram,
  handleFacebook,
  handleShare,
  copied,
}) {
  return (
    <div className="product-modal-grid">
      <div className="product-modal-image-section">
        <div className="product-modal-main-image">
          <img src={buildImageUrl(images[selectedImage], 'mdlarge')} alt={product.name} />
        </div>
        {images.length > 1 && (
          <div className="product-modal-thumbnails">
            {images.map((img, idx) => (
              <button
                key={idx}
                className={`thumbnail ${idx === selectedImage ? 'active' : ''}`}
                onClick={() => setSelectedImage(idx)}
              >
                <img src={buildImageUrl(img, 'tiny')} alt={`${product.name} vista ${idx + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="product-modal-info">
        <div className="product-modal-header">
          <h2 className="product-modal-title">{product.name}</h2>
          <div className="product-modal-rating">
            <span className="stars">{'⭐'.repeat(Math.round(product.rating))}</span>
            <span className="rating-text">
              {product.rating} ({product.reviewCount} reseñas)
            </span>
          </div>
        </div>

        <div className="product-modal-price">
          <span className="current-price">{formatPriceCOP(product.price)}</span>
        </div>

        <div className="product-modal-description">
          <h3>Descripción</h3>
          <p>{product.description}</p>
        </div>

        {product.etiquetas && product.etiquetas.length > 0 && (
          <div className="product-modal-tags">
            <h3>🏷️ Etiquetas</h3>
            <div className="tags-container">
              {product.etiquetas.map((etiqueta) => (
                <span
                  key={etiqueta.id}
                  className="product-tag"
                  style={{
                    backgroundColor: `${etiqueta.color}20`,
                    border: `2px solid ${etiqueta.color}`,
                    color: etiqueta.color,
                  }}
                >
                  {etiqueta.icono && <span className="tag-icon">{etiqueta.icono}</span>}
                  <span className="tag-name">{etiqueta.nombre}</span>
                </span>
              ))}
            </div>
          </div>
        )}

        {product.caracteristicas && product.caracteristicas.length > 0 && (
          <div className="product-modal-details">
            <h3>📋 Detalles Adicionales</h3>
            <div className="details-list">
              {product.caracteristicas.map((caracteristica) => (
                <div key={caracteristica.id} className="detail-item">
                  <div className="detail-icon">📄</div>
                  <div className="detail-content">
                    <strong>{caracteristica.nombre}</strong>
                    <p>{caracteristica.valor}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {store && (
          <div className="product-modal-store">
            <h3>Vendido por</h3>
            <div className="store-info">
              <span className="store-name">{store.name}</span>
              {store.rating && (
                <span className="store-rating">
                  ⭐ {store.rating} ({store.reviewCount} reseñas)
                </span>
              )}
            </div>
          </div>
        )}

        <ProductModalReviewsSection
          reviewMessage={reviewMessage}
          handleSubmitReview={handleSubmitReview}
          reviewForm={reviewForm}
          setReviewForm={setReviewForm}
          submittingReview={submittingReview}
          reviews={reviews}
          loadingReviews={loadingReviews}
        />

        <div className="product-modal-actions">
          {store?.whatsapp && (
            <button className="btn-contact btn-whatsapp" onClick={handleContact}>
              <WhatsAppIcon />
              Contactar por WhatsApp
            </button>
          )}

          <div className="social-actions">
            {store?.instagram && (
              <button className="btn-social btn-instagram" onClick={handleInstagram} title="Instagram">
                <InstagramIcon />
              </button>
            )}
            {store?.facebook && (
              <button className="btn-social btn-facebook" onClick={handleFacebook} title="Facebook">
                <FacebookIcon />
              </button>
            )}
            <button className="btn-social btn-share" onClick={handleShare} title="Copiar enlace">
              {copied ? '✓' : '📋'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}