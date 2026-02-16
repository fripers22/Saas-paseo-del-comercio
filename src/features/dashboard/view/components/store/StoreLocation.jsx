import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreLocation.module.css';

export default function StoreLocation({ address, isMobile, isTablet }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <div className={styles.container}>
      <h3 className={`${styles.title} ${isDarkMode ? styles.dark : ''}`}>
        📍 Ubicación
      </h3>
      {address ? (
        <>
          <div className={`${styles.addressBox} ${isDarkMode ? styles.dark : ''}`}>
            {address}
          </div>
          <div className={styles.mapContainer}>
            <iframe
              width="100%"
              height={isMobile ? "200" : (isTablet ? "250" : "300")}
              className={styles.map}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(address)}&t=h&z=15&ie=UTF8&iwloc=&output=embed`}
              title="Ubicación de la tienda"
            />
          </div>
          <small className={`${styles.mapCredit} ${isDarkMode ? styles.dark : ''}`}>
            Mapa proporcionado por{' '}
            <a 
              href="https://www.google.com/maps" 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.mapLink}
            >
              Google Maps
            </a>
          </small>
        </>
      ) : (
        <div className={`${styles.emptyState} ${isDarkMode ? styles.dark : ''}`}>
          <div className={styles.emptyIcon}>🗺️</div>
          <p className={styles.emptyTitle}>Ver en mapa</p>
          <p className={styles.emptyMessage}>⚠️ No hay dirección registrada</p>
        </div>
      )}
    </div>
  );
}
