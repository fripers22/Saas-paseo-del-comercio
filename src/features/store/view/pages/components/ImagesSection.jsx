import React from 'react';
import styles from './ImagesSection.module.css';

const ImagesSection = ({ imagePreviews, onImageUpload, onRemoveImage, LIMITS, fieldErrors = {} }) => {
  const maxImages = LIMITS?.IMAGES?.max || 5;
  const maxSizeMB = LIMITS?.IMAGES?.sizeInMB || 5;
  
  return (
    <div className={styles.section} id="images-section">
      <h2> Imágenes del Producto ({imagePreviews.length}/{maxImages}) *</h2>
      
      <div className={styles.imageUpload}>
        <label>Imágenes (Máximo {maxImages}) *</label>
        <div className={`${styles.imageUploadArea} ${fieldErrors.images ? styles.uploadError : ''}`}>
          {imagePreviews.length === 0 ? (
            <>
              <div className={styles.uploadIcon}>📷</div>
              <p>Arrastra o haz clic para subir imágenes</p>
              <small>Formatos: JPG, PNG, GIF • Máx. {maxSizeMB}MB por imagen</small>
            </>
          ) : (
            <div className={styles.uploadPreview}>
              <div className={styles.uploadIcon}>📷</div>
              <div className={styles.uploadText}>
                <p>{imagePreviews.length} imagen(es) subida(s)</p>
                <small>
                  {imagePreviews.length < maxImages 
                    ? `Haz clic para agregar más (máx. ${maxImages})` 
                    : `Límite alcanzado (${maxImages} imágenes)`
                  }
                </small>
              </div>
            </div>
          )}
          <input 
            type="file" 
            accept="image/*"
            onChange={onImageUpload}
            multiple
            disabled={imagePreviews.length >= maxImages}
          />
        </div>
        {fieldErrors.images && (
          <small className={styles.errorText}>{fieldErrors.images}</small>
        )}
        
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