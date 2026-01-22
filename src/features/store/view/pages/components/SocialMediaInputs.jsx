import { IconBrandWhatsapp } from '@tabler/icons-react';
import styles from './_social-inputs.module.css';

export const SocialMediaInputs = ({ storeData, handleSocialMediaChange, fieldErrors = {} }) => {
  return (
    <div className={styles["form-section"]}>
      <h2>
        <IconBrandWhatsapp size={24} style={{ marginRight: '10px' }} />
        Redes Sociales (WhatsApp requerido)
      </h2>
      <p className={styles["section-subtitle"]}>Conecta tus redes sociales para que los clientes puedan seguirte</p>
      
      <div className={styles["form-group"]}>
        <div className={styles["social-input"]}>
          <div className={styles["social-prefix"]}>
            <span className={styles["social-logo"] + " " + styles["facebook"]}></span>
            <span>Facebook</span>
          </div>
          <input
            type="text"
            id="facebook"
            name="facebook"
            value={storeData.socialMedia.facebook}
            onChange={handleSocialMediaChange}
            placeholder="https://facebook.com/tu-pagina"
            maxLength={200}
          />
        </div>
        <small className={styles["form-help"]}>URL completa de tu página de Facebook</small>
      </div>

      <div className={styles["form-group"]}>
        <div className={styles["social-input"]}>
          <div className={styles["social-prefix"]}>
            <span className={styles["social-logo"] + " " + styles["instagram"]}></span>
            <span>Instagram</span>
          </div>
          <input
            type="text"
            id="instagram"
            name="instagram"
            value={storeData.socialMedia.instagram}
            onChange={handleSocialMediaChange}
            placeholder="https://instagram.com/tu_usuario"
            maxLength={200}
          />
        </div>
        <small className={styles["form-help"]}>URL completa de tu perfil de Instagram</small>
      </div>

      <div className={styles["form-group"]}>
        <div className={styles["social-input"]}>
          <div className={styles["social-prefix"]}>
            <span className={styles["social-logo"] + " " + styles["tiktok"]}></span>
            <span>TikTok</span>
          </div>
          <input
            type="text"
            id="tiktok"
            name="tiktok"
            value={storeData.socialMedia.tiktok}
            onChange={handleSocialMediaChange}
            placeholder="https://tiktok.com/@tu_usuario"
            maxLength={200}
          />
        </div>
        <small className={styles["form-help"]}>URL completa de tu perfil de TikTok</small>
      </div>

      <div className={styles["form-group"]}>
        <div className={styles["social-input"]}>
          <div className={styles["social-prefix"]}>
            <span className={styles["social-logo"] + " " + styles["whatsapp"]}></span>
            <span>WhatsApp <span style={{color: '#e74c3c', fontWeight: 'bold'}}>*</span></span>
          </div>
          <input
            type="text"
            id="whatsapp"
            name="whatsapp"
            value={storeData.socialMedia.whatsapp}
            onChange={handleSocialMediaChange}
            placeholder="+34123456789"
            maxLength={20}
            required
          />
        </div>
        {fieldErrors.whatsapp && (
          <small className={styles["form-error"]} style={{color: '#e74c3c', display: 'block', marginTop: '5px'}}>
            {fieldErrors.whatsapp}
          </small>
        )}
        <small className={styles["form-help"]}>Número de WhatsApp con código de país</small>
      </div>
    </div>
  );
};