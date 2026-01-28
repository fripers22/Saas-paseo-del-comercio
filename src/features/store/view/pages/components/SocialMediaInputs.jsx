import React, { useState, useEffect } from 'react';
import { IconBrandWhatsapp, IconExternalLink, IconAlertTriangle, IconCheck, IconX } from '@tabler/icons-react';
import styles from './_social-inputs.module.css';
import { validateAndFormatWhatsApp } from '../../../../../shared/utils/whatsappHelpers';
import { PhoneInput } from './PhoneInput';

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
        <label htmlFor="whatsapp" style={{ 
          display: 'flex', 
          alignItems: 'center', 
          gap: '8px',
          marginBottom: '8px',
          fontSize: 'var(--font-size-base)',
          fontWeight: 'var(--font-weight-medium)'
        }}>
          <IconBrandWhatsapp size={20} />
          WhatsApp <span style={{color: '#e74c3c', fontWeight: 'bold'}}>*</span>
        </label>

        <PhoneInput
          value={storeData.socialMedia.whatsapp}
          onChange={(value) => handleSocialMediaChange({ target: { name: 'whatsapp', value } })}
          placeholder="Número de teléfono"
          required
          error={fieldErrors.whatsapp || (whatsappValidation.valid === false ? whatsappValidation.error : '')}
          showValidation={true}
        />

        {/* Botón de verificación */}
        {whatsappValidation.valid && whatsappValidation.url && (
          <button
            type="button"
            onClick={handleTestWhatsApp}
            style={{
              marginTop: '8px',
              background: 'var(--color-accent-primary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '8px 16px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: 'white',
              fontSize: '0.9rem',
              transition: 'all 0.2s ease',
              fontWeight: 'var(--font-weight-medium)'
            }}
            onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
            onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            title="Probar enlace de WhatsApp"
          >
            <IconExternalLink size={16} />
            Probar WhatsApp
          </button>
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
      </div>
    </div>
  );
};