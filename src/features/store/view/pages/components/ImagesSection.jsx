import React from 'react';
import styles from './ImagesSection.module.css';

const ImagesSection = ({ imagePreviews, onImageUpload, onRemoveImage }) => {
  return (
    <div className={styles.section}>
      <h2> Imágenes del Producto</h2>
      
      <div className={styles.imageUpload}>
        <label>Imágenes (Máximo 5)</label>
        <div className={styles.imageUploadArea}>
          {imagePreviews.length === 0 ? (
            <>
              <div className={styles.uploadIcon}>📷</div>
              <p>Arrastra o haz clic para subir imágenes</p>
              <small>Formatos: JPG, PNG, GIF • Máx. 5MB</small>
            </>
          ) : (
            <div className={styles.uploadPreview}>
              <div className={styles.uploadIcon}>📷</div>
              <div className={styles.uploadText}>
                <p>{imagePreviews.length} imagen(es) subida(s)</p>
                <small>Haz clic para cambiar o agregar más (máx. 5)</small>
              </div>
            </div>
          )}
          <input 
            type="file" 
            accept="image/*"
            onChange={onImageUpload}
            multiple
            disabled={imagePreviews.length >= 5}
          />
        </div>
        
        {imagePreviews.length > 0 && (
          <div className={styles.imagePreviewsContainer}>
            <div className={styles.imagesGrid}>
              {imagePreviews.map((image, index) => (
                <div key={index} className={styles.imageCard}>
                  <img src={image} alt={`Preview ${index + 1}`} />
                  <button 
                    type="button" 
                    onClick={() => onRemoveImage(index)}
                    className={styles.btnRemoveImage}
                  >
                    ×
                  </button>
                  {index === 0 && (
                    <div className={styles.imagePrimaryBadge}>Principal</div>
                  )}
                </div>
              ))}
            </div>
            {imagePreviews.length >= 5 && (
              <p className={styles.imageUploadWarning}>⚠️ Límite de 5 imágenes alcanzado</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImagesSection;