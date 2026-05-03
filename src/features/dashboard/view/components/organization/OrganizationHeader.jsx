import React, { useState, useEffect } from 'react';
import styles from './OrganizationHeader.module.css';
import sharedStyles from './shared.module.css';
import { formatDate } from '@/features/dashboard/viewmodel/dashboard-data.contract';
import { selectBestImageUrl } from '@/components/OptimizedImage';

/**
 * Componente: Header de Organización
 * Muestra logo, nombre, tipo, descripción y acciones
 */
const OrganizationHeader = ({
  organization,
  logoData,
  anfitrionName,
  isAnfitrion,
  isMobile,
  onEdit,
  onDelete,
  onLeave,
  isDeleting,
  isLeaving
}) => {
  const [showCreatedDate, setShowCreatedDate] = useState(true);
  const [logoError, setLogoError] = useState(false);
  const [logoImageUrl, setLogoImageUrl] = useState(null);

  // Calcular URL de la imagen al montar o cuando cambia logoData
  useEffect(() => {
    console.log('🖼️ [OrganizationHeader] logoData cambió:', logoData);
    if (logoData) {
      const imageUrl = selectBestImageUrl(logoData, 'large');
      console.log('🖼️ [OrganizationHeader] URL seleccionada:', imageUrl);
      setLogoImageUrl(imageUrl);
      setLogoError(false);
    } else {
      console.warn('⚠️ [OrganizationHeader] logoData es null/undefined');
      setLogoImageUrl(null);
    }
  }, [logoData]);

  // Ocultar fecha después de 5 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowCreatedDate(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className={styles['org-header']}>
      {/* Badge de tipo de organización - Arriba izquierda */}
      <div className={styles['org-type-badge']}>
        {organization.tipo ? organization.tipo.charAt(0).toUpperCase() + organization.tipo.slice(1) : 'Asociación'}
      </div>

      {/* Botones de acción - SOLO visible en desktop con hover */}
      {!isMobile && (
        <div className={styles['org-actions']}>
          {isAnfitrion ? (
            <>
              <button
                className={styles['btn-edit']}
                onClick={onEdit}
                title="Editar organización"
                aria-label="Editar organización"
              >
                Editar
              </button>
              
              <button
                className={styles['btn-delete']}
                onClick={onDelete}
                title="Eliminar organización"
                aria-label="Eliminar organización"
                disabled={isDeleting}
              >
                {isDeleting ? 'Eliminando...' : 'Eliminar'}
              </button>
            </>
          ) : (
            <button
              className={`${styles['btn-action']} ${styles['btn-leave']}`}
              onClick={onLeave}
              title="Abandonar organización"
              aria-label="Abandonar organización"
              disabled={isLeaving}
            >
              {isLeaving ? 'Abandonando...' : '🚪 Abandonar'}
            </button>
          )}
        </div>
      )}

      <div className={styles['org-header-content']}>
        {/* Logo */}
        <div className={styles['org-logo-container']}>
          {logoImageUrl && !logoError ? (
            <img 
              src={logoImageUrl}
              alt={`Logo de ${organization.nombre}`}
              className={styles['org-logo']}
              style={{ imageRendering: '-webkit-optimize-contrast' }}
              onError={(e) => {
                console.error('❌ [OrganizationHeader] Error cargando imagen:', e.target.src);
                // Intentar con url_imagen directa si existe
                if (logoData?.url_imagen && e.target.src !== logoData.url_imagen) {
                  console.log('🔄 [OrganizationHeader] Intentando con url_imagen fallback:', logoData.url_imagen);
                  e.target.src = logoData.url_imagen;
                } else {
                  console.log('⚠️ [OrganizationHeader] Sin más fallbacks, ocultando imagen');
                  setLogoError(true);
                }
              }}
              onLoad={() => {
                console.log('✅ [OrganizationHeader] Imagen cargada correctamente:', logoImageUrl);
              }}
            />
          ) : (
            <div className={styles['org-logo-placeholder']}>
              🏢
            </div>
          )}
        </div>

        {/* Información */}
        <div className={styles['org-info']}>
          <div className={styles['org-title-section']}>
            <h2 className={`${styles['org-name']} ${sharedStyles['text-ellipsis']}`}>
              {organization.nombre}
            </h2>
          </div>
          
          {organization.descripcion && (
            <p className={`${styles['org-description']} ${sharedStyles['line-clamp-3']}`}>
              {organization.descripcion}
            </p>
          )}
          
          <div className={styles['org-meta']}>
            <div className={styles['org-meta-item']}>
              <span className={styles['org-meta-icon']}>👤</span>
              <span className={styles['org-meta-label']}>Anfitrión:</span>
              <span className={`${styles['org-meta-value']} ${sharedStyles['text-ellipsis']}`}>
                {anfitrionName || organization.email_anfitrion || 'No especificado'}
              </span>
            </div>
            
            {/* Fecha en móvil: debajo del anfitrión con fade */}
            {isMobile && organization.created_at && showCreatedDate && (
              <div className={`${styles['org-meta-item']} ${styles['org-meta-item-fade']}`}>
                <span className={styles['org-meta-icon']}>📅</span>
                <span className={styles['org-meta-label']}>Creada:</span>
                <span className={styles['org-meta-value']}>{formatDate(organization.created_at)}</span>
              </div>
            )}

            {/* Espacio reservado invisible para la fecha en desktop */}
            {!isMobile && (
              <div className={styles['org-meta-item']} style={{ visibility: 'hidden', height: '1.4rem' }}>
                <span className={styles['org-meta-icon']}>📅</span>
                <span className={styles['org-meta-label']}>Creada:</span>
                <span className={styles['org-meta-value']}>00 de ene de 0000</span>
              </div>
            )}
          </div>
          
          {/* Fecha de creación flotante superpuesta (solo desktop) */}
          {organization.created_at && showCreatedDate && !isMobile && (
            <div className={`${styles['org-meta-date-floating']} ${styles['org-meta-item-fade']}`}>
              <span className={styles['org-meta-icon']}>📅</span>
              <span className={styles['org-meta-label']}>Creada:</span>
              <span className={styles['org-meta-value']}>{formatDate(organization.created_at)}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrganizationHeader;
