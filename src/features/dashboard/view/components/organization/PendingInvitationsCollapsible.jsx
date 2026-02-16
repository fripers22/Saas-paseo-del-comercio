import React, { useState } from 'react';
import styles from './PendingInvitationsCollapsible.module.css';

/**
 * Componente: Sección colapsable de invitaciones pendientes
 * Muestra las invitaciones pendientes en formato accordion para reducir desorden visual
 */
const PendingInvitationsCollapsible = ({ 
  invitaciones, 
  onCancelInvitation,
  isCancelling 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!invitaciones || invitaciones.length === 0) {
    return null;
  }

  return (
    <div className={styles.collapsibleContainer}>
      <button
        className={styles.header}
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        <div className={styles.headerContent}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
            <polyline points="22 4 12 14.01 9 11.01"/>
          </svg>
          <span className={styles.headerTitle}>
            Invitaciones Pendientes
          </span>
          <span className={styles.badge}>{invitaciones.length}</span>
        </div>
        <svg
          className={`${styles.chevron} ${isExpanded ? styles.expanded : ''}`}
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <polyline points="6 9 12 15 18 9"/>
        </svg>
      </button>

      {isExpanded && (
        <div className={styles.content}>
          {invitaciones.map((invitacion) => (
            <div key={invitacion.id} className={styles.invitationCard}>
              <div className={styles.invitationInfo}>
                <h4 className={styles.userName}>
                  {invitacion.email}
                </h4>
                {invitacion.rol && (
                  <div className={styles.metadata}>
                    <span className={styles.roleBadge}>
                      {invitacion.rol}
                    </span>
                    {invitacion.created_at && (
                      <span className={styles.metaItem}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
                          <line x1="16" y1="2" x2="16" y2="6"/>
                          <line x1="8" y1="2" x2="8" y2="6"/>
                          <line x1="3" y1="10" x2="21" y2="10"/>
                        </svg>
                        Enviada: {new Date(invitacion.created_at).toLocaleDateString('es-ES')}
                      </span>
                    )}
                  </div>
                )}
              </div>
              
              <button
                className={styles.cancelButton}
                onClick={() => onCancelInvitation(invitacion.id)}
                disabled={isCancelling}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"/>
                  <line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
                {isCancelling ? 'Cancelando...' : 'Cancelar invitación'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PendingInvitationsCollapsible;
