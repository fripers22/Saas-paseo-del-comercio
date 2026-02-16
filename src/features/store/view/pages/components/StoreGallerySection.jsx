import React, { useState } from 'react';
import { IconPhoto, IconTrash, IconX } from '@tabler/icons-react';
import styles from './_store-gallery.module.css';

export const StoreGallerySection = ({ 
  galleryImages = [], 
  onAddImages, 
  onRemoveImage, 
  maxImages = 10,
  fieldErrors = {}
}) => {
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onAddImages(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onAddImages(e.target.files);
    }
  };

  const canAddMore = galleryImages.length < maxImages;

  return (
    <div className={styles["form-section"]}>
      <h2>
        <span className={styles['title-content']}>
          <IconPhoto size={24} />
          <span>Galerías de tu Tienda</span>
        </span>
      </h2>
      <p className={styles["section-subtitle"]}>
        Sube fotos de tu tienda, productos o ambiente. Máx. {maxImages} imágenes
      </p>

      <div 
        className={`${styles["upload-area"]} ${dragActive ? styles["active"] : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <IconPhoto size={48} style={{ color: 'var(--gold-accent)', marginBottom: '15px' }} />
        <p style={{ fontSize: '1.1rem', fontWeight: '600', marginBottom: '8px' }}>
          {canAddMore ? 'Arrastra fotos aquí o haz clic' : 'Límite de imágenes alcanzado'}
        </p>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {galleryImages.length}/{maxImages} imágenes
        </p>
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleChange}
          className={styles["file-input"]}
          disabled={!canAddMore}
        />
      </div>

      {fieldErrors.gallery && (
        <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '10px' }}>
          {fieldErrors.gallery}
        </small>
      )}

      {galleryImages.length > 0 && (
        <div className={styles["gallery-grid"]}>
          {galleryImages.map((image, index) => (
            <div key={index} className={styles["gallery-item"]}>
              <img src={image} alt={`Galería ${index + 1}`} />
              <button
                type="button"
                className={styles["remove-btn"]}
                onClick={() => onRemoveImage(index)}
                title="Eliminar imagen"
              >
                <IconTrash size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
