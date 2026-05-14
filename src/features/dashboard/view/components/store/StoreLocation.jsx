import React, { useEffect, useState } from 'react';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import styles from './StoreLocation.module.css';

export default function StoreLocation({ address, isMobile, isTablet }) {
  const { theme } = useTheme();
  const isDarkMode = theme === 'dark';
  const [coordinates, setCoordinates] = useState(null);
  const mapQuery = encodeURIComponent(address || '');
  const lat = coordinates?.lat ? Number(coordinates.lat) : null;
  const lon = coordinates?.lon ? Number(coordinates.lon) : null;
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lon);
  const mapSrc = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${lon - 0.01}%2C${lat - 0.01}%2C${lon + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lon}`
    : `https://www.openstreetmap.org/export/embed.html?search=${mapQuery}&zoom=15&layer=mapnik`;

  useEffect(() => {
    let isActive = true;

    const geocodeAddress = async () => {
      if (!address?.trim()) {
        if (isActive) setCoordinates(null);
        return;
      }

      const normalizedAddress = /\bcolombia\b/i.test(address)
        ? address
        : `${address}, Colombia`;

      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=co&accept-language=es&q=${encodeURIComponent(normalizedAddress)}`
        );

        if (!response.ok) {
          if (isActive) setCoordinates(null);
          return;
        }

        const results = await response.json();
        const bestMatch = Array.isArray(results) && results.length > 0 ? results[0] : null;

        if (isActive) {
          setCoordinates(
            bestMatch?.lat && bestMatch?.lon
              ? { lat: bestMatch.lat, lon: bestMatch.lon }
              : null
          );
        }
      } catch (error) {
        if (isActive) setCoordinates(null);
      }
    };

    geocodeAddress();

    return () => {
      isActive = false;
    };
  }, [address]);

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
              src={mapSrc}
              title="Ubicación de la tienda"
            />
          </div>
          <small className={`${styles.mapCredit} ${isDarkMode ? styles.dark : ''}`}>
            Mapa proporcionado por{' '}
            <a
              href="https://www.openstreetmap.org"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mapLink}
            >
              OpenStreetMap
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
