import React from 'react';
import { ConfirmModal } from '../../../../../../shared/components/Modal/Modal';


const SuccessModal = ({ isOpen, onClose, onConfirm, onCancel, productName }) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      onCancel={onCancel}
      title="¡Producto Creado con Éxito!"
      type="success"
      confirmText="Ver mi producto"
      cancelText="Agregar otro"
      message={`"${productName}" ha sido agregado a tu tienda.`}
    />
  );
};

export default SuccessModal;