import React, { useState } from 'react';
import styles from './MemberCard.module.css';
import sharedStyles from './shared.module.css';
import { getStatusBadge, canModifyMember, MEMBER_STATUS, buttons } from '@/features/dashboard/viewmodel/dashboard-data.contract';

/**
 * Componente: Tarjeta de Miembro (Vista Móvil)
 * Muestra información de un miembro en formato card responsive con desplegable
 */
const MemberCard = ({
  member,
  isAnfitrion,
  organizationId,
  onRemove,
  onCancelInvitation,
  onChangeRole,
  isRemoving,
  isCancelling,
  isChangingRole
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const canModify = canModifyMember(member.estado);
  const isPending = member.estado === MEMBER_STATUS.PENDING;
  const isActive = member.estado === MEMBER_STATUS.ACCEPTED;
  const statusBadge = getStatusBadge(member.estado);

  return (
    <div className={styles['member-card']}>
      {/* Header compacto - clickeable para expandir */}
      <button 
        className={styles['card-header-button']}
        onClick={() => setIsExpanded(!isExpanded)}
        aria-expanded={isExpanded}
      >
        <div className={styles['card-header']}>
          <div className={styles['member-info']}>
            <h4 className={`${styles['member-name']} ${sharedStyles['text-ellipsis']}`}>
              {member.nombre}
            </h4>
          </div>
          <div className={styles['header-right']}>
            <div className={styles['member-status']}>
              <span className={`${styles.badge} ${styles[statusBadge.class]}`}>
                {statusBadge.icon} {statusBadge.text}
              </span>
            </div>
            <svg
              className={`${styles.chevron} ${isExpanded ? styles.expanded : ''}`}
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
        </div>
      </button>

      {/* Detalles expandibles */}
      {isExpanded && (
        <div className={styles['card-details']}>
          {/* Email */}
          <div className={styles['detail-row']}>
            <span className={styles['detail-label']}>📧 Email:</span>
            <p className={`${styles['member-email']} ${sharedStyles['word-break']}`}>
              {member.email}
            </p>
          </div>

          {/* Fecha de invitación */}
          {member.fecha_invitacion && (
            <div className={styles['detail-row']}>
              <span className={styles['detail-label']}>📅 Invitado:</span>
              <span className={styles['detail-value']}>
                {new Date(member.fecha_invitacion).toLocaleDateString('es-ES')}
              </span>
            </div>
          )}

          {/* Acciones */}
          {isAnfitrion && canModify && (
            <div className={styles['card-actions']}>
              {isPending && (
                <button
                  className={`${styles['btn-action']} ${styles['btn-cancel']} ${sharedStyles['touch-target']}`}
                  onClick={() => onCancelInvitation(member)}
                  disabled={isCancelling}
                  title={buttons.cancelInvitation}
                >
                  {isCancelling ? '⏳' : '❌'} {buttons.cancelInvitation}
                </button>
              )}

              {isActive && (
                <button
                  className={`${styles['btn-action']} ${styles['btn-remove']} ${sharedStyles['touch-target']}`}
                  onClick={() => onRemove(member)}
                  disabled={isRemoving}
                  title={buttons.removeMember}
                >
                  {isRemoving ? '⏳' : '🗑️'} {buttons.removeMember}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default MemberCard;
