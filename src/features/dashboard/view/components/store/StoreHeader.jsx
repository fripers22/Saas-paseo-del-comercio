import React, { useState, useEffect } from 'react';
import StoreActionsMenu from './StoreActionsMenu';
import { useTheme } from '../../../../../shared/context/ThemeContext';
import { NotificationBell } from '../../../../../shared/components/Notifications';
import { IconSun, IconMoon } from '@tabler/icons-react';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import styles from './StoreHeader.module.css';

export default function StoreHeader({ 
  storeData, 
  logoImagen, 
  fechaCreacion,
  showFechaCreacion,
  isMobile,
  isTablet,
  onDeleteStore,
  isDeleting
}) {
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';
  const [isTabletOrMobile, setIsTabletOrMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      // Incluir tablets (hasta 1024px) para modal fullscreen de notificaciones
      setIsTabletOrMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return 'Sin fecha';
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('es-ES', { month: 'long' });
    const year = date.getFullYear();
    return `${day} de ${month} de ${year}`;
  };

  // Seleccionar mejor variante para logo
  // Dashboard header usa 'medium' (800px) para balancear calidad/performance
  let logoUrl = logoImagen ? selectBestImageUrl(logoImagen, 'medium') : null;
  
  // Agregar timestamp para evitar cache del navegador
  if (logoUrl) {
    const separator = logoUrl.includes('?') ? '&' : '?';
    logoUrl = `${logoUrl}${separator}t=${Date.now()}`;
  }

  return (
    <div className={styles.headerContainer}>
      {/* Botones de acción en móvil - Todos juntos en la esquina superior derecha */}
      {isMobile && (
        <div className={styles.mobileActions}>
          <NotificationBell useFullscreenModal={isTabletOrMobile} />
          <button 
            onClick={toggleTheme}
            className={`${styles.utilityBtn} ${styles.themeBtn} ${isDarkMode ? styles.dark : ''}`}
            aria-label={isDarkMode ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
          >
            {isDarkMode ? <IconSun size={20} /> : <IconMoon size={20} />}
          </button>
          <StoreActionsMenu 
            storeId={storeData.id}
            onDelete={onDeleteStore}
            isDeleting={isDeleting}
          />
        </div>
      )}
      
      {/* Fecha de creación - Esquina superior derecha en desktop */}
      {showFechaCreacion && !isMobile && (
        <div 
          className={`${styles.dateContainer} ${isDarkMode ? styles.dark : ''}`}
          style={{ opacity: showFechaCreacion ? 1 : 0 }}
        >
          <div className={styles.dateLabel}>
            FECHA DE CREACIÓN
          </div>
          <div className={styles.dateValue}>
            {formatDate(fechaCreacion)}
          </div>
        </div>
      )}

      <div className={`${styles.headerContent} ${isMobile ? styles.mobile : ''}`}>
        {/* Logo de la tienda - AUMENTADO */}
        <div 
          className={`${styles.logoContainer} ${isDarkMode ? styles.dark : ''}`}
          style={{
            width: isMobile ? '160px' : (isTablet ? '200px' : '260px'),
            height: isMobile ? '160px' : (isTablet ? '200px' : '260px'),
            minWidth: isMobile ? '160px' : (isTablet ? '200px' : '260px'),
            marginTop: isMobile ? '60px' : '0',
          }}
        >
          {logoUrl ? (
            <img 
              src={logoUrl}
              alt={logoImagen?.alt_text || storeData.nombre_tienda}
              className={styles.logoImage}
              onError={(e) => {
                console.error('❌ Error al cargar imagen del logo:', e);
                e.target.style.display = 'none';
                e.target.parentElement.innerHTML = '<span style="font-size: 64px">🏪</span>';
              }}
            />
          ) : (
            <span style={{ fontSize: '64px' }}>🏪</span>
          )}
        </div>

        {/* Nombre y acciones en desktop */}
        <div className={styles.infoContainer}>
          <div className={styles.titleRow}>
            <h2 
              className={`${styles.storeName} ${isDarkMode ? styles.dark : ''}`}
              style={{
                fontSize: isMobile ? '32px' : (isTablet ? '44px' : '56px'),
                textAlign: isMobile ? 'center' : 'left'
              }}
            >
              {storeData.nombre_tienda}
            </h2>

            {/* Botones de acción en desktop */}
            {!isMobile && (
              <div className={styles.desktopActions}>
                <StoreActionsMenu 
                  storeId={storeData.id}
                  onDelete={onDeleteStore}
                  isDeleting={isDeleting}
                />
              </div>
            )}
          </div>

          {/* Tipo de tienda badge (si existe) */}
          {storeData.tipo_tienda && (
            <div className={`${styles.badge} ${isDarkMode ? styles.dark : ''}`}>
              <span className={styles.badgeIcon}>🏪</span>
              {storeData.tipo_tienda}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
