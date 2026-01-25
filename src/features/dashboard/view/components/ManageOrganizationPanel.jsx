import React, { useState, useEffect, useMemo } from 'react';
import styles from './ManageOrganizationPanel.module.css';
import { useAuthUser } from '@/shared/data/Login/useAuthUser';
import {
  MEMBER_STATUS,
  labels,
  buttons,
  messages,
  statusFilterOptions,
  getStatusBadge,
  formatDate,
  canInviteMoreMembers,
  canModifyMember,
  apiEndpoints
} from '@/shared/data/GestionOrganizacion';
import { 
  getOrganizationMembers, 
  getOrganizationLogo, 
  getMemberStores,
  loadCompleteOrganizationData
} from '@/services/organizationService';
import InviteMemberModal from './InviteMemberModal';
import EditOrganizationModal from './EditOrganizationModal';
import { useToast } from '@/shared/components/Toast';
import ProfessionalModal from '@/shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';

/**
 * ManageOrganizationPanel - Panel de gestión de organización
 * Muestra información, miembros y tiendas asociadas
 */
const ManageOrganizationPanel = ({ organization: organizationProp, currentUser }) => {
  const { dbUser } = useAuthUser();
  const [organization, setOrganization] = useState(null);
  const [members, setMembers] = useState([]);
  const [stores, setStores] = useState([]);
  const [logoUrl, setLogoUrl] = useState(null);
  const [anfitrionName, setAnfitrionName] = useState(null); // Nombre del anfitrión
  const [searchMember, setSearchMember] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmRemove, setShowConfirmRemove] = useState(false);
  const [showConfirmCancelInvitation, setShowConfirmCancelInvitation] = useState(false);
  const [showConfirmResend, setShowConfirmResend] = useState(false);
  const [showConfirmLeave, setShowConfirmLeave] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // Mostrar spinner mientras carga
  
  // Estados de loading para operaciones individuales
  const [isRemoving, setIsRemoving] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [isChangingRole, setIsChangingRole] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [showCreatedDate, setShowCreatedDate] = useState(true);
  
  const toast = useToast();

  // Verificar si el usuario actual es el anfitrión de la organización
  const isAnfitrion = useMemo(() => {
    const anfitrionId = organization?.anfitrion_id || organization?.metadata?.anfitrionId;
    const result = anfitrionId && dbUser?.id && anfitrionId === dbUser.id;
    console.log('🔐 [ManageOrganizationPanel] Verificación de anfitrión:', {
      anfitrionId,
      dbUserId: dbUser?.id,
      isAnfitrion: result
    });
    return result;
  }, [organization?.anfitrion_id, organization?.metadata?.anfitrionId, dbUser?.id]);

  console.log('🎯 [ManageOrganizationPanel] Props recibidas:', {
    organizationProp_id: organizationProp?.id,
    organizationProp_name: organizationProp?.name,
    organizationProp_anfitrion: organizationProp?.metadata?.anfitrionId,
    dbUserId: dbUser?.id,
    isAnfitrion
  });

  // Cargar datos de la organización
  useEffect(() => {
    console.log('🔄 [ManageOrganizationPanel] useEffect - organizationProp cambió:', {
      id: organizationProp?.id,
      name: organizationProp?.name,
      anfitrion_id: organizationProp?.metadata?.anfitrionId
    });
    
    if (organizationProp) {
      // Transformar la organización al formato que espera el componente
      const transformedOrg = {
        id: organizationProp.id,
        nombre: organizationProp.name,
        tipo: organizationProp.metadata?.tipo,
        descripcion: organizationProp.description,
        email_anfitrion: organizationProp.metadata?.emailAnfitrion,
        anfitrion_id: organizationProp.metadata?.anfitrionId,
        created_at: organizationProp.metadata?.fechaCreacion,
        // Mantener también el formato original por si acaso
        ...organizationProp
      };
      
      console.log('🔄 [ManageOrganizationPanel] Organización transformada:', transformedOrg);
      
      // Usar la organización que viene de las props (ya validada por el padre)
      setOrganization(transformedOrg);
      setIsLoading(false);
      
      // Cargar miembros y stores para esta organización
      if (organizationProp.id) {
        loadMembers(organizationProp.id);
        loadLogo(organizationProp.id);
        loadMemberStores(organizationProp.id); // 🔧 CARGAR TIENDAS
        // Cargar nombre del anfitrión
        if (transformedOrg.anfitrion_id || transformedOrg.email_anfitrion) {
          loadAnfitrionName(transformedOrg.anfitrion_id, transformedOrg.email_anfitrion);
        }
      }
    } else {
      setOrganization(null);
      setMembers([]);
      setLogoUrl(null);
      setStores([]);
      setIsLoading(false);
    }
  }, [organizationProp]);

  // Efecto para ocultar fecha de creación después de 5 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowCreatedDate(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  // Cargar miembros desde la API
  const loadMembers = async (organizacionId) => {
    console.log('👥 [ManageOrganizationPanel] Cargando miembros para organizacion:', organizacionId);
    try {
      const result = await getOrganizationMembers(organizacionId);
      console.log('📋 [ManageOrganizationPanel] Resultado de miembros:', result);
      
      if (result.success && result.data) {
        console.log('✅ [ManageOrganizationPanel] Miembros cargados:', result.data.length);
        setMembers(result.data);
      } else {
        console.log('⚠️ [ManageOrganizationPanel] No hay miembros o error en respuesta');
        setMembers([]);
      }
    } catch (error) {
      console.error('❌ [ManageOrganizationPanel] Error cargando miembros:', error);
      setMembers([]);
    }
  };

  // Cargar logo de la organización
  const loadLogo = async (organizacionId) => {
    console.log('🖼️ [ManageOrganizationPanel] Cargando logo para organizacion:', organizacionId);
    try {
      const result = await getOrganizationLogo(organizacionId);
      console.log('📋 [ManageOrganizationPanel] Resultado de logo:', result);
      
      if (result.success && result.data) {
        const logo = result.data.find(img => img.tipo_imagen === 'logo');
        if (logo) {
          console.log('✅ [ManageOrganizationPanel] Logo encontrado:', logo.url_imagen);
          setLogoUrl(logo.url_imagen);
        } else {
          console.log('⚠️ [ManageOrganizationPanel] No se encontró logo tipo "logo"');
        }
      }
    } catch (error) {
      console.error('❌ [ManageOrganizationPanel] Error cargando logo:', error);
      setLogoUrl(null);
    }
  };

  // Cargar nombre del anfitrión desde la tabla de usuarios
  const loadAnfitrionName = async (anfitrionId, emailAnfitrion) => {
    console.log('👤 [ManageOrganizationPanel] Cargando nombre del anfitrión:', { anfitrionId, emailAnfitrion });
    
    try {
      // Primero intentar por ID
      let response = await fetch(`/api/usuarios/${anfitrionId}`);
      let result = await response.json();
      console.log('📋 [ManageOrganizationPanel] Resultado por ID:', result);
      
      if (result.success && result.data) {
        console.log('✅ [ManageOrganizationPanel] Anfitrión encontrado por ID:', result.data.nombre_completo);
        setAnfitrionName(result.data.nombre_completo);
        return;
      }
      
      // Si no se encuentra por ID y tenemos email, buscar por email
      if (emailAnfitrion) {
        console.log('🔍 [ManageOrganizationPanel] Buscando por email:', emailAnfitrion);
        response = await fetch(`/api/usuarios/buscar?query=${encodeURIComponent(emailAnfitrion)}`);
        result = await response.json();
        console.log('📋 [ManageOrganizationPanel] Resultado por email:', result);
        
        if (result.success && result.data && result.data.length > 0) {
          // Buscar coincidencia exacta de email
          const usuario = result.data.find(u => u.email === emailAnfitrion);
          if (usuario) {
            console.log('✅ [ManageOrganizationPanel] Anfitrión encontrado por email:', usuario.nombre_completo);
            setAnfitrionName(usuario.nombre_completo);
            return;
          }
        }
      }
      
      console.log('⚠️ [ManageOrganizationPanel] No se encontró anfitrión, usando email como fallback');
      setAnfitrionName(emailAnfitrion || null);
      
    } catch (error) {
      console.error('❌ [ManageOrganizationPanel] Error cargando anfitrión:', error);
      setAnfitrionName(emailAnfitrion || null);
    }
  };

  // Cargar tiendas de miembros activos
  const loadMemberStores = async (organizacionId) => {
    try {
      const result = await getMemberStores(organizacionId);
      
      if (result.success && result.data) {
        setStores(result.data);
      } else {
        setStores([]);
      }
    } catch (error) {
      setStores([]);
    }
  };

  // Filtrar miembros (memoizado para mejor performance)
  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchesSearch = 
        member.nombre.toLowerCase().includes(searchMember.toLowerCase()) ||
        member.email.toLowerCase().includes(searchMember.toLowerCase());
      
      const matchesStatus = filterStatus === 'all' || member.estado === filterStatus;

      return matchesSearch && matchesStatus;
    });
  }, [members, searchMember, filterStatus]);

  // Handlers de modales
  const handleInviteSuccess = async (result) => {
    // Recargar lista de miembros desde la API
    if (organization?.id) {
      await loadMembers(organization.id);
      await loadMemberStores(organization.id); // Recargar tiendas
    }
    
    // Mostrar mensaje de éxito
    if (result.total === 1) {
      toast.success(`Invitación enviada a ${result.exitosos[0].email}`, 5000);
    } else {
      toast.success(`${result.total} invitaciones enviadas exitosamente`, 5000);
      
      // Si hay fallidos, mostrar advertencia
      if (result.fallidos && result.fallidos.length > 0) {
        setTimeout(() => {
          toast.warning(`${result.fallidos.length} invitaciones no pudieron ser enviadas`, 5000);
        }, 1000);
      }
    }
  };

  const handleEditSuccess = async () => {
    // Los datos se actualizan automáticamente cuando el padre recarga
    // La organización se pasará por props con los datos actualizados
    toast.success(messages.organizationUpdated, 5000);
  };
  // Expulsar miembro
  const handleRemoveMember = (member) => {
    if (isRemoving || isCancelling || isResending) return; // Prevenir si hay operación en curso
    setSelectedMember(member);
    setShowConfirmRemove(true);
  };

  const confirmRemoveMember = async () => {
    if (!selectedMember || !organization || isRemoving) return;

    setIsRemoving(true);
    try {
      const response = await fetch(apiEndpoints.removeMember(organization.id, selectedMember.id), {
        method: 'DELETE'
      });

      const result = await response.json();
      
      if (result.success) {
        setMembers(prev => prev.filter(m => m.id !== selectedMember.id));
        await loadMemberStores(organization.id); // Recargar tiendas
        toast.error(messages.memberRemoved(selectedMember.nombre), 5000);
      } else {
        toast.error(result.message || messages.errorRemoving);
      }
    } catch (error) {
      toast.error(messages.errorRemoving);
    } finally {
      setIsRemoving(false);
      setShowConfirmRemove(false);
      setSelectedMember(null);
    }
  };

  // Cancelar invitación pendiente
  const handleCancelInvitation = (member) => {
    if (isRemoving || isCancelling || isResending) return; // Prevenir si hay operación en curso
    setSelectedMember(member);
    setShowConfirmCancelInvitation(true);
  };

  const confirmCancelInvitation = async () => {
    if (!selectedMember || !organization || isCancelling) return;

    setIsCancelling(true);
    try {
      const response = await fetch(apiEndpoints.removeMember(organization.id, selectedMember.id), {
        method: 'DELETE'
      });

      const result = await response.json();
      
      if (result.success) {
        setMembers(prev => prev.filter(m => m.id !== selectedMember.id));
        await loadMemberStores(organization.id); // Recargar tiendas
        toast.error(messages.invitationCancelled(selectedMember.nombre), 5000);
      } else {
        toast.error(result.message || messages.errorCancellingInvitation);
      }
    } catch (error) {
      toast.error(messages.errorCancellingInvitation);
    } finally {
      setIsCancelling(false);
      setShowConfirmCancelInvitation(false);
      setSelectedMember(null);
    }
  };

  // Reenviar invitación
  const handleResendInvitation = (member) => {
    if (isRemoving || isCancelling || isResending) return; // Prevenir si hay operación en curso
    setSelectedMember(member);
    setShowConfirmResend(true);
  };

  const confirmResendInvitation = async () => {
    if (!selectedMember || !organization || isResending) return;

    setIsResending(true);
    try {
      const response = await fetch(apiEndpoints.resendInvitation(organization.id, selectedMember.id), {
        method: 'POST'
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || messages.errors.resendFailed);
      }

      toast.success(messages.success.invitationResent);
      await loadMembers(organization.id);
      setShowConfirmResend(false);
      setSelectedMember(null);
    } catch (error) {
      console.error('Error al reenviar invitación:', error);
      toast.error(error.message || messages.errors.resendFailed);
    } finally {
      setIsResending(false);
    }
  };

  // Abandonar organización (para miembros)
  const handleLeaveOrganization = () => {
    if (isLeaving) return; // Prevenir si hay operación en curso
    setShowConfirmLeave(true);
  };

  const confirmLeaveOrganization = async () => {
    if (isLeaving) return;

    setIsLeaving(true);
    
    try {
      // Obtener el miembro actual del usuario en esta organización
      const currentUserMember = members.find(m => m.usuario_id === dbUser?.id);
      
      if (!currentUserMember) {
        throw new Error('No se encontró tu membresía en la organización');
      }

      const response = await fetch(
        `${apiEndpoints.removeMember(organization.id, currentUserMember.id)}?voluntary=true`,
        { method: 'DELETE' }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Error al abandonar la organización');
      }

      toast.success('Has abandonado la organización exitosamente');
      
      // Limpiar cache y recargar página para mostrar estado sin organización
      localStorage.removeItem('mock_organization');
      window.location.reload();
      
    } catch (error) {
      console.error('Error al abandonar organización:', error);
      toast.error(error.message || 'No se pudo abandonar la organización');
    } finally {
      setIsLeaving(false);
      setShowConfirmLeave(false);
    }
  };

  // Eliminar organización (solo para anfitrión)
  const handleDeleteOrganization = () => {
    if (isDeleting) return; // Prevenir si hay operación en curso
    setShowConfirmDelete(true);
  };

  const confirmDeleteOrganization = async () => {
    if (!organization?.id || isDeleting) return; // 🔒 Prevenir múltiples clicks
    
    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/organizaciones/${organization.id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error al eliminar organización');
      }
      
      toast.success('Organización eliminada exitosamente');
      
      // Cerrar modales y redirigir al dashboard
      setShowConfirmDelete(false);
      
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 500);
      
    } catch (error) {
      console.error('Error eliminando organización:', error);
      toast.error(error.message || 'Error al eliminar la organización. Intenta nuevamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  // Mientras está cargando, mostrar spinner
  if (isLoading) {
    return (
      <div className={styles['manage-panel']}>
        <div className={styles['loading-container']}>
          <div className={styles['spinner']}></div>
        </div>
      </div>
    );
  }

  // Si no hay organización después de cargar, mostrar mensaje
  if (!organization) {
    return (
      <div className={styles['manage-panel']}>
        <div className={styles['no-organization']}>
          {messages.noOrganization}
        </div>
      </div>
    );
  }

  const { canInvite, reason } = canInviteMoreMembers(members.length);

  return (
    <div className={styles['manage-panel']}>
      {/* Cabecera de Organización */}
      <div className={styles['org-header']}>
        {/* Botones de acción */}
        <div className={styles['org-actions']}>
          {/* Botón Editar - Solo para anfitrión */}
          {organization && dbUser && isAnfitrion && (
            <>
              <button
                className={styles['btn-edit']}
                onClick={() => setShowEditModal(true)}
                title={buttons.editOrganization}
                aria-label={buttons.editOrganization}
              >
                {buttons.edit}
              </button>
              
              {/* Botón Eliminar - Solo para anfitrión */}
              <button
                className={styles['btn-delete']}
                onClick={handleDeleteOrganization}
                title="Eliminar organización"
                aria-label="Eliminar organización"
                disabled={isDeleting}
              >
                Eliminar
              </button>
            </>
          )}
          
          {/* Botón Abandonar - Solo para miembros (no anfitriones) */}
          {organization && dbUser && !isAnfitrion && (
            <button
              className={`${styles['btn-action']} ${styles['btn-leave']}`}
              onClick={handleLeaveOrganization}
              title="Abandonar organización"
              aria-label="Abandonar organización"
              disabled={isLeaving}
            >
              🚪 Abandonar
            </button>
          )}
        </div>

        <div className={styles['org-header-content']}>
          <div className={styles['org-logo-container']}>
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={labels.logoAlt(organization.nombre)} 
                className={styles['org-logo']}
              />
            ) : (
              <div className={styles['org-logo-placeholder']}>
                🏢
              </div>
            )}
          </div>

          <div className={styles['org-info']}>
            <div className={styles['org-title-section']}>
              <h2 className={styles['org-name']}>{organization.nombre}</h2>
              <span className={styles['org-type']}>
                {organization.tipo ? organization.tipo.charAt(0).toUpperCase() + organization.tipo.slice(1) : labels.noType}
              </span>
            </div>
            
            {organization.descripcion && (
              <p className={styles['org-description']}>{organization.descripcion}</p>
            )}
            
            <div className={styles['org-meta']}>
              <div className={styles['org-meta-item']}>
                <span className={styles['org-meta-icon']}>👤</span>
                <span className={styles['org-meta-label']}>Anfitrión:</span>
                <span className={styles['org-meta-value']}>{anfitrionName || organization.email_anfitrion || labels.notSpecified}</span>
              </div>
              
              {/* Espacio reservado invisible para la fecha */}
              <div className={styles['org-meta-item']} style={{ visibility: 'hidden', height: '1.4rem' }}>
                <span className={styles['org-meta-icon']}>📅</span>
                <span className={styles['org-meta-label']}>Creada:</span>
                <span className={styles['org-meta-value']}>00 de ene de 0000</span>
              </div>
            </div>
            
            {/* Fecha de creación flotante superpuesta */}
            {organization.created_at && showCreatedDate && (
              <div className={`${styles['org-meta-date-floating']} ${styles['org-meta-item-fade']}`}>
                <span className={styles['org-meta-icon']}>📅</span>
                <span className={styles['org-meta-label']}>Creada:</span>
                <span className={styles['org-meta-value']}>{formatDate(organization.created_at)}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Sección de Miembros - Solo visible para el anfitrión */}
      {isAnfitrion && (
      <div className={styles['members-section']}>
        <div className={styles['members-header']}>
          <h3 className={styles['section-title']}>
            {labels.members} ({members.length}/5)
          </h3>
          <button
            className={styles['btn-invite']}
            onClick={() => setShowInviteModal(true)}
            disabled={!canInvite}
            title={canInvite ? buttons.inviteMember : reason}
            aria-label={buttons.inviteMember}
          >
            ➕ {buttons.inviteMember}
          </button>
        </div>

        {/* Filtros */}
        <div className={styles['members-filters']}>
          <input
            type="text"
            placeholder={labels.searchPlaceholder}
            value={searchMember}
            onChange={(e) => setSearchMember(e.target.value)}
            className={styles['search-input']}
            aria-label="Buscar miembros por nombre o email"
          />

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={styles['filter-select']}
            aria-label="Filtrar miembros por estado"
          >
            {statusFilterOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Tabla de Miembros - Desktop */}
        {filteredMembers.length === 0 ? (
          <div className={styles['empty-members']}>
            <p>{messages.noMembers}</p>
          </div>
        ) : (
          <>
            {/* Tabla para desktop */}
            <div className={styles['members-table-container']}>
              <table className={styles['members-table']}>
                <thead>
                  <tr>
                    <th>{labels.memberName}</th>
                    <th>{labels.memberEmail}</th>
                    <th>{labels.memberStatus}</th>
                    <th>{labels.invitationDate}</th>
                    <th>{labels.actions}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMembers.map((member) => {
                    const status = getStatusBadge(member.estado);
                    const isAnfitrion = member.email === organization.email_anfitrion;
                    const { canModify } = canModifyMember(member, organization.email_anfitrion);

                    return (
                      <tr key={member.id}>
                        <td>
                          {member.nombre}
                          {isAnfitrion && (
                            <span className={styles['host-badge']} title={messages.hostBadgeTooltip}>
                              👑
                            </span>
                          )}
                        </td>
                        <td>{member.email}</td>
                        <td>
                          <span className={`${styles.badge} ${styles[status.class]}`}>
                            {status.text}
                          </span>
                        </td>
                        <td>{formatDate(member.fecha_invitacion)}</td>
                        <td>
                          <div className={styles['action-buttons']}>
                            {canModify && member.estado === MEMBER_STATUS.ACCEPTED && (
                              <button
                                className={`${styles['btn-action']} ${styles['btn-danger']}`}
                                onClick={() => handleRemoveMember(member)}
                                title={buttons.removeMember}
                                aria-label={`${buttons.removeMember} - ${member.nombre}`}
                              >
                                🚫
                              </button>
                            )}
                            {member.estado === MEMBER_STATUS.PENDING && (
                              <>
                                <button
                                  className={`${styles['btn-action']} ${styles['btn-cancel']}`}
                                  onClick={() => handleCancelInvitation(member)}
                                  title={buttons.cancelInvitation}
                                  aria-label={`${buttons.cancelInvitation} - ${member.nombre}`}
                                >
                                  ❌
                                </button>
                                <span className={styles['pending-text']}>{messages.awaitingAcceptance}</span>
                              </>
                            )}
                            {member.estado === MEMBER_STATUS.REJECTED && (
                              <button
                                className={`${styles['btn-action']} ${styles['btn-resend']}`}
                                onClick={() => handleResendInvitation(member)}
                                title={buttons.resendInvitation}
                                aria-label={`${buttons.resendInvitation} - ${member.nombre}`}
                              >
                                📧
                              </button>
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
              const { canModify } = canModifyMember(member, organization.email_anfitrion);

              return (
                <div key={member.id} className={styles['member-card']}>
                  <div className={styles['member-main']}>
                    <span className={styles['member-name']}>
                      {member.nombre}
                      {isAnfitrion && (
                        <span className={styles['host-badge']} title={messages.hostBadgeTooltipShort}>
                          👑
                        </span>
                      )}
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

                  {canModify && member.estado === MEMBER_STATUS.ACCEPTED && (
                    <div className={styles['action-buttons']}>
                      <button
                        className={styles['btn-action']}
                        onClick={() => handleChangeRole(member)}
                        title={buttons.changeRole}
                        aria-label={`${buttons.changeRole} - ${member.nombre}`}
                      >
                        🔄 {buttons.changeRole}
                      </button>
                      <button
                        className={`${styles['btn-action']} ${styles['btn-danger']}`}
                        onClick={() => handleRemoveMember(member)}
                        title={buttons.removeMember}
                        aria-label={`${buttons.removeMember} - ${member.nombre}`}
                      >
                        🚫 {buttons.removeMember}
                      </button>
                    </div>
                  )}
                  
                  {member.estado === MEMBER_STATUS.PENDING && (
                    <div className={styles['pending-actions']}>
                      <button
                        className={`${styles['btn-action']} ${styles['btn-cancel']}`}
                        onClick={() => handleCancelInvitation(member)}
                        title={buttons.cancelInvitation}
                        aria-label={`${buttons.cancelInvitation} - ${member.nombre}`}
                      >
                        ❌ {buttons.cancelInvitation}
                      </button>
                      <span className={styles['pending-text']}>⏳ {messages.awaitingAcceptance}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
        )}
      </div>
      )}

      {/* Sección de Tiendas Asociadas */}
      <div className={styles['stores-section']}>
        <div className={styles['stores-header']}>
          <h3 className={styles['section-title']}>
            🏪 {labels.stores || 'Tiendas Asociadas'}
          </h3>
          <span className={styles['stores-count']}>
            {stores.length} {stores.length === 1 ? 'tienda' : 'tiendas'}
          </span>
        </div>

        <div className={styles['stores-grid']}>
          {(() => {
            // Crear array de 5 posiciones vacías
            const positions = new Array(5).fill(null);
            
            if (stores.length > 0) {
              // Mapeo: store[0]->col3, store[1]->col2, store[2]->col4, store[3]->col1, store[4]->col5
              // Índices de columnas: 0,1,2,3,4 representan col1,col2,col3,col4,col5
              const positionMap = {
                0: 2, // primera tienda -> columna 3 (índice 2)
                1: 1, // segunda tienda -> columna 2 (índice 1)
                2: 3, // tercera tienda -> columna 4 (índice 3)
                3: 0, // cuarta tienda -> columna 1 (índice 0)
                4: 4  // quinta tienda -> columna 5 (índice 4)
              };
              
              // Colocar cada tienda en su posición correspondiente
              stores.forEach((store, index) => {
                const targetPosition = positionMap[index];
                if (targetPosition !== undefined) {
                  positions[targetPosition] = store;
                }
              });
            }
            
            // Renderizar TODAS las 5 posiciones (con o sin tienda)
            return positions.map((store, columnIndex) => {
              const columnClass = columnIndex + 1; // 1 a 5 para col1-col5
              
              return (
                <div 
                  key={columnIndex}
                  className={`${styles['store-card']} ${styles[`store-card-${columnClass}`]}`}
                >
                  {store ? (
                    <a 
                      href={`/tienda/${store.id}`}
                      className={styles['store-link']}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <div className={styles['store-logo']}>
                        {store.logo ? (
                          <img 
                            src={store.logo} 
                            alt={store.nombre}
                            onError={(e) => {
                              e.target.src = 'https://via.placeholder.com/120?text=Sin+Logo';
                            }}
                          />
                        ) : (
                          <div className={styles['store-logo-placeholder']}>
                            🏪
                          </div>
                        )}
                      </div>
                      
                      <div className={styles['store-info']}>
                        <h4 className={styles['store-name']}>{store.nombre}</h4>
                        <p className={styles['store-owner']}>
                          {store.propietario.nombre}
                        </p>
                      </div>
                    </a>
                  ) : (
                    <div className={styles['store-empty']}>
                      {/* Espacio vacío sin texto */}
                    </div>
                  )}
                </div>
              );
            });
          })()}
        </div>
      </div>

      {/* Modales - Solo para anfitriones */}
      {isAnfitrion && (
      <>
        <InviteMemberModal
          isOpen={showInviteModal}
          onClose={() => setShowInviteModal(false)}
          onSuccess={handleInviteSuccess}
          currentMembersCount={members.length}
          organizacionId={organization?.id}
        />

        <EditOrganizationModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSuccess={handleEditSuccess}
          organization={organization}
          logoUrl={logoUrl}
        />

        {/* Modal de confirmación - Expulsar miembro */}
        {showConfirmRemove && selectedMember && (
          <ProfessionalModal
            isOpen={showConfirmRemove}
            onClose={() => {
              if (!isRemoving) {
                setShowConfirmRemove(false);
                setSelectedMember(null);
              }
            }}
            title="Expulsar Miembro"
            description={messages.confirmRemoveMember(selectedMember.nombre, selectedMember.email)}
            type="warning"
            primaryButton={{
              label: 'Sí, Expulsar',
              onClick: confirmRemoveMember,
              loading: isRemoving,
              loadingLabel: 'Expulsando...',
              icon: TablerIcons.IconUserX
            }}
            secondaryButton={{
              label: buttons.cancel,
              onClick: () => {
                setShowConfirmRemove(false);
                setSelectedMember(null);
              }
            }}
          />
        )}

        {/* Modal de confirmación - Cancelar invitación */}
        {showConfirmCancelInvitation && selectedMember && (
          <ProfessionalModal
            isOpen={showConfirmCancelInvitation}
            onClose={() => {
              if (!isCancelling) {
                setShowConfirmCancelInvitation(false);
                setSelectedMember(null);
              }
            }}
            title="Cancelar Invitación"
            description={messages.confirmCancelInvitation(selectedMember.nombre, selectedMember.email)}
            type="warning"
            primaryButton={{
              label: 'Sí, Cancelar',
              onClick: confirmCancelInvitation,
              loading: isCancelling,
              loadingLabel: 'Cancelando...',
              icon: TablerIcons.IconMailX
            }}
            secondaryButton={{
              label: buttons.cancel,
              onClick: () => {
                setShowConfirmCancelInvitation(false);
                setSelectedMember(null);
              }
            }}
          />
        )}

        {/* Modal de confirmación - Reenviar invitación */}
        {showConfirmResend && selectedMember && (
          <ProfessionalModal
            isOpen={showConfirmResend}
            onClose={() => {
              if (!isResending) {
                setShowConfirmResend(false);
                setSelectedMember(null);
              }
            }}
            title="Reenviar Invitación"
            description={messages.confirmResendInvitation(selectedMember.nombre, selectedMember.email)}
            type="info"
            primaryButton={{
              label: 'Sí, Reenviar',
              onClick: confirmResendInvitation,
              loading: isResending,
              loadingLabel: 'Reenviando...',
              icon: TablerIcons.IconMailForward
            }}
            secondaryButton={{
              label: buttons.cancel,
              onClick: () => {
                setShowConfirmResend(false);
                setSelectedMember(null);
              }
            }}
          />
        )}
      </>
      )}

      {/* Modal de confirmación - Eliminar organización (para anfitrión) */}
      {isAnfitrion && showConfirmDelete && (
        <ProfessionalModal
          isOpen={showConfirmDelete}
          onClose={() => {
            if (!isDeleting) {
              setShowConfirmDelete(false);
            }
          }}
          title="¿Eliminar Organización?"
          description={`¿Estás seguro de que deseas eliminar ${organization.nombre}? Esta acción es PERMANENTE.`}
          type="error"
          items={[
            'Todos los miembros perderán acceso',
            'Todas las tiendas asociadas se desvincularán',
            'Esta acción no se puede deshacer'
          ]}
          primaryButton={{
            label: 'Sí, Eliminar',
            onClick: confirmDeleteOrganization,
            loading: isDeleting,
            loadingLabel: 'Eliminando...',
            icon: TablerIcons.IconTrash
          }}
          secondaryButton={{
            label: 'Cancelar',
            onClick: () => setShowConfirmDelete(false)
          }}
        />
      )}

      {/* Modal de confirmación - Abandonar organización (para miembros) */}
      {!isAnfitrion && showConfirmLeave && (
        <ProfessionalModal
          isOpen={showConfirmLeave}
          onClose={() => {
            if (!isLeaving) {
              setShowConfirmLeave(false);
            }
          }}
          title="Abandonar Organización"
          description={`¿Estás seguro de que deseas abandonar ${organization.nombre}?`}
          type="error"
          items={[
            'Esta acción no se puede deshacer',
            'Perderás el acceso a la organización',
            'Perderás el acceso a sus recursos'
          ]}
          primaryButton={{
            label: 'Sí, Abandonar',
            onClick: confirmLeaveOrganization,
            loading: isLeaving,
            loadingLabel: 'Abandonando...',
            icon: TablerIcons.IconLogout
          }}
          secondaryButton={{
            label: 'Cancelar',
            onClick: () => setShowConfirmLeave(false)
          }}
        />
      )}
    </div>
  );
};

export default ManageOrganizationPanel;
