import React from 'react';
import { ConfirmModal } from '../../../../../../shared/components/Modal/Modal';

const ClearFormModal = ({ isOpen, onClose, onConfirm }) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Confirmar limpieza"
      type="info"
      confirmText="Limpiar todo"
      cancelText="Mantener datos"
      message="¿Estás seguro de que quieres borrar todos los datos del formulario?"
    />
  );
};

export default ClearFormModal;