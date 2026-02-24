import { IconPhoto, IconCheck, IconTrash, IconLoader } from '@tabler/icons-react';
import styles from './_image-upload.module.css';

export const ImageUpload = ({
  logoPreview,
  bannerPreview,
  handleLogoUpload,
  handleBannerUpload,
  setLogoPreview,
  setBannerPreview,
  setStoreData,
  uploading = false,
  compressionProgress = '',
  fieldErrors = {}
}) => {
  const removeLogo = () => {
    setLogoPreview('');
    setStoreData(prev => ({ ...prev, logo: '', logoData: undefined }));
  };

  const removeBanner = () => {
    setBannerPreview('');
    setStoreData(prev => ({ ...prev, banner: '', bannerData: undefined }));
  };

  return (
    <div className={styles["form-section"]}>
      <h2>
        <IconPhoto size={24} style={{ marginRight: '10px' }} />
        imagenes
      </h2>
      <p className={styles["section-subtitle"]}>Sube el logo de tu tienda (obligatorio) y un banner (opcional)</p>
      
      <div className={styles["image-upload-group"]}>
        <div className={styles["image-upload"]} style={{ gridColumn: '1 / -1' }}>
          <label>Logo de la Tienda *</label>
          <div 
            id="logo-upload"
            className={styles["upload-area"]}
            style={fieldErrors.logo ? { borderColor: '#f44336', boxShadow: '0 0 0 2px rgba(244, 67, 54, 0.1)' } : {}}
          >
            {uploading ? (
              <>
                <IconLoader size={48} color="var(--gold-accent)" style={{ marginBottom: '15px', animation: 'spin 1s linear infinite' }} />
                <p>{compressionProgress || 'Subiendo imagen...'}</p>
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
            <small style={{ color: '#f44336', fontWeight: 'bold', display: 'block', marginTop: '10px' }}>
              {fieldErrors.logo}
            </small>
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
    </div>
  );
};