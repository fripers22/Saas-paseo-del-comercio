import React from 'react';
import { ConfirmModal } from '../../../../../../shared/components/Modal/Modal';


const SuccessModal = ({ isOpen, onClose, onConfirm, onCancel, productName, isModal = false }) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title="¡Producto Creado con Éxito!"
      type="success"
      confirmText={isModal ? "✓ Crear otro" : "Ver mi producto"}
      cancelText={isModal ? "✕ Cerrar" : "Agregar otro"}
      message={`"${productName}" ha sido agregado a tu tienda.`}
      closableOnOverlay={!isModal}
    />
  );
};

export default SuccessModal;