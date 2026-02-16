import React, { useEffect } from 'react';
import DashboardStarRating from './DashboardStarRating';
import { selectBestImageUrl } from '@/components/OptimizedImage';

export default function ProductModal({ product, onClose }) {
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [onClose]);

  // Modal de producto usa 'large' (1600px) para máxima calidad visual
  const imageUrl = selectBestImageUrl(product.image, 'large');

  return (
    <div className="product-modal-overlay" onClick={onClose}>
      <div className="product-modal-container" onClick={e => e.stopPropagation()}>
        <div className="product-modal-header">
          <img src={imageUrl} alt={product.name} className="product-modal-image" />
          <button onClick={onClose} className="product-modal-close">✕</button>
        </div>
        <div className="product-modal-content">
          <h2 className="product-modal-title">{product.name}</h2>
          <div className="product-modal-meta">
            <DashboardStarRating rating={product.rating} showCount={true} count={product.reviewCount} />
            <span className="product-modal-views-badge">{product.clicks} vistas</span>
          </div>
          <div className="product-modal-description">
            <h3 className="product-modal-description-title">Descripción del Producto</h3>
            <p className="product-modal-description-text">
              Este es un excelente producto de alta calidad que ofrece características premium para satisfacer las necesidades de nuestros clientes más exigentes.
            </p>
          </div>
          <div className="product-modal-stats">
            <div className="product-modal-stat-card blue">
              <div className="product-modal-stat-value blue">{product.rating}</div>
              <div className="product-modal-stat-label">Rating</div>
            </div>
            <div className="product-modal-stat-card green">
              <div className="product-modal-stat-value green">{product.reviewCount}</div>
              <div className="product-modal-stat-label">Reviews</div>
            </div>
            <div className="product-modal-stat-card yellow">
              <div className="product-modal-stat-value yellow">{product.clicks}</div>
              <div className="product-modal-stat-label">Vistas</div>
            </div>
          </div>
          <div className="product-modal-actions">
            <button onClick={onClose} className="product-modal-btn secondary">Cerrar</button>
            <button className="product-modal-btn primary">Editar Producto</button>
          </div>
        </div>
      </div>
    </div>
  );
}
