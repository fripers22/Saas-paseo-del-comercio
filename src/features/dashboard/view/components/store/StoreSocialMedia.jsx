import React from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreSocialMedia.module.css';

const SOCIAL_ICONS = {
  facebook: '/assets/Redes_Sociales/facebook.png',
  instagram: '/assets/Redes_Sociales/instagram.png',
  twitter: '/assets/Redes_Sociales/twitter.png',
  linkedin: '/assets/Redes_Sociales/linkedin.png',
  youtube: '/assets/Redes_Sociales/youtube.png',
  tiktok: '/assets/Redes_Sociales/tiktok.png',
  whatsapp: '/assets/Redes_Sociales/whatsapp.png'
};

// Función para asegurar que la URL tiene un protocolo
const formatUrl = (url) => {
  if (!url) return '';
  if (!/^(https?:\/\/)/i.test(url)) {
    return `https://${url}`;
  }
  return url;
};

export default function StoreSocialMedia({ redesSociales, isMobile }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';

  // Función para extraer URL como string (maneja objetos y strings)
  const getUrlAsString = (url) => {
    let urlStr = null;
    if (typeof url === 'string') {
      urlStr = url.trim();
    } else if (typeof url === 'object' && url.url_imagen) {
      urlStr = url.url_imagen.trim();
    }

    // Validar que la URL no sea una ruta local o inválida
    const urlPattern = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
    if (urlStr && urlPattern.test(urlStr)) {
      return urlStr;
    }
    return null;
  };

  // Función para verificar si hay redes sociales activas
  const hasRedesSociales = (redes) => {
    if (!redes || typeof redes !== 'object') return false;
    return Object.values(redes).some(value => {
      const urlStr = getUrlAsString(value);
      return urlStr && urlStr !== '';
    });
  };

  // Obtener redes sociales activas
  const getActiveRedesSociales = (redes) => {
    if (!redes || typeof redes !== 'object') return [];
    
    return Object.entries(redes)
      .map(([network, value]) => {
        const url = getUrlAsString(value);
        if (url) {
          const formattedUrl = formatUrl(url);
          return { 
            network, 
            url: formattedUrl, 
            icon: SOCIAL_ICONS[network.toLowerCase()] || '/assets/icons/default.svg' 
          };
        }
        return null;
      })
      .filter(Boolean);
  };

  if (!hasRedesSociales(redesSociales)) return null;

  const redesSocialesActivas = getActiveRedesSociales(redesSociales);

  return (
    <div className={styles.container}>
      <h3 className={`${styles.title} ${isDarkMode ? styles.dark : ''}`}>
        🌐 Redes Sociales
      </h3>
      <div className={`${styles.iconsGrid} ${isMobile ? styles.mobile : ''}`}>
        {redesSocialesActivas.map((red, index) => (
          <a 
            key={index}
            href={red.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.socialLink}
            title={red.network}
          >
            <img 
              src={red.icon} 
              alt={red.network} 
              className={styles.socialIcon}
            />
          </a>
        ))}
      </div>
    </div>
  );
}
