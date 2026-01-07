import React, { useEffect } from 'react'; // <-- Añade React aquí
// CSS importado en _app.jsx

export function Modal({ isOpen, onClose, title, children, type = 'info', showCloseButton = true }) {
  // Cerrar con ESC
  useEffect(() => {
    if (typeof document === 'undefined') return;
    
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose]);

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

  return (
    <div className="modal-overlay" onClick={onClose}>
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
}

export function ConfirmModal({ 
  isOpen, 
  onClose, 
  onConfirm, 
  onCancel,
  title, 
  message,  // SOLO STRINGS
  confirmText = "Aceptar", 
  cancelText = "Cancelar",
  type = "question"
}) {
  // Fuerza a string NO IMPORTA QUÉ
  const displayMessage = String(message || '');

  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} type={type} showCloseButton={false}>
      <div className="confirm-modal-content">
        <div className="confirm-message">
          {displayMessage}
        </div>
        <div className="confirm-buttons">
          <button 
            className="confirm-btn confirm-btn--cancel" 
            onClick={handleCancel}
          >
            {cancelText}
          </button>
          <button 
            className="confirm-btn confirm-btn--confirm" 
            onClick={handleConfirm}
            style={{ 
              backgroundColor: type === 'error' ? '#F44336' : 
                            type === 'warning' ? '#FF9800' : 
                            type === 'success' ? '#4CAF50' : '#2196F3'
            }}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </Modal>
  );
}
