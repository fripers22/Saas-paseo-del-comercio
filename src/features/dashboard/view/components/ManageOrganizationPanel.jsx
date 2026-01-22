import React, { useState, useEffect } from 'react';
import styles from './ManageOrganizationPanel.module.css';
import { 
  getOrganization, 
  getOrganizationMembers, 
  getOrganizationLogo,
  updateMemberRole,
  removeMember,
  ROLES,
  MEMBER_STATUS 
} from '@/store/data/organizationData';
import InviteMemberModal from './InviteMemberModal';
import EditOrganizationModal from './EditOrganizationModal';
import { useToast } from '@/shared/components/Toast';
import { ConfirmModal } from '@/shared/components/Modal';

/**
 * ManageOrganizationPanel - Panel de gestión de organización
 * Muestra información, miembros y tiendas asociadas
 */
const ManageOrganizationPanel = () => {
  const [organization, setOrganization] = useState(null);
  const [members, setMembers] = useState([]);
  const [logo, setLogo] = useState(null);
  const [searchMember, setSearchMember] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmRemove, setShowConfirmRemove] = useState(false);
  const [showConfirmChangeRole, setShowConfirmChangeRole] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const toast = useToast();

  // Cargar datos de la organización
  useEffect(() => {
    loadOrganizationData();
  }, []);

  const loadOrganizationData = async () => {
    setIsLoading(true);
    try {
      const org = await getOrganization();
      setOrganization(org);

      if (org) {
        const orgMembers = await getOrganizationMembers(org.id);
        setMembers(orgMembers);

        const orgLogo = await getOrganizationLogo(org.id);
        setLogo(orgLogo);
      }
    } catch (error) {
      console.error('Error cargando organización:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Filtrar miembros
  const filteredMembers = members.filter(member => {
    const matchesSearch = 
      member.nombre.toLowerCase().includes(searchMember.toLowerCase()) ||
      member.email.toLowerCase().includes(searchMember.toLowerCase());
    
    const matchesStatus = filterStatus === 'all' || member.estado === filterStatus;

    return matchesSearch && matchesStatus;
  });

  // Obtener nombre del rol
  const getRoleName = (rolId) => {
    return rolId === ROLES.EMPRENDEDOR ? 'Emprendedor' : 'Cliente';
  };

  // Obtener estado visual
  const getStatusBadge = (estado) => {
    const badges = {
      [MEMBER_STATUS.ACCEPTED]: { text: 'Activo', class: 'active' },
      [MEMBER_STATUS.PENDING]: { text: 'Pendiente', class: 'pending' },
      [MEMBER_STATUS.REJECTED]: { text: 'Rechazado', class: 'rejected' }
    };
    return badges[estado] || { text: 'Desconocido', class: 'unknown' };
  };

  // Formatear fecha
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  // Handlers de modales
  const handleInviteSuccess = (newMember) => {
    setMembers(prev => [...prev, newMember]);
    toast.success(`✅ Invitación enviada a ${newMember.email}`);
  };

  const handleEditSuccess = (updatedOrg) => {
    setOrganization(updatedOrg);
    toast.success('✅ Organización actualizada correctamente');
  };

  // Cambiar rol de miembro
  const handleChangeRole = (member) => {
    setSelectedMember(member);
    setShowConfirmChangeRole(true);
  };

  const confirmChangeRole = () => {
    if (!selectedMember) return;

    const newRoleId = selectedMember.rol_id === ROLES.CLIENTE 
      ? ROLES.EMPRENDEDOR 
      : ROLES.CLIENTE;
    
    const result = updateMemberRole(selectedMember.id, newRoleId);
    
    if (result.success) {
      setMembers(prev => prev.map(m => 
        m.id === selectedMember.id ? { ...m, rol_id: newRoleId } : m
      ));
      const newRoleName = newRoleId === ROLES.EMPRENDEDOR ? 'Emprendedor' : 'Cliente';
      toast.success(`🔄 Rol cambiado a ${newRoleName} para ${selectedMember.nombre}`);
    } else {
      toast.error(`❌ ${result.error || 'Error al cambiar el rol'}`);
    }
    
    setShowConfirmChangeRole(false);
    setSelectedMember(null);
  };

  // Expulsar miembro
  const handleRemoveMember = (member) => {
    setSelectedMember(member);
    setShowConfirmRemove(true);
  };

  const confirmRemoveMember = () => {
    if (!selectedMember) return;

    const result = removeMember(selectedMember.id);
    
    if (result.success) {
      setMembers(prev => prev.filter(m => m.id !== selectedMember.id));
      toast.success(`🚫 ${selectedMember.nombre} ha sido removido de la organización`);
    } else {
      toast.error(`❌ ${result.error || 'Error al expulsar al miembro'}`);
    }
    
    setShowConfirmRemove(false);
    setSelectedMember(null);
  };

  if (isLoading) {
    return (
      <div className={styles['loading-container']}>
        <div className={styles.spinner}></div>
        <p>Cargando organización...</p>
      </div>
    );
  }

  if (!organization) {
    return (
      <div className={styles['empty-state']}>
        <p>No se encontró información de la organización.</p>
      </div>
    );
  }

  const canInvite = members.length < 5;

  return (
    <div className={styles['manage-panel']}>
      {/* Cabecera de Organización */}
      <div className={styles['org-header']}>
        <div className={styles['org-logo-container']}>
          {logo ? (
            <img 
              src={logo.url_imagen} 
              alt={logo.alt || organization.nombre} 
              className={styles['org-logo']}
            />
          ) : (
            <div className={styles['org-logo-placeholder']}>
              🏢
            </div>
          )}
        </div>

        <div className={styles['org-info']}>
          <h2 className={styles['org-name']}>{organization.nombre}</h2>
          <p className={styles['org-type']}>{organization.tipo}</p>
          <p className={styles['org-description']}>{organization.descripcion}</p>
          <p className={styles['org-email']}>
            <strong>Anfitrión:</strong> {organization.email_anfitrion}
          </p>
        </div>

        <div className={styles['org-actions']}>
          <button
            className={styles['btn-edit']}
            onClick={() => setShowEditModal(true)}
            title="Editar organización"
          >
            ✏️ Editar
          </button>
        </div>
      </div>

      {/* Sección de Miembros */}
      <div className={styles['members-section']}>
        <div className={styles['members-header']}>
          <h3 className={styles['section-title']}>
            👥 Miembros ({members.length}/5)
          </h3>
          <button
            className={styles['btn-invite']}
            onClick={() => setShowInviteModal(true)}
            disabled={!canInvite}
            title={canInvite ? 'Invitar nuevo miembro' : 'Límite de 5 miembros alcanzado'}
          >
            ➕ Invitar Miembro
          </button>
        </div>

        {/* Filtros */}
        <div className={styles['members-filters']}>
          <input
            type="text"
            placeholder="🔍 Buscar por nombre o email..."
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            className={styles['search-input']}
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={styles['filter-select']}
          >
            <option value="all">Todos los estados</option>
            <option value={MEMBER_STATUS.ACCEPTED}>Activos</option>
            <option value={MEMBER_STATUS.PENDING}>Pendientes</option>
            <option value={MEMBER_STATUS.REJECTED}>Rechazados</option>
          </select>
        </div>

        {/* Tabla de Miembros - Desktop */}
        {filteredMembers.length === 0 ? (
          <div className={styles['empty-members']}>
            <p>No se encontraron miembros con esos criterios.</p>
          </div>
        ) : (
          <>
            {/* Tabla para desktop */}
            <div className={styles['members-table-container']}>
              <table className={styles['members-table']}>
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Rol</th>
                    <th>Estado</th>
                    <th>Fecha Invitación</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => {
                    const status = getStatusBadge(member.estado);
                    const isAnfitrion = member.email === organization.email_anfitrion;

                    return (
                      <tr key={member.id}>
                        <td>
                          {member.nombre}
                          {isAnfitrion && (
                            <span className={styles['host-badge']} title="Anfitrión de la organización">
                              👑
                            </span>
                          )}
                        </td>
                        <td>{member.email}</td>
                        <td>
                          <span className={styles['role-badge']}>
                            {getRoleName(member.rol_id)}
                          </span>
                        </td>
                        <td>
                          <span className={`${styles.badge} ${styles[status.class]}`}>
                            {status.text}
                          </span>
                        </td>
                        <td>{formatDate(member.fecha_invitacion)}</td>
                        <td>
                          <div className={styles['action-buttons']}>
                            {!isAnfitrion && member.estado === MEMBER_STATUS.ACCEPTED && (
                              <>
                                <button
                                  className={styles['btn-action']}
                                  onClick={() => handleChangeRole(member)}
                                  title="Cambiar rol"
                                >
                                  🔄
                                </button>
                                <button
                                  className={`${styles['btn-action']} ${styles['btn-danger']}`}
                                  onClick={() => handleRemoveMember(member)}
                                  title="Expulsar miembro"
                                >
                                  🚫
                                </button>
                              </>
                            )}
                            {member.estado === MEMBER_STATUS.PENDING && (
                              <span className={styles['pending-text']}>Esperando aceptación</span>
                            )}
                          </div>
                        </td>
                      </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Tarjetas para móvil */}
          <div className={styles['members-cards']}>
            {filteredMembers.map((member) => {
              const status = getStatusBadge(member.estado);
              const isAnfitrion = member.email === organization.email_anfitrion;

              return (
                <div key={member.id} className={styles['member-card']}>
                  <div className={styles['member-main']}>
                    <span className={styles['member-name']}>
                      {member.nombre}
                      {isAnfitrion && (
                        <span className={styles['host-badge']} title="Anfitrión">
                          👑
                        </span>
                      )}
                    </span>
                    <span className={styles['role-badge']}>
                      {getRoleName(member.rol_id)}
                    </span>
                  </div>
                  
                  <div className={styles['member-email']}>{member.email}</div>
                  
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className={`${styles.badge} ${styles[status.class]}`}>
                      {status.text}
                    </span>
                    <span className={styles['member-date']}>
                      • {formatDate(member.fecha_invitacion)}
                    </span>
                  </div>

                  {!isAnfitrion && member.estado === MEMBER_STATUS.ACCEPTED && (
                    <div className={styles['action-buttons']}>
                      <button
                        className={styles['btn-action']}
                        onClick={() => handleChangeRole(member)}
                        title="Cambiar rol"
                      >
                        🔄 Cambiar Rol
                      </button>
                      <button
                        className={`${styles['btn-action']} ${styles['btn-danger']}`}
                        onClick={() => handleRemoveMember(member)}
                        title="Expulsar miembro"
                      >
                        🚫 Expulsar
                      </button>
                    </div>
                  )}
                  
                  {member.estado === MEMBER_STATUS.PENDING && (
                    <span className={styles['pending-text']}>⏳ Esperando aceptación</span>
                  )}
                </div>
              );
            })}
          </div>
        </>
        )}
      </div>

      {/* Sección de Tiendas Asociadas */}
      <div className={styles['stores-section']}>
        <div className={styles['stores-header']}>
          <h3 className={styles['section-title']}>
            🏪 Tiendas Asociadas
          </h3>
        </div>

        <div className={styles['stores-grid']}>
          <div className={styles['empty-stores']}>
            <p>Las tiendas asociadas se mostrarán aquí próximamente.</p>
            <small>Esta funcionalidad estará disponible cuando se integre con el backend.</small>
          </div>
        </div>
      </div>

      {/* Modales */}
      <InviteMemberModal
        isOpen={showInviteModal}
        onClose={() => setShowInviteModal(false)}
        onSuccess={handleInviteSuccess}
        currentMembersCount={members.length}
      />

      <EditOrganizationModal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSuccess={handleEditSuccess}
      />

      {/* Modal de confirmación - Cambiar rol */}
      {showConfirmChangeRole && selectedMember && (
        <ConfirmModal
          isOpen={showConfirmChangeRole}
          onClose={() => {
            setShowConfirmChangeRole(false);
            setSelectedMember(null);
          }}
          onConfirm={confirmChangeRole}
          title="Cambiar Rol de Miembro"
          message={`¿Estás seguro de cambiar el rol de ${selectedMember.nombre} de ${getRoleName(selectedMember.rol_id)} a ${selectedMember.rol_id === ROLES.CLIENTE ? 'Emprendedor' : 'Cliente'}?`}
          type="question"
          confirmText="Cambiar Rol"
          cancelText="Cancelar"
        />
      )}

      {/* Modal de confirmación - Expulsar miembro */}
      {showConfirmRemove && selectedMember && (
        <ConfirmModal
          isOpen={showConfirmRemove}
          onClose={() => {
            setShowConfirmRemove(false);
            setSelectedMember(null);
          }}
          onConfirm={confirmRemoveMember}
          title="Expulsar Miembro"
          message={`¿Estás seguro de expulsar a ${selectedMember.nombre} (${selectedMember.email}) de la organización? Esta acción no se puede deshacer.`}
          type="warning"
          confirmText="Sí, Expulsar"
          cancelText="Cancelar"
        />
      )}
    </div>
  );
};

export default ManageOrganizationPanel;
