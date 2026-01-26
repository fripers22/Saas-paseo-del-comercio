/**
 * NotificationBell - Componente de campana de notificaciones
 * Muestra badge con cantidad de notificaciones sin leer
 * y dropdown con lista de notificaciones al hacer clic
 * 
 * Usa Server-Sent Events (SSE) para notificaciones en tiempo real
 */
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useAuthUser } from '@/shared/data/Login/useAuthUser';
import { Modal, ConfirmModal } from '@/shared/components/Modal/Modal';
import styles from './NotificationBell.module.css';

const NotificationBell = ({ inSidebar = false }) => {
  const { dbUser } = useAuthUser();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef(null);
  const buttonRef = useRef(null);
  const eventSourceRef = useRef(null);
  const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
  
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
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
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

  // Cargar notificaciones cuando se abre el dropdown
  useEffect(() => {
    if (isOpen && dbUser) {
      fetchNotifications();
    }
  }, [isOpen, dbUser]);

  // Conexión SSE para notificaciones en tiempo real
  useEffect(() => {
    if (!dbUser) return;

    console.log('📡 [SSE] Conectando al stream de notificaciones...');

    // Crear conexión EventSource
    const eventSource = new EventSource('/api/notificaciones/stream');
    eventSourceRef.current = eventSource;

    // Evento: Conexión establecida
    eventSource.addEventListener('open', () => {
      console.log('✅ [SSE] Conectado exitosamente');
    });

    // Evento: Mensaje recibido
    eventSource.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        
        switch (data.type) {
          case 'connected':
            console.log('🔌 [SSE] Stream activo:', data.timestamp);
            break;
            
          case 'count':
            // Actualizar conteo inicial
            setUnreadCount(data.count);
            console.log('🔢 [SSE] Conteo inicial:', data.count);
            break;
            
          case 'new_notification':
            // Nueva notificación recibida
            console.log('🔔 [SSE] Nueva notificación!', data);
            setUnreadCount(data.count);
            
            // Si el dropdown está abierto, recargar notificaciones
            if (isOpen) {
              fetchNotifications();
            }
            break;
            
          default:
            console.log('📨 [SSE] Mensaje:', data);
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
        console.warn('🔌 [SSE] Conexión cerrada, reconectando...');
      }
    });

    // Cleanup: cerrar conexión al desmontar
    return () => {
      console.log('📴 [SSE] Cerrando conexión');
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
        eventSourceRef.current = null;
      }
    };
  }, [dbUser]);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/notificaciones?limit=10');
      
      // Verificar que la respuesta sea JSON válido
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.warn('API no devuelve JSON');
        setNotifications([]);
        setIsLoading(false);
        return;
      }
      
      if (response.ok) {
        const result = await response.json();
        setNotifications(result.notificaciones || []);
        setUnreadCount(result.no_leidas || 0);
      }
    } catch (error) {
      console.warn('Error al cargar notificaciones:', error.message);
      setNotifications([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleDropdown = () => {
    if (!isOpen && inSidebar && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPosition({
        top: rect.bottom + 8,
        left: rect.left + rect.width / 2 + 140
      });
    }
    setIsOpen(!isOpen);
  };

  const handleMarkAsRead = async (notificationId) => {
    try {
      const response = await fetch(`/api/notificaciones/${notificationId}`, {
        method: 'PUT'
      });

      if (response.ok) {
        // Actualizar localmente
        setNotifications(prev =>
          prev.map(n =>
            n.id === notificationId ? { ...n, leida: true } : n
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.error('Error al marcar notificación como leída:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch('/api/notificaciones', {
        method: 'PUT'
      });

      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => ({ ...n, leida: true }))
        );
        setUnreadCount(0);
      }
    } catch (error) {
      console.error('Error al marcar todas como leídas:', error);
    }
  };

  const handleNotificationClick = async (notification) => {
    // No hacer nada si es una invitación (tiene botones propios)
    if (notification.tipo === 'invitacion_organizacion') {
      return;
    }

    // Marcar como leída si no lo está
    if (!notification.leida) {
      await handleMarkAsRead(notification.id);
    }

    setIsOpen(false);
  };

  const handleAcceptInvitation = async (notification, event) => {
    event.stopPropagation();
    
    const metadata = typeof notification.metadata === 'string' 
      ? JSON.parse(notification.metadata) 
      : notification.metadata;

    // Mostrar modal de confirmación
    setConfirmModal({
      isOpen: true,
      type: 'question',
      title: '¿Aceptar Invitación?',
      message: `¿Estás seguro de que deseas unirte a ${metadata.organizacion_nombre || 'la organización'}?`,
      action: 'accept',
      notification,
      onConfirm: async () => {
        setConfirmModal({ ...confirmModal, isOpen: false });
        
        try {
          const response = await fetch(`/api/organizaciones/${metadata.organizacion_id}/miembros/${metadata.miembro_id}/aceptar`, {
            method: 'PUT'
          });

          if (response.ok) {
            // Recargar notificaciones (la notificación se eliminó en el backend)
            await fetchNotifications();
            
            // Mostrar modal estético de éxito
            setModalState({
              isOpen: true,
              type: 'success',
              title: '¡Invitación Aceptada!',
              message: `Ahora eres miembro de ${metadata.organizacion_nombre || 'la organización'}. Serás redirigido al dashboard de organizaciones.`,
              redirectUrl: '/dashboard?section=organizaciones'
            });
          } else {
            const error = await response.json();
            setModalState({
              isOpen: true,
              type: 'error',
              title: 'Error al Aceptar',
              message: error.message || 'No se pudo aceptar la invitación. Por favor, intenta nuevamente.',
              redirectUrl: null
            });
          }
        } catch (error) {
          console.error('Error al aceptar invitación:', error);
          setModalState({
            isOpen: true,
            type: 'error',
            title: 'Error de Conexión',
            message: 'Ocurrió un error al procesar la invitación. Verifica tu conexión e intenta nuevamente.',
            redirectUrl: null
          });
        }
      }
    });
  };

  // Eliminar notificación
  const handleDeleteNotification = async (notificationId, event) => {
    event.stopPropagation();
    
    try {
      const response = await fetch(`/api/notificaciones/${notificationId}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (result.success) {
        // Actualizar estado local eliminando la notificación
        setNotifications(prev => prev.filter(n => n.id !== notificationId));
        setUnreadCount(prev => Math.max(0, prev - 1));
      } else {
        console.error('Error al eliminar notificación:', result.error);
      }
    } catch (error) {
      console.error('Error al eliminar notificación:', error);
    }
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
        
        try {
          const response = await fetch(`/api/organizaciones/${metadata.organizacion_id}/miembros/${metadata.miembro_id}/rechazar`, {
            method: 'PUT'
          });

          if (response.ok) {
            // Recargar notificaciones (la notificación se eliminó en el backend)
            await fetchNotifications();
            
            // Mostrar modal estético de información
            setModalState({
              isOpen: true,
              type: 'info',
              title: 'Invitación Rechazada',
              message: `Has rechazado la invitación a ${metadata.organizacion_nombre || 'la organización'}.`,
              redirectUrl: null
            });
          } else {
            const error = await response.json();
            setModalState({
              isOpen: true,
              type: 'error',
              title: 'Error al Rechazar',
              message: error.message || 'No se pudo rechazar la invitación. Por favor, intenta nuevamente.',
              redirectUrl: null
            });
          }
        } catch (error) {
          console.error('Error al rechazar invitación:', error);
          setModalState({
            isOpen: true,
            type: 'error',
            title: 'Error de Conexión',
            message: 'Ocurrió un error al procesar la invitación. Verifica tu conexión e intenta nuevamente.',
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

  // Siempre renderizar el icono, pero deshabilitar funcionalidad sin dbUser
  const isReady = !!dbUser;

  return (
    <div className={styles.notificationBell} ref={dropdownRef}>
      <button
        ref={buttonRef}
        className={styles.bellButton}
        onClick={isReady ? handleToggleDropdown : undefined}
        aria-label="Notificaciones"
        title={isReady ? "Notificaciones" : "Cargando..."}
        disabled={!isReady}
        style={{ opacity: isReady ? 1 : 0.6, cursor: isReady ? 'pointer' : 'default' }}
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

      {isOpen && isReady && (
        <div 
          className={`${styles.dropdown} ${inSidebar ? styles.dropdownSidebar : ''}`}
          style={inSidebar ? {
            top: `${dropdownPosition.top}px`,
            left: `${dropdownPosition.left}px`
          } : {}}
        >
          <div className={styles.dropdownHeader}>
            <h3 className={styles.dropdownTitle}>Notificaciones</h3>
            {unreadCount > 0 && (
              <button
                className={styles.markAllButton}
                onClick={handleMarkAllAsRead}
                title="Marcar todas como leídas"
              >
                Marcar todas
              </button>
            )}
          </div>

          <div className={styles.notificationList}>
            {isLoading ? (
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
                  onClick={() => handleNotificationClick(notification)}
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
      )}
      
      {/* Modales renderizados con Portal para que aparezcan sobre toda la página */}
      {typeof document !== 'undefined' && createPortal(
        <>
          {/* Modal de confirmación para aceptar/rechazar */}
          <ConfirmModal
            isOpen={confirmModal.isOpen}
            onClose={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            onConfirm={confirmModal.onConfirm}
            onCancel={() => setConfirmModal({ ...confirmModal, isOpen: false })}
            title={confirmModal.title}
            message={confirmModal.message}
            confirmText={confirmModal.action === 'accept' ? 'Sí, Aceptar' : 'Sí, Rechazar'}
            cancelText="Cancelar"
            type={confirmModal.type}
            closableOnOverlay={true}
          />
          
          {/* Modal estético para resultado de invitaciones */}
          <Modal
            isOpen={modalState.isOpen}
            onClose={() => {
              // Solo cerrar el modal, NO redirigir automáticamente
              setModalState({ ...modalState, isOpen: false });
            }}
            title={modalState.title}
            type={modalState.type}
            showCloseButton={true}
            closableOnOverlay={true}
          >
            <div style={{ 
              padding: '30px 20px',
              fontSize: '15px',
              lineHeight: '1.8',
              color: '#555',
              textAlign: 'center',
              minWidth: '300px'
            }}>
              <p style={{ 
                margin: '0 0 25px 0',
                fontSize: '16px'
              }}>
                {modalState.message}
              </p>
              {modalState.redirectUrl && (
                <div style={{
                  display: 'flex',
                  gap: '15px',
                  justifyContent: 'center',
                  flexWrap: 'wrap'
                }}>
                  <button
                    style={{
                      padding: '14px 35px',
                      backgroundColor: '#4CAF50',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(76, 175, 80, 0.3)',
                      flex: '1',
                      minWidth: '150px',
                      maxWidth: '200px'
                    }}
                    onClick={() => {
                      window.location.href = modalState.redirectUrl;
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(76, 175, 80, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(76, 175, 80, 0.3)';
                    }}
                  >
                    Ver Organización
                  </button>
                  
                  <button
                    style={{
                      padding: '14px 35px',
                      backgroundColor: '#f44336',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      boxShadow: '0 4px 12px rgba(244, 67, 54, 0.3)',
                      flex: '1',
                      minWidth: '150px',
                      maxWidth: '200px'
                    }}
                    onClick={() => {
                      setModalState({ ...modalState, isOpen: false });
                    }}
                    onMouseEnter={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 16px rgba(244, 67, 54, 0.4)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 12px rgba(244, 67, 54, 0.3)';
                    }}
                  >
                    Salir
                  </button>
                </div>
              )}
              {!modalState.redirectUrl && (
                <button
                  style={{
                    padding: '14px 35px',
                    backgroundColor: '#2196F3',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '15px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    boxShadow: '0 4px 12px rgba(33, 150, 243, 0.3)',
                    width: '100%',
                    maxWidth: '250px'
                  }}
                  onClick={() => setModalState({ ...modalState, isOpen: false })}
                  onMouseEnter={(e) => {
                    e.target.style.transform = 'translateY(-2px)';
                    e.target.style.boxShadow = '0 6px 16px rgba(33, 150, 243, 0.4)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.boxShadow = '0 4px 12px rgba(33, 150, 243, 0.3)';
                  }}
                >
                  Entendido
                </button>
              )}
            </div>
          </Modal>
        </>,
        document.body
      )}
    </div>
  );
};

export default NotificationBell;

