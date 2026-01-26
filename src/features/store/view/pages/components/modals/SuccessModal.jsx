import React from 'react';
import ProfessionalModal from '../../../../../../shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';

const SuccessModal = ({ isOpen, onClose, onConfirm, onCancel, productName, isModal = false, editMode = false }) => {
  return (
    <ProfessionalModal
      isOpen={isOpen}
      onClose={onClose}
      title={editMode ? '¡Producto Actualizado!' : '¡Producto Creado!'}
      description={editMode 
        ? `"${productName}" ha sido actualizado correctamente.`
        : `"${productName}" ha sido agregado a tu tienda exitosamente.`
      }
      type="success"
      primaryButton={{
        label: isModal ? (editMode ? 'Cerrar' : 'Crear otro') : 'Ver mi producto',
        onClick: onConfirm || onClose,
        icon: isModal ? TablerIcons.IconCheck : null
      }}
      secondaryButton={!isModal ? {
        label: 'Agregar otro',
        onClick: onCancel || onClose
      } : null}
    />
  );
};

export default SuccessModal;