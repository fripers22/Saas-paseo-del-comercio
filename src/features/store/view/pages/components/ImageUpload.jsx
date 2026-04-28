import { IconPhoto, IconCheck, IconTrash, IconLoader } from '@tabler/icons-react';
import styles from './_image-upload.module.css';

export const ImageUpload = ({
  flat = false,
  unified = false,
  logoPreview,
  bannerPreview,
  handleLogoUpload,
  handleBannerUpload,
  setLogoPreview,
  setBannerPreview,
  setStoreData,
  uploading = false,
  compressionProgress = '',
  fieldErrors = {},
  showImageErrorModal = false,
  setShowImageErrorModal = () => {},
  imageErrorMessages = [],
  imageErrorSuggestion = ''
}) => {
  const removeLogo = () => {
    setLogoPreview('');
    setStoreData(prev => ({ ...prev, logo: '', logoData: undefined }));
  };

  const removeBanner = () => {
    setBannerPreview('');
    setStoreData(prev => ({ ...prev, banner: '', bannerData: undefined }));
  };

  const content = (
    <>
      <h2 className={styles["image-section-title"]}>
        <IconPhoto size={24} style={{ marginRight: '10px' }} />
        imagenes
      </h2>
      <p className={styles["section-subtitle"]}>Sube el logo de tu tienda (obligatorio) y un banner (opcional)</p>
      
      <div className={styles["image-upload-group"]}>
        <div className={styles["image-upload"]} style={{ gridColumn: '1 / -1' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <label>Logo de la Tienda *</label>
            <span style={{ 
              fontSize: '14px', 
              fontWeight: '600', 
              color: logoPreview ? '#10b981' : '#6b7280',
              padding: '4px 12px',
              borderRadius: '6px',
              background: logoPreview ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)'
            }}>
              {logoPreview ? '1/1' : '0/1'}
            </span>
          </div>
          <div 
            id="logo-upload"
            className={styles["upload-area"]}
            style={fieldErrors.logo ? { borderColor: '#f44336', boxShadow: '0 0 0 2px rgba(244, 67, 54, 0.1)' } : {}}
          >
            {uploading ? (
              <>
                <IconLoader size={48} color="var(--gold-accent)" style={{ marginBottom: '15px', animation: 'spin 1s linear infinite' }} />
                <p>{compressionProgress || 'Subiendo imagen...'}</p>
                {compressionProgress && (
                  <div style={{
                    width: '100%',
                    height: '4px',
                    backgroundColor: 'rgba(0, 0, 0, 0.1)',
                    borderRadius: '2px',
                    marginTop: '12px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      backgroundColor: 'var(--gold-accent)',
                      animation: 'progress 1.5s ease-in-out infinite',
                      width: '30%'
                    }} />
                  </div>
                )}
              </>
            ) : logoPreview ? (
              <>
                <img 
                  src={logoPreview} 
                  alt="Logo preview" 
                  className={styles["image-preview"]}
                />
                <p className={styles["upload-success"]}>
                  <IconCheck size={16} style={{ marginRight: '5px' }} />
                  Logo subido correctamente
                </p>
                <p className={styles["upload-hint"]}>Toca para cambiar</p>
              </>
            ) : (
              <>
                <IconPhoto size={48} color="var(--gold-accent)" style={{ marginBottom: '15px' }} />
                <p>Arrastra o haz clic para subir</p>
                <p className={styles["upload-hint"]}>Recomendado: Cuadrado, mínimo 400x400 px</p>
                <p className={styles["upload-hint"]} style={{ fontSize: '12px', marginTop: '8px', color: '#9ca3af' }}>
                  ✅ Formatos: JPG, PNG, WEBP • ✅ Máximo: 2MB
                </p>
              </>
            )}
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => handleLogoUpload(e, setStoreData)}
              className={styles["file-input"]}
              disabled={uploading}
            />
          </div>
          {logoPreview && (
            <button 
              type="button" 
              className={styles["btn-remove"]}
              onClick={removeLogo}
            >
              <IconTrash size={16} style={{ marginRight: '5px' }} />
              Eliminar logo
            </button>
          )}
          {fieldErrors.logo && (
            <div style={{ 
              color: '#f44336', 
              fontWeight: 'bold', 
              display: 'block', 
              marginTop: '10px',
              padding: '10px 12px',
              backgroundColor: 'rgba(244, 67, 54, 0.1)',
              borderRadius: '6px',
              fontSize: '14px',
              lineHeight: '1.5',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word'
            }}>
              {fieldErrors.logo}
            </div>
          )}
        </div>

        <div className={styles["image-upload"]} style={{ display: 'none' }}>
          <label>Banner de la Tienda (opcional)</label>
          <div className={styles["upload-area"]}>
            {uploading ? (
              <>
                <IconLoader size={48} color="var(--gold-accent)" style={{ marginBottom: '15px', animation: 'spin 1s linear infinite' }} />
                <p>Subiendo imagen...</p>
              </>
            ) : bannerPreview ? (
              <>
                <img src={bannerPreview} alt="Banner preview" className={styles["image-preview"]} />
                <p className={styles["upload-success"]}>
                  <IconCheck size={16} style={{ marginRight: '5px' }} />
                  Banner subido correctamente
                </p>
                <p className={styles["upload-hint"]}>Toca para cambiar</p>
              </>
            ) : (
              <>
                <IconPhoto size={48} color="var(--gold-accent)" style={{ marginBottom: '15px' }} />
                <p>Arrastra o haz clic para subir</p>
                <p className={styles["upload-hint"]}>Recomendado: 1200x300 px</p>
              </>
            )}
            <input 
              type="file" 
              accept="image/*"
              onChange={(e) => handleBannerUpload(e, setStoreData)}
              className={styles["file-input"]}
              disabled={uploading}
            />
          </div>
          {bannerPreview && (
            <button 
              type="button" 
              className={styles["btn-remove"]}
              onClick={removeBanner}
            >
              <IconTrash size={16} style={{ marginRight: '5px' }} />
              Eliminar banner
            </button>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes progress {
          0% { width: 0%; }
          50% { width: 100%; }
          100% { width: 0%; }
        }
      `}</style>
    </>
  );

  if (unified) {
    return content;
  }

  return <div className={`${styles["form-section"]} ${flat ? styles["flat-section"] : ''}`}>{content}</div>;
};