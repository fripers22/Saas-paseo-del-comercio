import React, { useState, useEffect } from 'react';
import styles from './OrganizationHeader.module.css';
import sharedStyles from './shared.module.css';
import { formatDate } from '@/shared/data/GestionOrganizacion';
import { toProxyUrl } from '@/shared/utils/imageProxy';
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
        {logoData ? (
          <img 
            src={selectBestImageUrl(logoData, 'thumb')}
            alt={`Logo de ${organization.nombre}`}
            className={styles['org-logo']}
            onError={(e) => {
              if (logoData.url_imagen && e.target.src !== logoData.url_imagen) {
                e.target.src = logoData.url_imagen;
              }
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
