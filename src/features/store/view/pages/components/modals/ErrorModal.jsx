import React from 'react';
import ProfessionalModal from '../../../../../../shared/components/Modal/ProfessionalModal';
import { useTheme } from '../../../../../../shared/context/ThemeContext';

const ErrorModal = ({ isOpen, onClose, title = 'Error al procesar', errors = [], suggestion }) => {
  const { isDark } = useTheme();
  
  return (
    <ProfessionalModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={errors.length === 1 ? errors[0] : 'Se encontraron los siguientes errores:'}
      type="error"
      items={errors.length > 1 ? errors : []}
    >
      {suggestion && (
        <div style={{ 
          padding: '16px', 
          backgroundColor: isDark ? '#374151' : '#f0f9ff',
          borderLeft: `4px solid #3b82f6`,
          borderRadius: '8px',
          marginBottom: '8px'
        }}>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isDark ? '#f9fafb' : '#1f2937',
            marginBottom: '8px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            💡 Sugerencia
          </div>
          <p style={{ 
            margin: 0, 
            fontSize: '14px',
            color: isDark ? '#d1d5db' : '#6b7280',
            lineHeight: '1.6'
          }}>
            {suggestion}
          </p>
        </div>
      )}
    </ProfessionalModal>
  );
};

export default ErrorModal;
