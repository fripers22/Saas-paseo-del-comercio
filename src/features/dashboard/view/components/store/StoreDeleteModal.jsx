import React from 'react';
import * as TablerIcons from '@tabler/icons-react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreDeleteModal.module.css';

export default function StoreDeleteModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  isDeleting, 
  storeName,
  isMobile 
}) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  if (!isOpen) return null;

  return (
    <div 
      className={styles.overlay}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={`${styles.modal} ${isDarkMode ? styles.dark : ''} ${isMobile ? styles.mobile : ''}`}>
        {/* Icono de advertencia */}
        <div className={styles.warningIcon}>
          <TablerIcons.IconAlertTriangle 
            size={32} 
            className={styles.icon}
          />
        </div>

        {/* Título */}
        <h3 className={`${styles.title} ${isDarkMode ? styles.dark : ''}`}>
          ¿Eliminar tienda?
        </h3>

        {/* Descripción */}
        <p className={`${styles.description} ${isDarkMode ? styles.dark : ''}`}>
          Esta acción es <strong className={styles.permanentText}>permanente</strong> y no se puede deshacer.
        </p>

        {/* Detalles de lo que se eliminará */}
        <div className={`${styles.detailsBox} ${isDarkMode ? styles.dark : ''}`}>
          <div className={`${styles.detailsTitle} ${isDarkMode ? styles.dark : ''}`}>
            Se eliminarán:
          </div>
          <ul className={`${styles.detailsList} ${isDarkMode ? styles.dark : ''}`}>
            <li>Información de la tienda "{storeName}"</li>
            <li>Todos los productos asociados</li>
            <li>Horarios y etiquetas</li>
            <li>Imágenes del logo</li>
            <li>Toda la información relacionada</li>
          </ul>
        </div>

        {/* Botones */}
        <div className={styles.actions}>
          <button
            onClick={onClose}
            disabled={isDeleting}
            className={`${styles.button} ${styles.cancelButton} ${isDarkMode ? styles.dark : ''}`}
          >
            Cancelar
          </button>
          
          <button
            onClick={onConfirm}
            disabled={isDeleting}
            className={`${styles.button} ${styles.deleteButton}`}
          >
            {isDeleting ? (
              <>
                <div className={styles.spinner} />
                Eliminando...
              </>
            ) : (
              <>
                <TablerIcons.IconTrash size={18} />
                Sí, eliminar
              </>
            )}
          </button>
        </div>
      </div>

      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
