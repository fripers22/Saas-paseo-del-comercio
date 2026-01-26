import React, { useState, useEffect } from 'react';
import { IconBrandWhatsapp, IconExternalLink, IconAlertTriangle, IconCheck, IconX } from '@tabler/icons-react';
import styles from './_social-inputs.module.css';
import { validateAndFormatWhatsApp } from '../../../../../shared/utils/whatsappHelpers';

export const SocialMediaInputs = ({ storeData, handleSocialMediaChange, fieldErrors = {} }) => {
  const [whatsappValidation, setWhatsappValidation] = useState({ valid: null, error: null });

  // Validación en tiempo real del WhatsApp
  useEffect(() => {
    if (storeData.socialMedia.whatsapp) {
      const result = validateAndFormatWhatsApp(storeData.socialMedia.whatsapp);
      setWhatsappValidation({
        valid: result.valid,
        error: result.error,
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
        <div className={styles["social-input"]} style={{ position: 'relative' }}>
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
            placeholder="+57 300 123 4567"
            maxLength={30}
            required
            style={{
              paddingRight: '80px',
              borderColor: whatsappValidation.valid === true 
                ? '#26a269' 
                : whatsappValidation.valid === false 
                ? '#e01b24' 
                : undefined
            }}
          />
          {/* Indicador de validación en tiempo real */}
          {storeData.socialMedia.whatsapp && (
            <div style={{
              position: 'absolute',
              right: '50px',
              top: '50%',
              transform: 'translateY(-50%)',
              display: 'flex',
              alignItems: 'center'
            }}>
              {whatsappValidation.valid === true ? (
                <IconCheck size={20} color="#26a269" />
              ) : whatsappValidation.valid === false ? (
                <IconX size={20} color="#e01b24" />
              ) : null}
            </div>
          )}
          {/* Botón de verificación */}
          <button
            type="button"
            onClick={handleTestWhatsApp}
            disabled={!whatsappValidation.valid}
            style={{
              position: 'absolute',
              right: '10px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: whatsappValidation.valid ? 'var(--color-accent-primary)' : '#ccc',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '6px 10px',
              cursor: whatsappValidation.valid ? 'pointer' : 'not-allowed',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              color: 'white',
              fontSize: '0.85rem',
              transition: 'all 0.2s ease'
            }}
            title={whatsappValidation.valid ? 'Probar enlace de WhatsApp' : 'Ingresa un número válido primero'}
          >
            <IconExternalLink size={16} />
          </button>
        </div>
        
        {/* Mensaje de error de validación en tiempo real */}
        {whatsappValidation.valid === false && whatsappValidation.error && (
          <small className={styles["form-error"]} style={{color: '#e01b24', display: 'block', marginTop: '5px'}}>
            {whatsappValidation.error}
          </small>
        )}
        
        {/* Error del formulario general */}
        {fieldErrors.whatsapp && (
          <small className={styles["form-error"]} style={{color: '#e74c3c', display: 'block', marginTop: '5px'}}>
            {fieldErrors.whatsapp}
          </small>
        )}
        
        {/* Advertencia sobre WhatsApp Business */}
        <div style={{
          display: 'flex',
          alignItems: 'start',
          gap: '8px',
          marginTop: '10px',
          padding: '12px',
          backgroundColor: 'var(--color-warning, #fff3cd)',
          border: '1px solid var(--color-warning, #ffc107)',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.9rem',
          lineHeight: '1.4'
        }}>
          <IconAlertTriangle size={20} color="#f5a623" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <strong style={{ color: 'var(--color-text-primary, #1a1a1a)' }}>Recomendación importante:</strong>
            <p style={{ margin: '4px 0 0 0', color: 'var(--color-text-primary, #1a1a1a)' }}>
              Utiliza <strong>WhatsApp Business</strong> para evitar bloqueos de tu cuenta personal por parte de META. 
              WhatsApp Business está diseñado para uso comercial y ofrece mejores herramientas para atención al cliente.
            </p>
          </div>
        </div>
        
        <small className={styles["form-help"]}>
          Número con código de país (+57, +34, +52, etc.) o URL de WhatsApp
        </small>
      </div>
    </div>
  );
};