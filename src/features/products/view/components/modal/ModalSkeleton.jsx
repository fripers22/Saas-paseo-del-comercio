import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './ModalSkeleton.module.css';

/**
 * ModalSkeleton - Placeholders animados de carga
 * 
 * @param {Object} props
 * @param {string} props.variant - 'full' o 'compact'
 * @param {boolean} props.isMobile - Indica si está en vista móvil
 */
export default function ModalSkeleton({ variant = 'full', isMobile = false }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  return (
    <div className={`${styles.container} ${isDarkMode ? styles.dark : ''}`}>
      {/* Galería skeleton */}
      <div className={styles.gallery}>
        <div className={styles.shimmer} />
      </div>

      {/* Info skeleton */}
      <div className={styles.info}>
        {/* Título */}
        <div className={`${styles.line} ${styles.title}`}>
          <div className={styles.shimmer} />
        </div>

        {/* Tienda badge */}
        {variant === 'full' && (
          <div className={`${styles.line} ${styles.badge}`}>
            <div className={styles.shimmer} />
          </div>
        )}

        {/* Rating */}
        <div className={`${styles.line} ${styles.rating}`}>
          <div className={styles.shimmer} />
        </div>

        {/* Precio */}
        <div className={`${styles.line} ${styles.price}`}>
          <div className={styles.shimmer} />
        </div>

        {/* Meta info */}
        <div className={styles.metaGroup}>
          <div className={`${styles.line} ${styles.meta}`}>
            <div className={styles.shimmer} />
          </div>
          <div className={`${styles.line} ${styles.meta}`}>
            <div className={styles.shimmer} />
          </div>
        </div>
      </div>

      {/* Botones de contacto skeleton */}
      <div className={styles.contacts}>
        <div className={`${styles.line} ${styles.contactTitle}`}>
          <div className={styles.shimmer} />
        </div>
        <div className={styles.contactButtons}>
          {[1, 2, 3].map((i) => (
            <div key={i} className={`${styles.line} ${styles.contactButton}`}>
              <div className={styles.shimmer} />
            </div>
          ))}
        </div>
      </div>

      {/* Tabs skeleton - solo en full */}
      {variant === 'full' && !isMobile && (
        <div className={styles.tabs}>
          <div className={`${styles.line} ${styles.tabHeader}`}>
            <div className={styles.shimmer} />
          </div>
          <div className={`${styles.line} ${styles.tabContent}`}>
            <div className={styles.shimmer} />
          </div>
          <div className={`${styles.line} ${styles.tabContent}`}>
            <div className={styles.shimmer} />
          </div>
        </div>
      )}
    </div>
  );
}
