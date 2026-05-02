/**
 * =========================================
 * COMPONENTE: MarketingTeamRight
 * =========================================
 * 
 * Sección derecha del modal
 * Muestra miembros en carrusel
 */

import { useEffect, useState } from 'react';
import { buildImageUrl } from '@/shared/utils/imageTransform';
import TeamMemberCard from './TeamMemberCard';
import styles from '../styles/ContactModal.module.css';

export const MarketingTeamRight = ({ miembros, loading, title = 'Nuestro Equipo', socialLinks = [] }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setCurrentIndex(0);
  }, [miembros?.length]);

  useEffect(() => {
    if (!miembros || miembros.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % miembros.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [miembros]);

  if (loading) {
    return (
      <div className={styles.rightSection}>
        <div className={styles.loadingContainer}>
          <p>Cargando equipo... 🚀</p>
        </div>
      </div>
    );
  }

  if (!miembros || miembros.length === 0) {
    return (
      <div className={styles.rightSection}>
        <h2 className={styles.rightTitle}>{title}</h2>
        <div className={styles.emptyState}>
          <p>No hay miembros disponibles por ahora 👀</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.rightSection}>
      <div className={styles.carouselContainer}>
        <div className={styles.carouselTopRow}>
          <h2 className={styles.rightTitle}>{title}</h2>
          <span className={styles.carouselCounter}>
            {currentIndex + 1}/{miembros.length}
          </span>
        </div>

        <div className={styles.currentMemberDisplay}>
          {socialLinks.length > 0 && (
            <div className={styles.carouselSocialCorner}>
              <span className={styles.carouselSocialTitle}>Contacta al Equipo</span>
              <div className={styles.carouselSocialLinks}>
                {socialLinks.map((link) => (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.carouselSocialIcon}
                    data-social={link.id}
                    title={`Conectar por ${link.label}`}
                    aria-label={`Conectar por ${link.label}`}
                  >
                    {link.logoSrc ? (
                      <img
                        src={buildImageUrl(link.logoSrc, 'medium')}
                        alt={link.label}
                        className={styles.carouselSocialBrandImage}
                        data-social={link.id}
                        loading="lazy"
                      />
                    ) : link.icon ? (
                      <link.icon size={18} />
                    ) : null}
                  </a>
                ))}
              </div>
            </div>
          )}
          <TeamMemberCard
            key={`${miembros[currentIndex]?.id || currentIndex}-${miembros[currentIndex]?.foto_url || ''}`}
            miembro={miembros[currentIndex]}
          />
        </div>

        {miembros.length > 1 && (
          <div className={styles.memberIndicators}>
            {miembros.map((miembro, index) => (
              <span
                key={miembro.id || index}
                className={`${styles.indicator} ${index === currentIndex ? styles.indicatorActive : ''}`}
                aria-hidden="true"
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MarketingTeamRight;
