import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreContactInfo.module.css';

export default function StoreContactInfo({ email, phone, isMobile }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <div className={styles.container}>
      <h3 className={`${styles.title} ${isDarkMode ? styles.dark : ''}`}>
        📞 Información de Contacto
      </h3>
      <div className={styles.contactGrid}>
        {email && (
          <div>
            <div className={`${styles.label} ${isDarkMode ? styles.dark : ''}`}>
              Email
            </div>
            <div className={`${styles.value} ${isDarkMode ? styles.dark : ''}`}>
              {email}
            </div>
          </div>
        )}
        {phone && (
          <div>
            <div className={`${styles.label} ${isDarkMode ? styles.dark : ''}`}>
              Teléfono
            </div>
            <div className={`${styles.value} ${isDarkMode ? styles.dark : ''}`}>
              {phone}
            </div>
          </div>
        )}
        {!email && !phone && (
          <div className={`${styles.emptyState} ${isDarkMode ? styles.dark : ''}`}>
            ⚠️ No hay información de contacto disponible
          </div>
        )}
      </div>
    </div>
  );
}
