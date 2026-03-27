import React, { useState, useEffect } from 'react';
import { IconBrandWhatsapp, IconExternalLink, IconAlertTriangle } from '@tabler/icons-react';
import styles from './_social-inputs.module.css';
import { validateAndFormatWhatsApp } from '../../../../../shared/utils/whatsappHelpers';
import { PhoneInput } from './PhoneInput';

export const SocialMediaInputs = ({ storeData, handleSocialMediaChange, fieldErrors = {}, flat = false, unified = false }) => {
  const [whatsappValidation, setWhatsappValidation] = useState({ valid: null, error: null });

  // Validación en tiempo real del WhatsApp
  useEffect(() => {
    if (storeData.socialMedia.whatsapp) {
      const result = validateAndFormatWhatsApp(storeData.socialMedia.whatsapp);
      setWhatsappValidation({
        valid: result.valid,
        error: result.valid === false ? result.error : null, // Solo mostrar error si es inválido
        url: result.url
      });
    } else {
      setWhatsappValidation({ valid: null, error: null, url: null });
    }
  }, [storeData.socialMedia.whatsapp]);

  // Abrir WhatsApp para verificar
  const handleTestWhatsApp = () => {
    if (whatsappValidation.valid && whatsappValidation.url) {
      window.open(whatsappValidation.url, '_blank');
    }
  };
  const content = (
    <>
      <div className={styles["section-header"]}>
        <h2>
          <span className={styles['title-content']}>
            <IconBrandWhatsapp size={24} />
            <span>Redes Sociales</span>
          </span>
        </h2>
        <span className={styles["whatsapp-required"]}>WhatsApp requerido</span>
      </div>
      <p className={styles["section-subtitle"]}>Conecta tus redes sociales para que los clientes puedan seguirte</p>

      <div className={styles["social-grid"]}>
        <div className={`${styles["social-item"]} ${styles["social-item-primary"]}`}>
          <div className={styles["social-label"]}>
            <IconBrandWhatsapp size={24} style={{ color: '#25D366' }} />
            <span>WhatsApp <span style={{color: '#e74c3c', fontWeight: 'bold'}}>*</span></span>
          </div>
          <div className={styles["form-group"]}>
            <PhoneInput
              value={storeData.socialMedia.whatsapp}
              onChange={(value) => handleSocialMediaChange({ target: { name: 'whatsapp', value } })}
              placeholder="Número de teléfono"
              required
              error={fieldErrors.whatsapp || (whatsappValidation.valid === false && whatsappValidation.error ? whatsappValidation.error : '')}
              showValidation={true}
              compact={true}
            />
            <small className={`${styles["form-help"]} ${styles["whatsapp-help"]}`}>Selecciona el código de país a la izquierda y escribe tu número</small>
          </div>

          {whatsappValidation.valid && whatsappValidation.url && (
            <button
              type="button"
              onClick={handleTestWhatsApp}
              className={styles["test-whatsapp-btn"]}
              title="Probar enlace de WhatsApp"
            >
              <IconExternalLink size={16} />
              Probar WhatsApp
            </button>
          )}

          <div className={styles["whatsapp-warning"]}>
            <IconAlertTriangle size={16} />
            <p>
              <strong>Tip:</strong> Usa <strong>WhatsApp Business</strong> para evitar bloqueos y tener mejor atención al cliente.
            </p>
          </div>
        </div>

        <div className={styles["social-item"]}>
          <div className={styles["social-label"]}>
            <span className={styles["social-logo"] + " " + styles["facebook"]}></span>
            <span>Facebook</span>
          </div>
          <div className={styles["form-group"]}>
            <input
              type="text"
              id="facebook"
              name="facebook"
              value={storeData.socialMedia.facebook}
              onChange={handleSocialMediaChange}
              placeholder="https://facebook.com/tu-pagina"
              maxLength={200}
              className={styles["full-width-input"]}
            />
            <small className={`${styles["form-help"]} ${styles["social-url-help"]}`}>URL completa de tu página de Facebook</small>
          </div>
        </div>

        <div className={styles["social-item"]}>
          <div className={styles["social-label"]}>
            <span className={styles["social-logo"] + " " + styles["instagram"]}></span>
            <span>Instagram</span>
          </div>
          <div className={styles["form-group"]}>
            <input
              type="text"
              id="instagram"
              name="instagram"
              value={storeData.socialMedia.instagram}
              onChange={handleSocialMediaChange}
              placeholder="https://instagram.com/tu_usuario"
              maxLength={200}
              className={styles["full-width-input"]}
            />
            <small className={`${styles["form-help"]} ${styles["social-url-help"]}`}>URL completa de tu perfil de Instagram</small>
          </div>
        </div>

        <div className={styles["social-item"]}>
          <div className={styles["social-label"]}>
            <span className={styles["social-logo"] + " " + styles["tiktok"]}></span>
            <span>TikTok</span>
          </div>
          <div className={styles["form-group"]}>
            <input
              type="text"
              id="tiktok"
              name="tiktok"
              value={storeData.socialMedia.tiktok}
              onChange={handleSocialMediaChange}
              placeholder="https://tiktok.com/@tu_usuario"
              maxLength={200}
              className={styles["full-width-input"]}
            />
            <small className={`${styles["form-help"]} ${styles["social-url-help"]}`}>URL completa de tu perfil de TikTok</small>
          </div>
        </div>
      </div>
    </>
  );

  if (unified) {
    return content;
  }

  return <div className={`${styles["form-section"]} ${flat ? styles["flat-section"] : ''}`}>{content}</div>;
};