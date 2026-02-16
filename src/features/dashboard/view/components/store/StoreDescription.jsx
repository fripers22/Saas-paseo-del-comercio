import React, { useState } from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreDescription.module.css';

export default function StoreDescription({ description, isMobile }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const [showFullText, setShowFullText] = useState(false);

  if (!description) return null;

  const shouldTruncate = description.length > 200;
  const displayText = shouldTruncate && !showFullText 
    ? description.substring(0, 200) + '...' 
    : description;

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.dark : ''}`}>
      <h3 className={styles.title}>
        📝 Descripción
      </h3>
      <div className={styles.content}>
        <p className={styles.text}>
          {displayText}
        </p>
        {shouldTruncate && (
          <button
            onClick={() => setShowFullText(!showFullText)}
            className={`${styles.toggleButton} ${isDarkMode ? styles.dark : ''}`}
          >
            {showFullText ? 'Ver menos' : 'Ver más'}
          </button>
        )}
      </div>
    </div>
  );
}
