/**
 * =========================================
 * COMPONENTE: ContactFloatingButton
 * =========================================
 * 
 * Botón circular flotante elegante que abre el modal
 * Se posiciona en la esquina inferior derecha (según wireframe)
 */

import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';
import styles from '../styles/ContactModal.module.css';

export const ContactFloatingButton = ({ onClickHandler, logoUrl }) => {
  return (
    <button
      className={styles.floatingButton}
      onClick={onClickHandler}
      title="Contáctanos - Equipo de Marketing"
      aria-label="Abrir modal de contacto equipo de marketing"
    >
      {logoUrl ? (
        <img 
          src={buildImageUrl(logoUrl, 'micro')} 
          alt="Logo" 
          className={styles.floatingButtonIcon}
          style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
        />
      ) : (
        <span className={styles.floatingButtonIcon}>💬</span>
      )}
      <span className={styles.floatingButtonTooltip}>Contactanos</span>
    </button>
  );
};

export default ContactFloatingButton;
