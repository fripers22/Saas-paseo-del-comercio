/**
 * Modal profesional reutilizable
 * Diseño consistente y profesional para todos los modales de la aplicación
 */

import React from 'react';
import * as TablerIcons from '@tabler/icons-react';
import { useTheme } from '../../context/ThemeContext';

/**
 * @param {Object} props
 * @param {boolean} props.isOpen - Si el modal está visible
 * @param {Function} props.onClose - Función para cerrar el modal
 * @param {string} props.title - Título del modal
 * @param {string} props.description - Descripción o mensaje principal
 * @param {string} props.type - Tipo de modal: 'error', 'warning', 'success', 'info', 'confirm'
 * @param {Array<string>} props.items - Lista de items para mostrar (opcional)
 * @param {Object} props.primaryButton - { label, onClick, loading, icon }
 * @param {Object} props.secondaryButton - { label, onClick }
 * @param {React.ReactNode} props.children - Contenido personalizado adicional
 */
export default function ProfessionalModal({
  isOpen,
  onClose,
  title = 'Notificación',
  description = '',
  type = 'info',
  items = [],
  primaryButton = null,
  secondaryButton = null,
  children = null
}) {
  const { isDark } = useTheme();

  if (!isOpen) return null;

  // Configuración de iconos y colores por tipo
  const typeConfig = {
    error: {
      icon: TablerIcons.IconAlertTriangle,
      color: '#ef4444',
      bgColor: 'rgba(239, 68, 68, 0.1)',
    },
    warning: {
      icon: TablerIcons.IconAlertTriangle,
      color: '#f59e0b',
      bgColor: 'rgba(245, 158, 11, 0.1)',
    },
    success: {
      icon: TablerIcons.IconCircleCheck,
      color: '#10b981',
      bgColor: 'rgba(16, 185, 129, 0.1)',
    },
    info: {
      icon: TablerIcons.IconInfoCircle,
      color: '#3b82f6',
      bgColor: 'rgba(59, 130, 246, 0.1)',
    },
    confirm: {
      icon: TablerIcons.IconAlertTriangle,
      color: '#ef4444',
      bgColor: 'rgba(239, 68, 68, 0.1)',
    }
  };

  const config = typeConfig[type] || typeConfig.info;
  const IconComponent = config.icon;

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onClose}
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
          padding: '20px',
          backdropFilter: 'blur(4px)',
          animation: 'fadeIn 0.2s ease'
        }}
      >
        {/* Modal Container */}
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: isDark ? '#1f2937' : '#ffffff',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            maxHeight: '90vh',
            overflowY: 'auto',
            boxShadow: isDark
              ? '0 20px 25px -5px rgba(0, 0, 0, 0.5), 0 10px 10px -5px rgba(0, 0, 0, 0.3)'
              : '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
            animation: 'scaleIn 0.2s ease',
            border: isDark ? '1px solid #374151' : 'none'
          }}
        >
          {/* Icono */}
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            background: config.bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px'
          }}>
            <IconComponent 
              size={32} 
              style={{ color: config.color }}
            />
          </div>

          {/* Título */}
          <h3 style={{
            fontSize: '24px',
            fontWeight: '700',
            color: isDark ? '#f9fafb' : '#1f2937',
            textAlign: 'center',
            marginBottom: '16px',
            lineHeight: '1.3'
          }}>
            {title}
          </h3>

          {/* Descripción */}
          {description && (
            <p style={{
              fontSize: '16px',
              color: isDark ? '#d1d5db' : '#6b7280',
              textAlign: 'center',
              marginBottom: items.length > 0 || children ? '24px' : '32px',
              lineHeight: '1.6'
            }}>
              {description}
            </p>
          )}

          {/* Lista de items */}
          {items.length > 0 && (
            <div style={{
              background: isDark ? '#374151' : '#f9fafb',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '24px'
            }}>
              <ul style={{
                margin: 0,
                paddingLeft: '20px',
                fontSize: '14px',
                color: isDark ? '#d1d5db' : '#6b7280',
                lineHeight: '1.8'
              }}>
                {items.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Contenido personalizado */}
          {children && (
            <div style={{ marginBottom: '24px' }}>
              {children}
            </div>
          )}

          {/* Botones */}
          {(primaryButton || secondaryButton) && (
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              {secondaryButton && (
                <button
                  onClick={secondaryButton.onClick || onClose}
                  disabled={primaryButton?.loading}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    border: isDark ? '2px solid #374151' : '2px solid #e5e7eb',
                    borderRadius: '10px',
                    background: 'transparent',
                    color: isDark ? '#d1d5db' : '#6b7280',
                    fontWeight: '600',
                    fontSize: '15px',
                    cursor: primaryButton?.loading ? 'not-allowed' : 'pointer',
                    opacity: primaryButton?.loading ? 0.5 : 1,
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={e => {
                    if (!primaryButton?.loading) {
                      e.currentTarget.style.background = isDark ? '#374151' : '#f3f4f6';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!primaryButton?.loading) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  {secondaryButton.label || 'Cancelar'}
                </button>
              )}
              
              {primaryButton && (
                <button
                  onClick={primaryButton.onClick}
                  disabled={primaryButton.loading}
                  style={{
                    flex: 1,
                    padding: '12px 24px',
                    border: 'none',
                    borderRadius: '10px',
                    background: type === 'error' || type === 'confirm' ? '#ef4444' : config.color,
                    color: '#ffffff',
                    fontWeight: '600',
                    fontSize: '15px',
                    cursor: primaryButton.loading ? 'not-allowed' : 'pointer',
                    opacity: primaryButton.loading ? 0.7 : 1,
                    transition: 'all 0.2s ease',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px'
                  }}
                  onMouseEnter={e => {
                    if (!primaryButton.loading) {
                      const color = type === 'error' || type === 'confirm' ? '#dc2626' : config.color;
                      e.currentTarget.style.background = color;
                      e.currentTarget.style.transform = 'scale(1.02)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (!primaryButton.loading) {
                      const color = type === 'error' || type === 'confirm' ? '#ef4444' : config.color;
                      e.currentTarget.style.background = color;
                      e.currentTarget.style.transform = 'scale(1)';
                    }
                  }}
                >
                  {primaryButton.loading ? (
                    <>
                      <div style={{
                        width: '16px',
                        height: '16px',
                        border: '2px solid rgba(255, 255, 255, 0.3)',
                        borderTopColor: '#ffffff',
                        borderRadius: '50%',
                        animation: 'spin 0.6s linear infinite'
                      }} />
                      {primaryButton.loadingLabel || 'Procesando...'}
                    </>
                  ) : (
                    <>
                      {primaryButton.icon && <primaryButton.icon size={18} />}
                      {primaryButton.label || 'Aceptar'}
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Solo botón de cerrar si no hay botones definidos */}
          {!primaryButton && !secondaryButton && (
            <div style={{ textAlign: 'center' }}>
              <button
                onClick={onClose}
                style={{
                  padding: '12px 32px',
                  border: 'none',
                  borderRadius: '10px',
                  background: config.color,
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '15px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                Entendido
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Animaciones */}
      <style jsx>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes scaleIn {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </>
  );
}
