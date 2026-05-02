/**
 * Boton flotante que abre el modal de contacto de marketing.
 */

import React from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';
import styles from '../styles/ContactModal.module.css';

export const ContactFloatingButton = ({ onClickHandler, logoUrl }) => {
  const [hasLogoError, setHasLogoError] = React.useState(false);
  const showLogo = Boolean(logoUrl) && !hasLogoError;

  return (
    <button
      className={styles.floatingButton}
      onClick={onClickHandler}
      title="Contactanos - Equipo de Marketing"
      aria-label="Abrir modal de contacto equipo de marketing"
    >
      {showLogo ? (
        <img
          src={buildImageUrl(logoUrl, 'micro')}
          alt="Logo"
          className={styles.floatingButtonIcon}
          onError={() => setHasLogoError(true)}
          style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover' }}
        />
      ) : (
        <span className={styles.floatingButtonIcon}>M</span>
      )}
      <span className={styles.floatingButtonTooltip}>Contactanos</span>
    </button>
  );
};

export default ContactFloatingButton;

