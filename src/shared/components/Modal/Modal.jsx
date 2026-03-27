import React, { useEffect } from 'react'; // <-- Añade React aquí
import { createPortal } from 'react-dom';
// CSS importado en _app.jsx

export function Modal({ isOpen, onClose, title, children, type = 'info', showCloseButton = true, closableOnOverlay = true }) {
  // Cerrar con ESC
  useEffect(() => {
    if (typeof document === 'undefined') return;
    
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen && closableOnOverlay) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose, closableOnOverlay]);

  // Prevenir scroll del body cuando el modal está abierto
  useEffect(() => {
    if (typeof document === 'undefined') return;
    
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const getIcon = () => {
    switch (type) {
      case 'success': return '✅';
      case 'warning': return '⚠️';
      case 'error': return '❌';
      case 'question': return '❓';
      case 'info': return 'ℹ️';
      default: return '💡';
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success': return '#4CAF50';
      case 'warning': return '#FF9800';
      case 'error': return '#F44336';
      case 'question': return '#2196F3';
      case 'info': return '#2196F3';
      default: return '#c9a227';
    }
  };

  const modalMarkup = (
    <div className="modal-overlay" onClick={() => closableOnOverlay && onClose()}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header" style={{ borderBottomColor: getColor() }}>
          <div className="modal-icon">{getIcon()}</div>
          <h2 className="modal-title">{title}</h2>
          {showCloseButton && (
            <button className="modal-close-btn" onClick={onClose} aria-label="Cerrar">
              ×
            </button>
          )}
        </div>
        
        <div className="modal-content">
          {children}
        </div>
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalMarkup, document.body);
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  onCancel,
  title, 
  message,  // Acepta strings o JSX
  confirmText = "Aceptar", 
  cancelText = "Cancelar",
  type = "question",
  closableOnOverlay = true,
  disabled = false
}) {
  const handleConfirm = () => {
    if (onConfirm && !disabled) {
      onConfirm();
    }
  };

  const handleCancel = () => {
    if (onCancel && !disabled) {
      onCancel();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} type={type} showCloseButton={false} closableOnOverlay={closableOnOverlay}>
      <div className="confirm-modal-content">
        <div className="confirm-message">
          {message}
        </div>
        <div className="confirm-buttons">
          <button 
            className="confirm-btn confirm-btn--cancel" 
            onClick={handleCancel}
            disabled={disabled}
            style={{
              opacity: disabled ? 0.6 : 1,
              cursor: disabled ? 'not-allowed' : 'pointer'
            }}
          >
            {cancelText}
          </button>
          <button 
            className="confirm-btn confirm-btn--confirm" 
            onClick={handleConfirm}
            disabled={disabled}
            style={{ 
              backgroundColor: type === 'error' ? '#F44336' : 
                            type === 'warning' ? '#FF9800' : 
                            type === 'success' ? '#4CAF50' : '#2196F3',
              opacity: disabled ? 0.6 : 1,
              cursor: disabled ? 'not-allowed' : 'pointer'
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
