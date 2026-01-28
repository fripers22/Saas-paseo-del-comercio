import React from 'react';
import { IconX } from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './ModalHeader.module.css';

/**
 * ModalHeader - Componente de encabezado del modal con botón de cerrar
 * 
 * @param {Object} props
 * @param {Function} props.onClose - Callback para cerrar el modal
 * @param {boolean} props.showOnScroll - Controla visibilidad basada en scroll
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 * @param {string} props.title - Título opcional del header
 */
export default function ModalHeader({ onClose, showOnScroll = true, isMobile = false, title }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <div 
      className={`${styles.header} ${!showOnScroll ? styles.hidden : ''} ${isDarkMode ? styles.dark : ''}`}
      style={{
        transform: showOnScroll ? 'translateY(0)' : 'translateY(-100%)',
        opacity: showOnScroll ? 1 : 0,
        pointerEvents: showOnScroll ? 'auto' : 'none'
      }}
    >
      {title && (
        <h2 className={styles.title}>
          {title}
        </h2>
      )}
      
      <button
        onClick={onClose}
        className={`${styles.closeButton} ${isDarkMode ? styles.dark : ''}`}
        aria-label="Cerrar modal"
        type="button"
      >
        <IconX size={isMobile ? 24 : 28} strokeWidth={2} />
      </button>
    </div>
  );
}
