/**
 * =========================================
 * COMPONENTE: MarketingTeamLeft
 * =========================================
 * 
 * Sección izquierda del modal
 * Muestra info general del equipo y botón WhatsApp
 */

import React from 'react';
import styles from '../styles/ContactModal.module.css';

export const MarketingTeamLeft = ({ config, whatsappUrl, loading }) => {
  if (loading) {
    return (
      <div className={styles.leftSection}>
        <div className={styles.loadingContainer}>
          <p>Cargando información...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.leftSection}>
      {/* Título */}
      <h2 className={styles.leftTitle}>
        {config?.titulo_seccion || 'Equipo de Marketing'}
      </h2>

      {/* Descripción */}
      <p className={styles.leftDescription}>
        {config?.descripcion_general ||
          '¿Quieres promocionar tu tienda o necesitas ayuda con publicidad dentro del centro comercial virtual? Nuestro equipo de marketing puede ayudarte.'}
      </p>

      {/* WhatsApp Botón */}
      {config?.numero_whatsapp && whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.whatsappButton}
          title="Contactar por WhatsApp"
        >
          <img 
            src="/assets/redes_sociales/whatsapp.png" 
            alt="WhatsApp" 
            className={styles.whatsappIcon}
            style={{ width: '28px', height: '28px' }}
          />
          <span className={styles.whatsappText}>WhatsApp Marketing</span>
          <br />
          <span className={styles.whatsappNumber}>{config.numero_whatsapp}</span>
        </a>
      )}

      {/* Email Botón */}
      {config?.Correo && (
        <a
          href={`mailto:${config.Correo}`}
          className={styles.emailButton}
          title="Contactar por correo"
        >
          <span className={styles.emailIcon}>📧</span>
          <span className={styles.emailText}>{config.Correo}</span>
        </a>
      )}
    </div>
  );
};

export default MarketingTeamLeft;
