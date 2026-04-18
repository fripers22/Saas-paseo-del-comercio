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
    // Si hay resultados exitosos pendientes, mostrarlos ahora
    if (successResults) {
      onSuccess(successResults);
      setSuccessResults(null);
    }
    onClose();
  };

  // Función para limpiar errores y continuar (mantener modal abierto)
  const handleAcknowledgeError = () => {
    setErrors({});
    // Si había éxitos, notificarlos ahora
    if (successResults) {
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
        rol_id: 2, // Emprendedor por defecto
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
          fallidos: fallidos.map(inv => ({
            nombre: inv.nombre || inv.email,
            error: inv.error || 'Error desconocido'
          }))
        });

        // Si hay al menos un exitoso, notificar éxito
        if (exitosos.length > 0 && onSuccess) {
          await onSuccess();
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
            resultados.exitosos.push({
              email: user.email,
              nombre: user.nombre_completo,
              miembro_id: result.data?.id
            });
          } else {
            // Identificar el tipo de error
            const esErrorTienda = result.errorType === 'NO_STORE';
            const esErrorRol = result.error === 'Usuario no es emprendedor';
            
            resultados.fallidos.push({
              email: user.email,
              nombre: user.nombre_completo,
              razon: result.message || result.error || 'Error desconocido',
              sinTienda: esErrorTienda,
              sinRolEmprendedor: esErrorRol
            });
          }
        } catch (error) {
          resultados.fallidos.push({
            email: user.email,
            nombre: user.nombre_completo,
            razon: 'Error de conexión',
            sinTienda: false
          });
        }
      }

      // Procesar resultados
      if (resultados.exitosos.length > 0) {
        // Si todos fueron exitosos, mostrar éxito y cerrar modal
        if (resultados.fallidos.length === 0) {
          
          // Notificar éxito
          onSuccess({ 
            exitosos: resultados.exitosos,
            fallidos: resultados.fallidos,
            total: resultados.exitosos.length
          });
          
          handleClose();
        } else {
          // Hay errores, guardar resultados exitosos para mostrar después
          setSuccessResults({
            exitosos: resultados.exitosos,
            fallidos: resultados.fallidos,
            total: resultados.exitosos.length
          });
          
          // Separar usuarios por tipo de error
          const sinTienda = resultados.fallidos.filter(f => f.sinTienda);
          const sinRol = resultados.fallidos.filter(f => f.sinRolEmprendedor);
          const otrosErrores = resultados.fallidos.filter(f => !f.sinTienda && !f.sinRolEmprendedor);

          let mensajeError = '';
          
          if (resultados.exitosos.length > 0) {
            mensajeError += `${resultados.exitosos.length} invitación(es) enviada(s) exitosamente.\n\n`;
          }

          if (sinRol.length > 0 || sinTienda.length > 0) {
            const usuariosSinRequisitos = [...sinRol, ...sinTienda];
            mensajeError += `Los siguientes usuarios no cuentan con una tienda creada:\n`;
            usuariosSinRequisitos.forEach(f => {
              mensajeError += `• ${f.nombre} (${f.email})\n`;
            });
            mensajeError += '\n';
            
            // Deseleccionar usuarios sin requisitos automáticamente
            const emailsARemover = usuariosSinRequisitos.map(u => u.email);
            setSelectedUsers(prev => prev.filter(u => !emailsARemover.includes(u.email)));
          }

          if (otrosErrores.length > 0) {
            mensajeError += `❌ Otros errores:\n`;
            otrosErrores.forEach(f => {
              mensajeError += `• ${f.nombre}: ${f.razon}\n`;
            });
          }

          setErrors({ 
            general: mensajeError.trim(),
            hasSuccess: resultados.exitosos.length > 0, // Indicador de que hay éxitos
            modalError: true // Mostrar como modal grande
          });
          
          // Remover usuarios exitosos de la selección
          const exitososEmails = resultados.exitosos.map(e => e.email);
          setSelectedUsers(prev => prev.filter(u => !exitososEmails.includes(u.email)));
        }
      } else {
        // Ninguno fue exitoso - verificar tipo de error
        const todosSinTienda = resultados.fallidos.every(f => f.sinTienda);
        const todosSinRol = resultados.fallidos.every(f => f.sinRolEmprendedor);
        
        if ((todosSinTienda || todosSinRol) && resultados.fallidos.length === 1) {
          // Caso especial: invitación individual con error específico - mostrar modal
          const usuario = resultados.fallidos[0];
          
          setErrors({ 
            general: `${usuario.nombre} no puede ser invitado porque no cuenta con una tienda creada.`,
            modalError: true
          });
          
          // Deseleccionar el usuario automáticamente
          setSelectedUsers(prev => prev.filter(u => u.id !== usuario.id));
        } else {
          // Múltiples usuarios o errores mixtos
          const sinTienda = resultados.fallidos.filter(f => f.sinTienda);
          const sinRol = resultados.fallidos.filter(f => f.sinRolEmprendedor);
          const otrosErrores = resultados.fallidos.filter(f => !f.sinTienda && !f.sinRolEmprendedor);

          let mensajeError = '';

          if (sinRol.length > 0 || sinTienda.length > 0) {
            const usuariosSinRequisitos = [...sinRol, ...sinTienda];
            mensajeError += `Los siguientes usuarios no cuentan con una tienda creada:\n`;
            usuariosSinRequisitos.forEach(f => {
              mensajeError += `• ${f.nombre} (${f.email})\n`;
            });
            mensajeError += '\n';
            
            // Deseleccionar usuarios sin requisitos automáticamente
            const emailsARemover = usuariosSinRequisitos.map(u => u.email);
            setSelectedUsers(prev => prev.filter(u => !emailsARemover.includes(u.email)));
          }

          if (otrosErrores.length > 0) {
            mensajeError += `❌ Otros errores:\n`;
            otrosErrores.forEach(f => {
              mensajeError += `• ${f.nombre}: ${f.razon}\n`;
            });
          }

          setErrors({ 
            general: mensajeError.trim(),
            modalError: true // Mostrar como modal grande
          });
        }
      }
    } catch (error) {
      setErrors({ general: error.message || invitationTexts.result.unexpectedError });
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
        </form>
      </div>
    </div>
  );
};

export default InviteMemberModal;
