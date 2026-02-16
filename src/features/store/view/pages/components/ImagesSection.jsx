import React from 'react';
import styles from './ImagesSection.module.css';

const ImagesSection = ({ imagePreviews, onImageUpload, onRemoveImage, LIMITS, fieldErrors = {} }) => {
  const maxImages = LIMITS?.IMAGES?.max || 5;
  const maxSizeMB = LIMITS?.IMAGES?.sizeInMB || 5;
  
  // 🐛 Debug: Verificar qué datos están llegando
  console.log('📸 ImagesSection - imagePreviews:', imagePreviews);
  console.log('📸 ImagesSection - tipo de datos:', imagePreviews.map(img => typeof img));
  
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
              {imagePreviews.map((image, index) => {
                // Obtener URL segura (normalizar si es objeto)
                const imageUrl = typeof image === 'object' && image !== null
                  ? (image.url_imagen || image.url_medium || image.url || image.src || '')
                  : (typeof image === 'string' ? image : '');
                
                console.log(`🖼️ Preview ${index}:`, imageUrl);
                
                return (
                  <div key={index} className={styles.imageCard}>
                    {imageUrl ? (
                      <img 
                        src={imageUrl} 
                        alt={`Preview ${index + 1}`}
                        onError={(e) => {
                          console.error(`❌ Error cargando imagen ${index}:`, imageUrl);
                          e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="%23ddd"/><text x="50%" y="50%" text-anchor="middle" fill="%23999">Error</text></svg>';
                        }}
                      />
                    ) : (
                      <div className={styles.imagePlaceholder}>
                        ⚠️ URL inválida
                      </div>
                    )}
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
                );
              })}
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