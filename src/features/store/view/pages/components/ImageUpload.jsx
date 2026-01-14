import { IconPhoto, IconCheck, IconTrash } from '@tabler/icons-react';
import styles from './_image-upload.module.css';

export const ImageUpload = ({
  logoPreview,
  bannerPreview,
  handleLogoUpload,
  handleBannerUpload,
  setLogoPreview,
  setBannerPreview,
  setStoreData
}) => {
  const removeLogo = () => {
    setLogoPreview('');
    setStoreData(prev => ({ ...prev, logo: '' }));
  };

  const removeBanner = () => {
    setBannerPreview('');
    setStoreData(prev => ({ ...prev, banner: '' }));
  };

  return (
    <div className={styles["form-section"]}>
      <h2>
        <IconPhoto size={24} style={{ marginRight: '10px' }} />
        Imágenes de la Tienda
      </h2>
      <p className={styles["section-subtitle"]}>Sube imágenes para personalizar tu tienda (opcional, máximo 5MB cada una)</p>
      
      <div className={styles["image-upload-group"]}>
        <div className={styles["image-upload"]}>
          <label>Logo de la Tienda</label>
          <div className={styles["upload-area"]}>
            {logoPreview ? (
              <>
                <img src={logoPreview} alt="Logo preview" className={styles["image-preview"]} />
                <p className={styles["upload-success"]}>
                  <IconCheck size={16} style={{ marginRight: '5px' }} />
                  Logo subido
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
        </div>

        <div className={styles["image-upload"]}>
          <label>Banner de la Tienda</label>
          <div className={styles["upload-area"]}>
            {bannerPreview ? (
              <>
                <img src={bannerPreview} alt="Banner preview" className={styles["image-preview"]} />
                <p className={styles["upload-success"]}>
                  <IconCheck size={16} style={{ marginRight: '5px' }} />
                  Banner subido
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