/**
 * NotificationBell - Componente de campana de notificaciones
 * Muestra badge con cantidad de notificaciones sin leer
 * y dropdown con lista de notificaciones al hacer clic
 * 
 * Usa Server-Sent Events (SSE) para notificaciones en tiempo real
 * 
 * @refactored Activity #11 - TAREA-02 Sprint 2
 * Lógica de fetch movida a viewmodel (useNotifications)
 */
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuthUser } from '@/shared/hooks/auth/useAuthUser.contract';
import { useNotifications } from '@/shared/viewmodel/useNotifications';
import ProfessionalModal from '@/shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';
import styles from './NotificationBell.module.css';

const NotificationBell = ({ inSidebar = false, inMobileMenu = false, useFullscreenModal = false }) => {
  const { dbUser, clerkUser } = useAuthUser();
  
  // Hook de viewmodel: toda la lógica de notificaciones
  const {
    notifications,
    unreadCount,
    isLoading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    checkExistingMembership,
    acceptInvitation,
    rejectInvitation
  } = useNotifications(dbUser, clerkUser);
  
  // Estados locales de UI (no de datos)
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  const [portalTarget, setPortalTarget] = useState(null);
  
  // Estados para el modal estético de invitaciones
  const [modalState, setModalState] = useState({
    isOpen: false,
    type: 'success', // 'success' | 'error' | 'info'
    title: '',
    message: '',
    redirectUrl: null
  });

  // Estado para modal de confirmación
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    type: 'question',
    title: '',
    message: '',
    onConfirm: null,
    notification: null,
    action: null // 'accept' | 'reject'
  });

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      // NO cerrar si el click es en un botón (cualquier botón)
      if (event.target.tagName === 'BUTTON' || event.target.closest('button')) {
        return;
      }
      
      // Verificar si el click fue fuera del dropdown Y del botón
      const clickedOutsideDropdown = dropdownRef.current && !dropdownRef.current.contains(event.target);
      const clickedOutsideButton = buttonRef.current && !buttonRef.current.contains(event.target);
      
      if (clickedOutsideDropdown && clickedOutsideButton) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Crear target seguro para portales solo en cliente
  useEffect(() => {
    if (typeof document !== 'undefined') {
      setPortalTarget(document.body);
    }
  }, []);

  // Cargar notificaciones cuando se abre el dropdown
  useEffect(() => {
    if (isOpen) {
      if (clerkUser) {
        fetchNotifications();
      } else {
        // Si no hay usuario autenticado, detener carga
        setIsLoading(false);
      }
    }
    
    // Timeout de seguridad: si después de 10 segundos sigue cargando, detener
    const timeout = setTimeout(() => {
      if (isLoading) {
        console.warn('⚠️ Timeout de carga de notificaciones');
        setIsLoading(false);
      }
    }, 10000);
    
    return () => clearTimeout(timeout);
  }, [isOpen, clerkUser]);

  // Conexión SSE para notificaciones en tiempo real
  useEffect(() => {
    if (!dbUser) return;

    // Crear conexión EventSource
    const eventSource = new EventSource('/api/notificaciones/stream');
    eventSourceRef.current = eventSource;

    // Evento: Conexión establecida
    eventSource.addEventListener('open', () => {
      // Conexión SSE establecida
    });

    // Evento: Mensaje recibido
    eventSource.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'connected':
            // Stream activo
            break;
            
          case 'count':
            // Actualizar conteo inicial
            setUnreadCount(data.count);
            break;
            
          case 'new_notification':
            // Nueva notificación recibida
            setUnreadCount(data.count);
            
            // Si el dropdown está abierto, recargar notificaciones
            if (isOpen) {
              fetchNotifications();
            }
            break;
            
          default:
            // Mensaje recibido
            break;
        }
      } catch (error) {
        console.error('❌ [SSE] Error parsing mensaje:', error);
      }
    });

    // Evento: Error de conexión
    eventSource.addEventListener('error', (error) => {
      console.error('❌ [SSE] Error de conexión:', error);
      
      // EventSource reconecta automáticamente, pero podemos agregar lógica adicional
      if (eventSource.readyState === EventSource.CLOSED) {
        // Conexión cerrada, reconectando...
      }
    });

    // Cleanup: cerrar conexión al desmontar
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [dbUser]);

  // Cargar notificaciones cuando se abre el dropdown
  useEffect(() => {
    if (isOpen && clerkUser) {
      fetchNotifications();
    }
  }, [isOpen, clerkUser, fetchNotifications]);

  const handleToggleDropdown = () => {
    if (!isOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();

      if (inSidebar) {
        setDropdownPosition({
          top: rect.bottom + 8,
          left: rect.left + rect.width / 2 + 140
        });
      } else {
        // Posicionamiento para desktop normal (header): evitar clipping por overflow/z-index del header
        const dropdownWidth = Math.min(380, window.innerWidth - 32);
        const desiredLeft = rect.right - dropdownWidth;
        const clampedLeft = Math.max(16, Math.min(desiredLeft, window.innerWidth - dropdownWidth - 16));

        setDropdownPosition({
          top: rect.bottom + 8,
          left: clampedLeft
        });
      }
    }
    setIsOpen(!isOpen);
  };

  const handleNotificationClick = async (notification, event) => {
    // Evitar que el click se propague si viene de un botón interactivo
    if (event && (event.target.tagName === 'BUTTON' || event.target.closest('button'))) {
      event.stopPropagation();
      return;
    }

    // No hacer nada si es una invitación (tiene botones propios)
    if (notification.tipo === 'invitacion_organizacion') {
      return;
    }

    // Marcar como leída si no lo está
    if (!notification.leida) {
      await markAsRead(notification.id);
    }

    setIsOpen(false);
  };

  const handleAcceptInvitation = async (notification, event) => {
    event.stopPropagation();
    const metadata = typeof notification.metadata === 'string' 
      ? JSON.parse(notification.metadata) 
      : notification.metadata;

    // PASO 1: Verificar si el usuario ya pertenece a alguna organización
    const membershipCheck = await checkExistingMembership();
    
    if (membershipCheck.hasOrganization) {
      const organizacionActual = membershipCheck.type === 'member'
        ? `la organización a la que perteneces como miembro`
        : `tu organización propia`;

      setModalState({
        isOpen: true,
        type: 'info',
        title: 'Ya Perteneces a una Organización',
        message: `Ya perteneces a una organización. Solo puedes pertenecer a una organización a la vez, ya sea como propietario o como invitado.\n\nPara aceptar esta invitación, primero debes abandonar o eliminar ${organizacionActual}.`,
        redirectUrl: null
      });
      return;
    }

    // PASO 2: Si no tiene organización, mostrar modal de confirmación
    setConfirmModal({
      isOpen: true,
      type: 'question',
      title: '¿Aceptar Invitación?',
      message: `¿Estás seguro de que deseas unirte a ${metadata.organizacion_nombre || 'la organización'}?`,
      action: 'accept',
      notification,
      onConfirm: async () => {
        setConfirmModal({ ...confirmModal, isOpen: false });
        
        const result = await acceptInvitation(metadata.organizacion_id, metadata.miembro_id);
        
        if (result.success) {
          setModalState({
            isOpen: true,
            type: 'success',
            title: '¡Invitación Aceptada!',
            message: `Ahora eres miembro de ${metadata.organizacion_nombre || 'la organización'}. Serás redirigido al dashboard de organizaciones.`,
            redirectUrl: '/dashboard?section=organizaciones'
          });
        } else {
          setModalState({
            isOpen: true,
            type: 'error',
            title: 'Error al Aceptar',
            message: result.message || 'No se pudo aceptar la invitación. Por favor, intenta nuevamente.',
            redirectUrl: null
          });
        }
      }
    });
  };

  // Eliminar notificación
  const handleDeleteNotification = async (notificationId, event) => {
    event.stopPropagation();
    await deleteNotification(notificationId);
  };

  const handleRejectInvitation = async (notification, event) => {
    event.stopPropagation();
    const metadata = typeof notification.metadata === 'string' 
      ? JSON.parse(notification.metadata) 
      : notification.metadata;

    // Mostrar modal de confirmación de rechazo
    setConfirmModal({
      isOpen: true,
      type: 'warning',
      title: '¿Rechazar Invitación?',
      message: `¿Estás seguro de que deseas rechazar la invitación a ${metadata.organizacion_nombre || 'la organización'}?`,
      action: 'reject',
      notification,
      onConfirm: async () => {
        setConfirmModal({ ...confirmModal, isOpen: false });
        
        const result = await rejectInvitation(metadata.organizacion_id, metadata.miembro_id);
        
        if (result.success) {
          setModalState({
            isOpen: true,
            type: 'info',
            title: 'Invitación Rechazada',
            message: `Has rechazado la invitación a ${metadata.organizacion_nombre || 'la organización'}.`,
            redirectUrl: null
          });
        } else {
          setModalState({
            isOpen: true,
            type: 'error',
            title: 'Error al Rechazar',
            message: result.message || 'No se pudo rechazar la invitación. Por favor, intenta nuevamente.',
            redirectUrl: null
          });
        }
      }
    });
  };

  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `Hace ${diffMins}m`;
    if (diffHours < 24) return `Hace ${diffHours}h`;
    if (diffDays < 7) return `Hace ${diffDays}d`;
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  };

  const getNotificationIcon = (tipo) => {
    switch (tipo) {
      case 'invitacion_organizacion':
        return '📨';
      case 'aceptacion_invitacion':
        return '✅';
      case 'rechazo_invitacion':
        return '❌';
      case 'organizacion_eliminada':
        return '🗑️';
      case 'miembro_expulsado':
        return '🚪';
      case 'miembro_abandono':
        return '👋';
      case 'alerta':
        return '⚠️';
      default:
        return '🔔';
    }
  };

  // Siempre renderizar el icono; el modal puede abrir aunque Clerk aún no esté listo
  const isReady = !!clerkUser;

  const handleButtonPress = () => {
    handleToggleDropdown();
  };

  return (
    <div className={`${styles.notificationBell} ${inMobileMenu ? styles.mobileMenu : ''}`} ref={dropdownRef}>
      <button
        ref={buttonRef}
        className={styles.bellButton}
        onClick={handleButtonPress}
        aria-label="Notificaciones"
        title={isReady ? "Notificaciones" : "Cargando..."}
      >
        <svg
          className={styles.bellIcon}
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {isReady && unreadCount > 0 && (
          <span className={styles.badge}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          {(inMobileMenu || useFullscreenModal) && portalTarget && createPortal(
            <>
              {/* Backdrop para modal fullscreen en móvil */}
              <div 
                className={styles.notificationBackdrop} 
                onClick={(e) => {
                  // Solo cerrar si el click es directamente en el backdrop
                  if (e.target === e.currentTarget) {
                    console.log('🔔 [BACKDROP] Click en backdrop - cerrando modal');
                    setIsOpen(false);
                  }
                }} 
              />
              
              {/* Modal fullscreen para notificaciones en móvil */}
              <div 
                className={styles.notificationFullscreenModal}
                onClick={(e) => {
                  // Prevenir que clicks en el modal cierren el modal
                  e.stopPropagation();
                }}
              >
                <div className={styles.notificationModalHeader}>
                  <h3 className={styles.notificationModalTitle}>Notificaciones</h3>
                  <button 
                    className={styles.notificationCloseBtn}
                    onClick={() => setIsOpen(false)}
                    aria-label="Cerrar notificaciones"
                  >
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"/>
                      <line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>

                <div className={styles.notificationList}>
                  {!clerkUser ? (
                    <div className={styles.empty}>
                      <span className={styles.emptyIcon}>🔒</span>
                      <p>Inicia sesión para ver notificaciones</p>
                    </div>
                  ) : isLoading ? (
                    <div className={styles.loading}>
                      <span className={styles.spinner}>⏳</span>
                      Cargando...
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className={styles.empty}>
                      <span className={styles.emptyIcon}>🔕</span>
                      <p>No tienes notificaciones</p>
                    </div>
                  ) : (
                    notifications.map((notification) => (
                      <div
                        key={notification.id}
                        className={`${styles.notificationItem} ${
                          !notification.leida ? styles.unread : ''
                        } ${notification.tipo === 'invitacion_organizacion' ? styles.invitationItem : ''} ${
                          notification.tipo === 'organizacion_eliminada' ? styles.deletedOrgItem : ''
                        } ${notification.tipo === 'miembro_expulsado' ? styles.expelledMemberItem : ''
                        } ${notification.tipo === 'miembro_abandono' ? styles.memberLeftItem : ''}`}
                        onClick={(e) => {
                          // Solo manejar click si NO tiene botones interactivos
                          const hasInteractiveButtons = notification.tipo === 'invitacion_organizacion' || 
                                                       notification.tipo === 'organizacion_eliminada' ||
                                                       notification.tipo === 'miembro_expulsado' ||
                                                       notification.tipo === 'miembro_abandono';
                          
                          if (!hasInteractiveButtons) {
                            handleNotificationClick(notification, e);
                          }
                        }}
                        style={{
                          pointerEvents: 'auto',
                          cursor: (notification.tipo === 'invitacion_organizacion' || 
                                  notification.tipo === 'organizacion_eliminada' ||
                                  notification.tipo === 'miembro_expulsado' ||
                                  notification.tipo === 'miembro_abandono') ? 'default' : 'pointer'
                        }}
                      >
                        <div className={styles.notificationIcon}>
                          {getNotificationIcon(notification.tipo)}
                        </div>
                        <div className={styles.notificationContent}>
                          <h4 className={styles.notificationTitle}>
                            {notification.asunto}
                          </h4>
                          <p className={styles.notificationMessage}>
                            {notification.mensaje}
                          </p>
                          <span className={styles.notificationTime}>
                            {formatTimeAgo(notification.created_at)}
                          </span>
                          
                          {notification.tipo === 'invitacion_organizacion' && (
                            <div className={styles.invitationActions}>
                              <button
                                className={styles.acceptButton}
                                onClick={(e) => handleAcceptInvitation(notification, e)}
                                title="Aceptar invitación"
                              >
                                ✓ Aceptar
                              </button>
                              <button
                                className={styles.rejectButton}
                                onClick={(e) => handleRejectInvitation(notification, e)}
                                title="Rechazar invitación"
                              >
                                ✕ Rechazar
                              </button>
                            </div>
                          )}

                          {(notification.tipo === 'organizacion_eliminada' || 
                            notification.tipo === 'miembro_expulsado' || 
                            notification.tipo === 'miembro_abandono') && (
                            <div className={styles.deleteNotificationAction}>
                              <button
                                className={styles.deleteNotificationButton}
                                onClick={(e) => handleDeleteNotification(notification.id, e)}
                                title="Eliminar notificación"
                              >
                                🗑️ Eliminar notificación
                              </button>
                            </div>
                          )}
                        </div>
                        {!notification.leida && (
                          <div className={styles.unreadDot}></div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>,
            portalTarget
          )}

          {!(inMobileMenu || useFullscreenModal) && portalTarget && createPortal(
            <div 
              className={`${styles.dropdown} ${inSidebar ? styles.dropdownSidebar : ''}`}
              style={{
                position: 'fixed',
                top: `${dropdownPosition.top}px`,
                left: `${dropdownPosition.left}px`,
                right: 'auto',
                zIndex: 30010
              }}
            >
          <div className={styles.dropdownHeader}>
            <h3 className={styles.dropdownTitle}>Notificaciones</h3>
            {unreadCount > 0 && (
              <button
                className={styles.markAllButton}
                onClick={markAllAsRead}
                title="Marcar todas como leídas"
              >
                Marcar todas
              </button>
            )}
          </div>

          <div className={styles.notificationList}>
            {!clerkUser ? (
              <div className={styles.empty}>
                <span className={styles.emptyIcon}>🔒</span>
                <p>Inicia sesión para ver notificaciones</p>
              </div>
            ) : isLoading ? (
              <div className={styles.loading}>
                <span className={styles.spinner}>⏳</span>
                Cargando...
              </div>
            ) : notifications.length === 0 ? (
              <div className={styles.empty}>
                <span className={styles.emptyIcon}>🔕</span>
                <p>No tienes notificaciones</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`${styles.notificationItem} ${
                    !notification.leida ? styles.unread : ''
                  } ${notification.tipo === 'invitacion_organizacion' ? styles.invitationItem : ''} ${
                    notification.tipo === 'organizacion_eliminada' ? styles.deletedOrgItem : ''
                  } ${notification.tipo === 'miembro_expulsado' ? styles.expelledMemberItem : ''
                  } ${notification.tipo === 'miembro_abandono' ? styles.memberLeftItem : ''}`}
                  onClick={(e) => handleNotificationClick(notification, e)}
                >
                  <div className={styles.notificationIcon}>
                    {getNotificationIcon(notification.tipo)}
                  </div>
                  <div className={styles.notificationContent}>
                    <h4 className={styles.notificationTitle}>
                      {notification.asunto}
                    </h4>
                    <p className={styles.notificationMessage}>
                      {notification.mensaje}
                    </p>
                    <span className={styles.notificationTime}>
                      {formatTimeAgo(notification.created_at)}
                    </span>
                    
                    {/* Botones de aceptar/rechazar para invitaciones */}
                    {notification.tipo === 'invitacion_organizacion' && (
                      <div className={styles.invitationActions}>
                        <button
                          className={styles.acceptButton}
                          onClick={(e) => handleAcceptInvitation(notification, e)}
                          title="Aceptar invitación"
                        >
                          ✓ Aceptar
                        </button>
                        <button
                          className={styles.rejectButton}
                          onClick={(e) => handleRejectInvitation(notification, e)}
                          title="Rechazar invitación"
                        >
                          ✕ Rechazar
                        </button>
                      </div>
                    )}

                    {/* Botón de eliminar para notificaciones de organización eliminada, miembro expulsado o abandono */}
                    {(notification.tipo === 'organizacion_eliminada' || 
                      notification.tipo === 'miembro_expulsado' || 
                      notification.tipo === 'miembro_abandono') && (
                      <div className={styles.deleteNotificationAction}>
                        <button
                          className={styles.deleteNotificationButton}
                          onClick={(e) => handleDeleteNotification(notification.id, e)}
                          title="Eliminar notificación"
                        >
                          🗑️ Eliminar notificación
                        </button>
                      </div>
                    )}
                  </div>
                  {!notification.leida && (
                    <div className={styles.unreadDot}></div>
                  )}
                </div>
              ))
            )}
          </div>

          {notifications.length > 0 && (
            <div className={styles.dropdownFooter}>
              <button
                className={styles.viewAllButton}
                onClick={() => {
                  window.location.href = '/dashboard?section=notificaciones';
                  setIsOpen(false);
                }}
              >
                Ver todas las notificaciones
              </button>
            </div>
          )}
            </div>
            ,
            portalTarget
          )}
        </>
      )}
      
      {/* Modales renderizados con Portal para que aparezcan sobre toda la página */}
      {portalTarget && createPortal(
        <>
          {/* Modal de confirmación para aceptar/rechazar */}
          <ProfessionalModal
            isOpen={confirmModal.isOpen}
            onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            title={confirmModal.title}
            description={confirmModal.message}
            type={confirmModal.action === 'accept' ? 'info' : 'warning'}
            primaryButton={{
              label: confirmModal.action === 'accept' ? 'Sí, Aceptar' : 'Sí, Rechazar',
              onClick: confirmModal.onConfirm,
              icon: confirmModal.action === 'accept' ? TablerIcons.IconCheck : TablerIcons.IconX
            }}
            secondaryButton={{
              label: 'Cancelar',
              onClick: () => setConfirmModal({ ...confirmModal, isOpen: false })
            }}
          />
          
          {/* Modal estético para resultado de invitaciones */}
          <ProfessionalModal
            isOpen={modalState.isOpen}
            onClose={() => setModalState({ ...modalState, isOpen: false })}
            title={modalState.title}
            description={modalState.message}
            type={modalState.type}
            primaryButton={modalState.redirectUrl ? {
              label: 'Ver Organización',
              onClick: () => { window.location.href = modalState.redirectUrl; },
              icon: TablerIcons.IconBuilding
            } : null}
            secondaryButton={modalState.redirectUrl ? {
              label: 'Cerrar',
              onClick: () => setModalState({ ...modalState, isOpen: false })
            } : null}
          />
        </>,
        portalTarget
      )}
    </div>
  );
};

export default NotificationBell;

