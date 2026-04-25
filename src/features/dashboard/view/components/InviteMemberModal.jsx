import React, { useState, useEffect, useCallback } from 'react';
import { 
  invitationConfig, 
  invitationTexts, 
  invitationEndpoints 
} from '@/features/dashboard/viewmodel/dashboard-data.contract';
import { searchUsersForInviteUseCase, inviteMembersUseCase } from '../../application/use-cases/organization-operations.use-case';
import styles from './InviteMemberModal.module.css';

/**
 * InviteMemberModal - Modal para invitar nuevos miembros a la organización
 * Con búsqueda dinámica de usuarios existentes
 */
const InviteMemberModal = ({ isOpen, onClose, onSuccess, currentMembersCount = 0, organizacionId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successResults, setSuccessResults] = useState(null); // Guardar resultados exitosos

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setSearchQuery('');
      setUsers([]);
      setFilteredUsers([]);
      setSelectedUsers([]);
      setErrors({});
      setIsLoading(false);
      setSuccessResults(null);
    }
  }, [isOpen, currentMembersCount, organizacionId]);

  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        handleClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // Buscar usuarios desde la API con debounce
  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery || searchQuery.trim().length < invitationConfig.minSearchLength) {
        setUsers([]);
        setFilteredUsers([]);
        return;
      }

      setIsSearching(true);
      try {
        // Pasar organizacionId para filtrar usuarios que ya son miembros o propietarios
        const result = await searchUsersForInviteUseCase(
          searchQuery,
          organizacionId,
          invitationEndpoints.searchUsers(searchQuery, organizacionId)
        );
        
        if (result.success && result.users) {
          setUsers(result.users);
          setFilteredUsers(result.users);
        } else {
          setUsers([]);
          setFilteredUsers([]);
        }
      } catch (error) {
        // Falló la búsqueda, limpiar resultados
        setUsers([]);
        setFilteredUsers([]);
      } finally {
        setIsSearching(false);
      }
    };

    const timeoutId = setTimeout(searchUsers, invitationConfig.searchDebounceTime);
    return () => clearTimeout(timeoutId);
  }, [searchQuery, organizacionId]);

  const handleSelectUser = (user) => {
    // Verificar si el usuario ya está seleccionado
    if (selectedUsers.find(u => u.id === user.id)) {
      setErrors({ general: invitationTexts.validation.userAlreadySelected });
      setTimeout(() => setErrors({}), 3000);
      return;
    }

    // Verificar límite de miembros
    if (currentMembersCount + selectedUsers.length >= invitationConfig.maxSelectableUsers) {
      setErrors({ general: invitationTexts.validation.maxMembersReached(invitationConfig.maxSelectableUsers) });
      return;
    }

    // Agregar usuario a la lista
    setSelectedUsers(prev => [...prev, user]);
    setSearchQuery(''); // Limpiar búsqueda al seleccionar
    setFilteredUsers([]); // Ocultar resultados
    setErrors({}); // Limpiar errores
  };

  const handleRemoveUser = (userId) => {
    setSelectedUsers(prev => prev.filter(u => u.id !== userId));
  };

  // Manejar cierre del modal
  const handleClose = () => {
    // Solo notificar éxito si NO hay fallos
    if (successResults && successResults.fallidos && successResults.fallidos.length === 0) {
      onSuccess(successResults);
    }
    setSuccessResults(null);
    onClose();
  };

  // Función para limpiar errores y continuar (mantener modal abierto)
  const handleAcknowledgeError = () => {
    setErrors({});
    // Si había éxitos sin fallos, notificarlos ahora
    if (successResults && successResults.fallidos && successResults.fallidos.length === 0) {
      onSuccess(successResults);
      setSuccessResults(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLoading) return; // 🔒 Prevenir múltiples clicks
    
    // Validaciones
    if (selectedUsers.length === 0) {
      setErrors({ general: invitationTexts.validation.selectAtLeastOne });
      return;
    }

    if (!organizacionId) {
      setErrors({ general: invitationTexts.validation.noOrganizationId });
      return;
    }

    if (currentMembersCount + selectedUsers.length > invitationConfig.maxSelectableUsers) {
      setErrors({ general: invitationTexts.validation.wouldExceedLimit(invitationConfig.maxSelectableUsers) });
      return;
    }

    setIsLoading(true);
    
    try {
      // Preparar array de miembros para invitar
      const membersToInvite = selectedUsers.map(user => ({
        usuario_id: user.id,
        email: user.email,
        nombre: user.nombre_completo,
        rol_id: 5, // ✅ EMPRENDEDOR (role_id correcto)
        invitado_por: null // Se obtiene del token Clerk en el backend
      }));

      const result = await inviteMembersUseCase(
        organizacionId,
        membersToInvite,
        invitationEndpoints.inviteMembers(organizacionId)
      );

      if (result.success) {
        // Procesar resultados exitosos
        const invitations = result.invitations || [];
        const exitosos = invitations.filter(inv => inv.success);
        const fallidos = invitations.filter(inv => !inv.success);
        
        setSuccessResults({
          exitosos: exitosos.map(inv => inv.nombre || inv.email),
          fallidos: fallidos.map(inv => {
            let errorMessage = inv.error || 'Error desconocido';
            
            if (inv.errorType === 'NO_STORE') {
              errorMessage = `${inv.nombre || inv.email}: Esta persona no tiene tienda`;
            } else if (inv.errorType === 'NOT_ENTREPRENEUR') {
              errorMessage = `${inv.nombre || inv.email}: No es emprendedor`;
            } else if (inv.errorType === 'LIMIT_REACHED') {
              errorMessage = `${inv.nombre || inv.email}: Limite de miembros alcanzado`;
            } else if (inv.errorType === 'EMAIL_DUPLICATE') {
              errorMessage = `${inv.nombre || inv.email}: Ya es miembro`;
            }
            
            return {
              nombre: inv.nombre || inv.email,
              error: errorMessage
            };
          })
        });

        // Solo notificar éxito si TODOS fueron exitosos (sin fallos)
        if (exitosos.length > 0 && fallidos.length === 0 && onSuccess) {
          await onSuccess({
            total: exitosos.length,
            exitosos: exitosos.map(inv => inv.nombre || inv.email),
            fallidos: fallidos
          });
        }
      } else {
        // Error general en la operación
        setErrors({ 
          submit: result.error || invitationTexts.errorInviting 
        });
      }
    } catch (error) {
      console.error('Error invitando miembros:', error);
      setErrors({ 
        submit: error.message || invitationTexts.errorInviting 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={isLoading ? undefined : handleClose}>
      {/* Panel lateral de usuarios seleccionados */}
      {selectedUsers.length > 0 && (
        <div className={styles.selectedUsersPanel} onClick={(e) => e.stopPropagation()}>
          <div className={styles.selectedUsersHeader}>
            <span>{invitationTexts.selectedUsersHeader} ({selectedUsers.length})</span>
          </div>
          <div className={styles.selectedUsersList}>
            {selectedUsers.map(user => (
              <div key={user.id} className={styles.selectedUserCard}>
                <div className={styles.selectedUserInfo}>
                  <div className={styles.userAvatar}>
                    {user.nombre_completo.charAt(0).toUpperCase()}
                  </div>
                  <div className={styles.userDetails}>
                    <div className={styles.userName}>{user.nombre_completo}</div>
                    <div className={styles.userEmail}>{user.email}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveUser(user.id)}
                  className={styles.removeUserBtn}
                  title="Remover de la selección"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal principal */}
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>{invitationTexts.modalTitle}</h2>
          <button 
            className={styles.closeButton}
            onClick={handleClose}
            type="button"
            aria-label="Cerrar modal"
            disabled={isLoading}
            style={{
              opacity: isLoading ? 0.5 : 1,
              cursor: isLoading ? 'not-allowed' : 'pointer'
            }}
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalContent}>
          {/* SECCION: Mostrar resultados de invitaciones */}
          {successResults ? (
            <div style={{ padding: '20px', textAlign: 'center' }}>
              {/* Invitaciones exitosas */}
              {successResults.exitosos && successResults.exitosos.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ color: '#10b981', marginBottom: '12px', fontSize: '1.1rem', fontWeight: 'bold' }}>
                    ✓ Invitaciones Exitosas ({successResults.exitosos.length})
                  </h3>
                  <div style={{ textAlign: 'left', backgroundColor: '#f0fdf4', padding: '12px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
                    <ul style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
                      {successResults.exitosos.map((nombre, idx) => (
                        <li key={idx} style={{ padding: '8px', color: '#166534', borderBottom: idx < successResults.exitosos.length - 1 ? '1px solid #bbf7d0' : 'none' }}>
                          ✓ {nombre}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
              
              {/* Invitaciones fallidas */}
              {successResults.fallidos && successResults.fallidos.length > 0 && (
                <div style={{ marginBottom: '20px' }}>
                  <h3 style={{ color: '#ef4444', marginBottom: '12px', fontSize: '1.1rem', fontWeight: 'bold' }}>
                    ✗ Invitaciones Fallidas ({successResults.fallidos.length})
                  </h3>
                  <div style={{ textAlign: 'left', backgroundColor: '#fef2f2', padding: '12px', borderRadius: '8px', border: '1px solid #fecaca' }}>
                    <ul style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
                      {successResults.fallidos.map((item, idx) => (
                        <li key={idx} style={{ padding: '12px', borderBottom: idx < successResults.fallidos.length - 1 ? '1px solid #fecaca' : 'none', borderLeft: '4px solid #ef4444', backgroundColor: '#fff7f7', marginBottom: '0' }}>
                          <div style={{ color: '#991b1b', fontWeight: 'bold', marginBottom: '4px' }}>
                            ✗ {item.nombre}
                          </div>
                          <div style={{ color: '#7f1d1d', fontSize: '0.9rem' }}>
                            {item.error}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
          {errors.general && (
            <div className={errors.modalError ? styles.errorModal : styles.errorBanner}>
              {errors.modalError && <div className={styles.errorIcon}>⚠️</div>}
              <div className={styles.errorText}>{errors.general}</div>
              {(errors.modalError || errors.hasSuccess) && (
                <button 
                  type="button"
                  onClick={handleAcknowledgeError}
                  className={styles.errorModalClose}
                >
                  Entendido
                </button>
              )}
            </div>
          )}

          {/* Barra de Búsqueda */}
          <div className={styles.searchSection}>
            <div className={styles.searchHeader}>
              <label htmlFor="search" className={styles.searchLabel}>
                {invitationTexts.searchLabel}
              </label>
              <span className={styles.memberCounter}>
                {invitationTexts.counterDisplay(currentMembersCount + selectedUsers.length, invitationConfig.maxSelectableUsers)}
              </span>
            </div>
            <input
              type="text"
              id="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setErrors({});
              }}
                className={styles.searchInput}
                placeholder={invitationTexts.searchPlaceholder}
                autoComplete="off"
                disabled={isLoading}
              />

              {/* Contenedor de Resultados */}
              {searchQuery && (
                <div className={styles.resultsContainer}>
                  {isSearching ? (
                    <div className={styles.searchingState}>
                      <span className={styles.spinner}>⏳</span>
                      {invitationTexts.searchingState}
                    </div>
                  ) : filteredUsers.length > 0 ? (
                    <div className={styles.resultsList}>
                      {filteredUsers.map((user) => {
                        const isAlreadySelected = selectedUsers.find(u => u.id === user.id);
                        const wasRejected = user.wasRejected;
                        
                        return (
                          <div
                            key={user.id}
                            className={`${styles.userItem} ${isAlreadySelected ? styles.userItemDisabled : ''} ${wasRejected ? styles.userItemRejected : ''}`}
                            onClick={() => !isAlreadySelected && handleSelectUser(user)}
                            style={{ cursor: isAlreadySelected ? 'not-allowed' : 'pointer' }}
                          >
                            <div className={styles.userAvatar}>
                              {user.nombre_completo.charAt(0).toUpperCase()}
                            </div>
                            <div className={styles.userInfo}>
                              <div className={styles.userName}>
                                {user.nombre_completo}
                                {wasRejected && (
                                  <span className={styles.rejectedLabel}> (Rechazó invitación)</span>
                                )}
                              </div>
                              <div className={styles.userEmail}>{user.email}</div>
                            </div>
                            {isAlreadySelected ? (
                              <span className={styles.selectedBadge}>{invitationTexts.selectedBadge}</span>
                            ) : (
                              <button
                                type="button"
                                className={wasRejected ? styles.resendUserBtn : styles.addUserBtn}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleSelectUser(user);
                                }}
                                title={wasRejected ? "Reenviar invitación" : "Añadir usuario"}
                              >
                                {wasRejected ? '📧 Reenviar' : invitationTexts.addUserButton}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className={styles.noResultsState}>
                      <span className={styles.noResultsIcon}>🔍</span>
                      <p>{invitationTexts.noResultsMessage(searchQuery)}</p>
                      <small>{invitationTexts.noResultsHint}</small>
                    </div>
                  )}
                </div>
              )}
            </div>

          <div className={styles.modalFooter}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelButton}
              disabled={isLoading}
            >
              {invitationTexts.cancelButton}
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={isLoading || selectedUsers.length === 0 || currentMembersCount >= invitationConfig.maxSelectableUsers}
            >
              {isLoading 
                ? invitationTexts.loadingState
                : invitationTexts.submitButton(selectedUsers.length)}
            </button>
          </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
};

export default InviteMemberModal;
