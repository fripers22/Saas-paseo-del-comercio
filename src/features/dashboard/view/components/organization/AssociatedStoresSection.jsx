import React from 'react';
import Link from 'next/link';
import styles from './AssociatedStoresSection.module.css';
import { selectBestImageUrl } from '@/components/OptimizedImage';

/**
 * Componente: Sección de tiendas asociadas
 * Muestra las tiendas vinculadas a la organización en formato cards tipo plazoletas
 */
const AssociatedStoresSection = ({ tiendas, organizationId }) => {
  const [storeImageErrors, setStoreImageErrors] = React.useState({});
  
  const handleImageError = (tiendaId, src, hasFallback) => {
    console.error('❌ [AssociatedStores] Error cargando logo de tienda ID:', tiendaId, 'src:', src);
    if (!hasFallback) {
      setStoreImageErrors(prev => ({ ...prev, [tiendaId]: true }));
    }
  };
  
  if (!tiendas || tiendas.length === 0) {
    return (
      <div className={styles.emptyState}>
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9 22 9 12 15 12 15 22"/>
        </svg>
        <p>No hay tiendas asociadas a esta organización</p>
      </div>
    );
  }

  return (
    <div className={styles.storesSection}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>
          Tiendas Asociadas ({tiendas.length})
        </h3>
        {tiendas.length > 1 && (
          <span className={styles.scrollHint}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
            Desliza
          </span>
        )}
      </div>
      <div className={styles.storesGrid}>
        {tiendas.map((tienda) => (
          <Link
            key={tienda.id}
            href={`/tienda/${tienda.id}`}
            className={styles.storeCard}
          >
            <div className={styles.storeHeader}>
              {(() => {
                console.log('🏪 [AssociatedStores] Tienda:', tienda.nombre, 'logo_url:', tienda.logo_url);
                const logoUrl = tienda.logo_url ? selectBestImageUrl(tienda.logo_url, 'mdlarge') : null;
                console.log('🏪 [AssociatedStores] URL procesada:', logoUrl);
                const hasError = storeImageErrors[tienda.id];
                
                return (logoUrl && !hasError) ? (
                  <img
                    src={logoUrl}
                    alt={`Logo de ${tienda.nombre}`}
                    className={styles.storeLogo}
                    style={{ imageRendering: '-webkit-optimize-contrast' }}
                    onError={(e) => {
                      // Intentar con url original si es un objeto
                      if (typeof tienda.logo_url === 'object' && tienda.logo_url?.url_imagen && e.target.src !== tienda.logo_url.url_imagen) {
                        console.log('🔄 [AssociatedStores] Intentando fallback para:', tienda.nombre);
                        e.target.src = tienda.logo_url.url_imagen;
                      } else {
                        handleImageError(tienda.id, e.target.src, false);
                      }
                    }}
                    onLoad={() => {
                      console.log('✅ [AssociatedStores] Logo de tienda cargado:', tienda.nombre);
                    }}
                  />
                ) : (
                  <div className={styles.logoPlaceholder}>
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
                    </svg>
                  </div>
                );
              })()}
            </div>
            
            <div className={styles.storeBody}>
              <h4 className={styles.storeName}>{tienda.nombre}</h4>
              {tienda.descripcion && (
                <p className={styles.storeDescription}>
                  {tienda.descripcion.length > 80
                    ? `${tienda.descripcion.substring(0, 80)}...`
                    : tienda.descripcion}
                </p>
              )}
              
              <div className={styles.storeStats}>
                {tienda.categoria && (
                  <span className={styles.statBadge}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/>
                      <line x1="7" y1="7" x2="7.01" y2="7"/>
                    </svg>
                    {tienda.categoria}
                  </span>
                )}
                {tienda.productos_count !== undefined && (
                  <span className={styles.statBadge}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="9" cy="21" r="1"/>
                      <circle cx="20" cy="21" r="1"/>
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
                    </svg>
                    {tienda.productos_count} productos
                  </span>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AssociatedStoresSection;
