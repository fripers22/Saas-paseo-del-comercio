/**
 * =========================================
 * COMPONENTE: ContactModal
 * =========================================
 * 
 * Modal principal con layout 2 columnas
 * Izquierda: Info del equipo + WhatsApp
 * Derecha: Grid de miembros
 */

import React from 'react';
import MarketingTeamLeft from './MarketingTeamLeft';
import MarketingTeamRight from './MarketingTeamRight';
import styles from '../styles/ContactModal.module.css';

export const ContactModal = ({
  isOpen,
  onClose,
  miembros,
  config,
  loading,
  whatsappUrl,
  isDark,
}) => {
  if (!isOpen) return null;

  return (
    <>
      {/* Overlay (backdrop) */}
      <div
        className={`${styles.modalOverlay} ${isDark ? styles.modalOverlayDark : ''}`}
        onClick={onClose}
        aria-label="Cerrar modal"
      />

      {/* Modal container */}
      <div className={`${styles.modalContainer} ${isDark ? styles.modalContainerDark : ''}`} role="dialog" aria-modal="true">
        {/* Header con botón cerrar */}
        <div className={styles.modalHeader}>
          <button
            className={styles.closeButton}
            onClick={onClose}
            aria-label="Cerrar modal"
            title="Cerrar"
          >
            ✕
          </button>
        </div>

        {/* Content: 2 columnas */}
        <div className={styles.modalContent}>
          {/* Columna izquierda */}
          <MarketingTeamLeft
            config={config}
            whatsappUrl={whatsappUrl}
            loading={loading}
          />

          {/* Columna derecha */}
          <MarketingTeamRight miembros={miembros} loading={loading} />
        </div>
      </div>
    </>
  );
};

export default ContactModal;
