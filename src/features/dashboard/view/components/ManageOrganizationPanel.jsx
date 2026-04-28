import React, { useState, useEffect } from 'react';
import styles from './ManageOrganizationPanel.module.css';
import {
  useAuthUser,
  MEMBER_STATUS,
  buttons,
  messages,
  apiEndpoints
} from '@/features/dashboard/viewmodel/dashboard-data.contract';
import InviteMemberModal from './InviteMemberModal';
import EditOrganizationModal from './EditOrganizationModal';
import { useToast } from '@/shared/components/Toast';
import ProfessionalModal from '@/shared/components/Modal/ProfessionalModal';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';
import * as TablerIcons from '@tabler/icons-react';
import { removeMemberFromOrganizationUseCase, deleteOrganizationUseCase } from '../../application/use-cases/organization-operations.use-case';

// Hooks personalizados
import { useResponsive } from '../../viewmodel/useResponsive';
import { useOrganizationData } from '../../viewmodel/useOrganizationData';

// Componentes modulares
import OrganizationHeader from './organization/OrganizationHeader';
import MembersSection from './organization/MembersSection';
import MobileActionButtons from './organization/MobileActionButtons';
import AssociatedStoresSection from './organization/AssociatedStoresSection';
import PendingInvitationsCollapsible from './organization/PendingInvitationsCollapsible';

/**
 * ManageOrganizationPanel - Panel de gestión de organización modularizado
 * Vista responsive con componentes optimizados para móvil y desktop
 */
