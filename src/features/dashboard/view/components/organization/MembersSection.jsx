import React, { useState } from 'react';
import MemberCard from './MemberCard';
import styles from './MembersSection.module.css';
import sharedStyles from './shared.module.css';
import { getStatusBadge, canModifyMember, MEMBER_STATUS, buttons } from '@/features/dashboard/viewmodel/dashboard-data.contract';

/**
 * Componente: Sección de Miembros
 * Vista responsive que muestra tabla en desktop y cards en móvil
 */
const MembersSection = ({
  members,
  filteredMembers,
  isAnfitrion,
  organizationId,
  isMobile,
  searchMember,
  setSearchMember,
  filterStatus,
  setFilterStatus,
  onInviteMember,
  onRemoveMember,
  onCancelInvitation,
  onChangeRole,
  loadingStates = {}
}) => {
  const [invitingEmail, setInvitingEmail] = useState('');

  const handleInvite = () => {
    if (invitingEmail.trim()) {
      onInviteMember(invitingEmail.trim());
      setInvitingEmail('');
    }
  };

  return (
    <div className={styles['members-section']}>
      {/* Header y controles */}
      <div className={styles['section-header']}>
        <h3 className={styles['section-title']}>👥 Miembros de la Organización</h3>
        
        {/* Filtros y búsqueda */}
        <div className={styles['controls']}>
          <input
            type="text"
            placeholder="🔍 Buscar miembro..."
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            className={`${styles['search-input']} ${sharedStyles['touch-target']}`}
          />
          
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`${styles['filter-select']} ${sharedStyles['touch-target']}`}
          >
            <option value="all">Todos los estados</option>
            <option value={MEMBER_STATUS.ACCEPTED}>Activos</option>
            <option value={MEMBER_STATUS.PENDING}>Pendientes</option>
            <option value={MEMBER_STATUS.REJECTED}>Rechazados</option>
          </select>
        </div>

        {/* Formulario de invitación */}
        {isAnfitrion && (
          <div className={styles['invite-form']}>
            <input
              type="email"
              placeholder="✉️ Email del nuevo miembro"
              value={invitingEmail}
              onChange={(e) => setInvitingEmail(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleInvite()}
              className={`${styles['invite-input']} ${sharedStyles['touch-target']}`}
            />
            <button
              onClick={handleInvite}
              disabled={!invitingEmail.trim() || loadingStates.inviting}
              className={`${styles['invite-button']} ${sharedStyles['touch-target']}`}
            >
              {loadingStates.inviting ? '⏳ Enviando...' : '➕ Invitar'}
            </button>
          </div>
        )}
      </div>

      {/* Vista móvil: Cards */}
      {isMobile ? (
        <div className={styles['members-cards']}>
          {filteredMembers.length > 0 ? (
            filteredMembers.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                isAnfitrion={isAnfitrion}
                organizationId={organizationId}
                onRemove={onRemoveMember}
                onCancelInvitation={onCancelInvitation}
                onChangeRole={onChangeRole}
                isRemoving={loadingStates[`removing_${member.id}`]}
                isCancelling={loadingStates[`cancelling_${member.id}`]}
                isChangingRole={loadingStates[`changing_role_${member.id}`]}
              />
            ))
          ) : (
            <div className={styles['empty-state']}>
              <p>No se encontraron miembros</p>
            </div>
          )}
        </div>
      ) : (
        /* Vista desktop: Tabla */
        <div className={styles['table-wrapper']}>
          <table className={styles['members-table']}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Estado</th>
                <th>Fecha Invitación</th>
                {isAnfitrion && <th>Acciones</th>}
              </tr>
            </thead>
            <tbody>
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member) => {
                  const canModify = canModifyMember(member.estado);
                  const isPending = member.estado === MEMBER_STATUS.PENDING;
                  const isActive = member.estado === MEMBER_STATUS.ACCEPTED;
                  const statusBadge = getStatusBadge(member.estado);

                  return (
                    <tr key={member.id}>
                      <td className={sharedStyles['text-ellipsis']}>{member.nombre}</td>
                      <td className={sharedStyles['word-break']}>{member.email}</td>
                      <td>
                        <span className={`${styles.badge} ${styles[statusBadge.class]}`}>
                          {statusBadge.icon} {statusBadge.text}
                        </span>
                      </td>
                      <td>
                        {member.fecha_invitacion
                          ? new Date(member.fecha_invitacion).toLocaleDateString('es-ES')
                          : '-'}
                      </td>
                      {isAnfitrion && (
                        <td>
                          <div className={styles['table-actions']}>
                            {/* Botón Cancelar Invitación (solo para PENDING) */}
                            {isPending && (
                              <button
                                onClick={() => onCancelInvitation(member)}
                                disabled={loadingStates[`cancelling_${member.id}`]}
                                className={`${styles['btn-small']} ${styles['btn-cancel']}`}
                                title={buttons.cancelInvitation}
                              >
                                {loadingStates[`cancelling_${member.id}`] ? '⏳' : '❌ Cancelar'}
                              </button>
                            )}
                            {/* Botón Eliminar (solo para ACTIVE) */}
                            {isActive && (
                              <button
                                onClick={() => onRemoveMember(member)}
                                disabled={loadingStates[`removing_${member.id}`]}
                                className={`${styles['btn-small']} ${styles['btn-remove']}`}
                                title={buttons.removeMember}
                              >
                                {loadingStates[`removing_${member.id}`] ? '⏳' : '🗑️ Eliminar'}
                              </button>
                            )}
                            {/* Debug: mostrar estado si no hay botones */}
                            {!isPending && !isActive && (
                              <span style={{ fontSize: '12px', color: '#999' }}>
                                Estado: {member.estado}
                              </span>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={isAnfitrion ? 5 : 4} className={styles['empty-state']}>
                    No se encontraron miembros
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MembersSection;
