import React from 'react';
import { ConfirmModal } from '../../../../../../shared/components/Modal/Modal';


const SuccessModal = ({ isOpen, onClose, onConfirm, onCancel, productName, isModal = false, editMode = false }) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title={editMode ? '¡Producto Actualizado con Éxito!' : '¡Producto Creado con Éxito!'}
      type="success"
      confirmText={isModal ? (editMode ? "✓ Cerrar" : "✓ Crear otro") : "Ver mi producto"}
      cancelText={isModal ? "✕ Cerrar" : "Agregar otro"}
      message={editMode 
        ? `"${productName}" ha sido actualizado correctamente.`
        : `"${productName}" ha sido agregado a tu tienda.`
      }
      closableOnOverlay={!isModal}
    />
  );
};

export default SuccessModal;