const ManageOrganizationPanel = ({ organization: organizationProp, currentUser, onUpdate }) => {
  const { dbUser } = useAuthUser();
  const toast = useToast();
  
  // Usar hook responsive
  const { isMobile } = useResponsive();
  
  // Usar hook de organización (centraliza toda la lógica de datos)
  const {
    organization,
    members,
    stores,
    logoData,
    anfitrionName,
    isAnfitrion,
    isLoading,
    filteredMembers,
    searchMember,
    setSearchMember,
    filterStatus,
    setFilterStatus,
    loadMembers,
    loadMemberStores,
    setOrganization
  } = useOrganizationData(organizationProp, dbUser);

  // Estados para modales
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showConfirmRemove, setShowConfirmRemove] = useState(false);
  const [showConfirmCancelInvitation, setShowConfirmCancelInvitation] = useState(false);
  const [showConfirmLeave, setShowConfirmLeave] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  
  // Estados de loading para operaciones
  const [loadingStates, setLoadingStates] = useState({});

  const setLoading = (key, value) => {
    setLoadingStates(prev => ({ ...prev, [key]: value }));
  };

  // Handlers de modales
  const handleInviteSuccess = async (result) => {
    // ✅ Validar que result existe y tiene los datos esperados
    if (!result || !result.total) {
      console.warn('[handleInviteSuccess] ⚠️ Result vacío o sin total, recargar miembros de todas formas');
    }
    
    // Recargar lista de miembros desde la API
    if (organization?.id) {
      await loadMembers(organization.id);
      await loadMemberStores(organization.id);
    }
    
    // Mostrar mensaje de éxito (solo si result tiene datos)
    if (result && result.total) {
      if (result.total === 1) {
        const email = result.exitosos && result.exitosos.length > 0 
          ? result.exitosos[0] 
          : 'usuario';
        toast.success(`Invitación enviada a ${email}`, 5000);
      } else {
        toast.success(`${result.total} invitaciones enviadas exitosamente`, 5000);
        
        if (result.fallidos && result.fallidos.length > 0) {
          setTimeout(() => {
            toast.warning(`${result.fallidos.length} invitaciones no pudieron ser enviadas`, 5000);
          }, 1000);
        }
      }
    } else {
      // Fallback: mostrar mensaje genérico
      toast.success('Invitación enviada exitosamente', 5000);
    }
  };

  const handleEditSuccess = async () => {
    toast.success(messages.organizationUpdated, 5000);
    // Recargar datos de la organización después de editar
    if (onUpdate) {
      await onUpdate();
    }
  };
  // Expulsar miembro
  const handleRemoveMember = (member) => {
    setSelectedMember(member);
    setShowConfirmRemove(true);
  };

  const confirmRemoveMember = async () => {
    if (!selectedMember || !organization) return;

    const loadingKey = `removing_${selectedMember.id}`;
    setLoading(loadingKey, true);
    
    try {
      const result = await removeMemberFromOrganizationUseCase(
        organization.id,
        selectedMember.id,
        apiEndpoints.removeMember(organization.id, selectedMember.id)
      );
      
      if (result.success) {
        await loadMembers(organization.id);
        await loadMemberStores(organization.id);
        toast.error(messages.memberRemoved(selectedMember.nombre), 5000);
      } else {
        toast.error(result.error || messages.errorRemoving);
      }
    } catch (error) {
      toast.error(messages.errorRemoving);
    } finally {
      setLoading(loadingKey, false);
      setShowConfirmRemove(false);
      setSelectedMember(null);
    }
  };

  // Cancelar invitación pendiente
  const handleCancelInvitation = (member) => {
    setSelectedMember(member);
    setShowConfirmCancelInvitation(true);
  };

  const confirmCancelInvitation = async () => {
    if (!selectedMember || !organization) return;

    const loadingKey = `cancelling_${selectedMember.id}`;
    setLoading(loadingKey, true);
    
    try {
      const result = await removeMemberFromOrganizationUseCase(
        organization.id,
        selectedMember.id,
        apiEndpoints.removeMember(organization.id, selectedMember.id)
      );
      
      if (result.success) {
        await loadMembers(organization.id);
        await loadMemberStores(organization.id);
        toast.error(messages.invitationCancelled(selectedMember.nombre), 5000);
      } else {
        toast.error(result.error || messages.errorCancellingInvitation);
      }
    } catch (error) {
      toast.error(messages.errorCancellingInvitation);
    } finally {
      setLoading(loadingKey, false);
      setShowConfirmCancelInvitation(false);
      setSelectedMember(null);
    }
  };

  // Abandonar organización (para miembros)
  const handleLeaveOrganization = () => {
    setShowConfirmLeave(true);
  };

  const confirmLeaveOrganization = async () => {
    setLoading('leaving', true);
    
    try {
      const currentUserMember = members.find(m => m.usuario_id === dbUser?.id);
      
      if (!currentUserMember) {
        throw new Error('No se encontró tu membresía en la organización');
      }

      const result = await removeMemberFromOrganizationUseCase(
        organization.id,
        currentUserMember.id,
        `${apiEndpoints.removeMember(organization.id, currentUserMember.id)}?voluntary=true`
      );

      if (!result.success) {
        throw new Error(result.error || 'Error al abandonar la organización');
      }

      toast.success('Has abandonado la organización exitosamente');
      localStorage.removeItem('mock_organization');
      window.location.reload();
      
    } catch (error) {
      console.error('Error al abandonar organización:', error);
      toast.error(error.message || 'No se pudo abandonar la organización');
    } finally {
      setLoading('leaving', false);
      setShowConfirmLeave(false);
    }
  };

  // Eliminar organización (solo para anfitrión)
  const handleDeleteOrganization = () => {
    setShowConfirmDelete(true);
  };

  const confirmDeleteOrganization = async () => {
    if (!organization?.id) return;
    
    setLoading('deleting', true);
    
    try {
      const result = await deleteOrganizationUseCase(organization.id);

      if (!result.success) {
        throw new Error(result.error || 'Error al eliminar organización');
      }
      touchImageUrlsFromData(organization, logoData, result);
      
      toast.success('Organización eliminada exitosamente');
      setShowConfirmDelete(false);
      
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 500);
      
    } catch (error) {
      console.error('Error eliminando organización:', error);
      toast.error(error.message || 'Error al eliminar la organización. Intenta nuevamente.');
    } finally {
      setLoading('deleting', false);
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

  return (
    <div className={styles['manage-panel']}>
      {/* Botones móviles - Solo en vista móvil */}
      {isMobile && (
        <MobileActionButtons 
          isDarkMode={false}
          showOrgMenu={true}
          isAnfitrion={isAnfitrion}
          onEdit={() => setShowEditModal(true)}
          onDelete={handleDeleteOrganization}
          onLeave={handleLeaveOrganization}
          isDeleting={loadingStates.deleting}
          isLeaving={loadingStates.leaving}
        />
      )}

      {/* Header de Organización (componente modular) */}
      <OrganizationHeader
        organization={organization}
        logoData={logoData}
        anfitrionName={anfitrionName}
        isAnfitrion={isAnfitrion}
        isMobile={isMobile}
        onEdit={() => setShowEditModal(true)}
        onDelete={handleDeleteOrganization}
        onLeave={handleLeaveOrganization}
        isDeleting={loadingStates.deleting}
        isLeaving={loadingStates.leaving}
      />

      {/* Invitaciones Pendientes Colapsables */}
      {isAnfitrion && (
        <PendingInvitationsCollapsible
          invitaciones={members.filter(m => m.estado === MEMBER_STATUS.PENDING)}
          onCancelInvitation={handleCancelInvitation}
          isCancelling={Object.keys(loadingStates).some(key => key.startsWith('cancelling_'))}
        />
      )}

      {/* Sección de Miembros (componente modular) - Solo visible para el anfitrión */}
      {isAnfitrion && (
        <MembersSection
          members={members}
          filteredMembers={filteredMembers}
          isAnfitrion={isAnfitrion}
          organizationId={organization.id}
          isMobile={isMobile}
          searchMember={searchMember}
          setSearchMember={setSearchMember}
          filterStatus={filterStatus}
          setFilterStatus={setFilterStatus}
          onInviteMember={() => setShowInviteModal(true)}
          onRemoveMember={handleRemoveMember}
          onCancelInvitation={handleCancelInvitation}
          onChangeRole={() => {}}
          loadingStates={loadingStates}
        />
      )}

      {/* Sección de Tiendas Asociadas */}
      {stores && stores.length > 0 && (
        <AssociatedStoresSection 
          tiendas={stores}
          organizationId={organization.id}
        />
      )}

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
            logoData={logoData}
          />

          {/* Modal de confirmación - Expulsar miembro */}
          {showConfirmRemove && selectedMember && (
            <ProfessionalModal
              isOpen={showConfirmRemove}
              onClose={() => {
                if (!loadingStates[`removing_${selectedMember.id}`]) {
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
                loading: loadingStates[`removing_${selectedMember.id}`],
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
                if (!loadingStates[`cancelling_${selectedMember.id}`]) {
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
                loading: loadingStates[`cancelling_${selectedMember.id}`],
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
        </>
      )}

      {/* Modal de confirmación - Eliminar organización (para anfitrión) */}
      {isAnfitrion && showConfirmDelete && (
        <ProfessionalModal
          isOpen={showConfirmDelete}
          onClose={() => {
            if (!loadingStates.deleting) {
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
            loading: loadingStates.deleting,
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
            if (!loadingStates.leaving) {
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
            loading: loadingStates.leaving,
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
