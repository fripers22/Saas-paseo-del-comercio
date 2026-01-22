import React from 'react';
import { Modal } from '../../../../../../shared/components/Modal/Modal';

const ErrorModal = ({ isOpen, onClose, title = '❌ Error', errors = [], suggestion }) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      type="error"
      closableOnOverlay={false}
    >
      <div style={{ padding: '20px' }}>
        {errors.length > 0 && (
          <ul style={{ 
            margin: '10px 0', 
            paddingLeft: '20px',
            listStyle: 'disc',
            color: 'var(--text-primary)',
            textAlign: 'left'
          }}>
            {errors.map((error, index) => (
              <li key={index} style={{ marginBottom: '8px' }}>
                {error}
              </li>
            ))}
          </ul>
        )}
        
        {suggestion && (
          <div style={{ 
            marginTop: '20px', 
            padding: '12px', 
            backgroundColor: 'var(--background-secondary)',
            borderLeft: '4px solid var(--primary)',
            borderRadius: '4px'
          }}>
            <strong>💡 Sugerencia:</strong>
            <p style={{ margin: '8px 0 0 0' }}>{suggestion}</p>
          </div>
        )}
        
        <button
          onClick={onClose}
          style={{
            marginTop: '20px',
            padding: '10px 24px',
            backgroundColor: 'var(--primary)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '500'
          }}
        >
          Entendido
        </button>
      </div>
    </Modal>
  );
};

export default ErrorModal;
