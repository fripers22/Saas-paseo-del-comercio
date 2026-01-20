import React from 'react';
import { ConfirmModal } from '../../../../../../shared/components/Modal/Modal';


const SecurityModal = ({ isOpen, onClose, onConfirm }) => {
  return (
    <ConfirmModal
      isOpen={isOpen}
      onClose={onClose}
      onConfirm={onConfirm}
      title="Atención: Datos de Ejemplo"
      type="warning"
      confirmText="Limpiar formulario"
      cancelText="Editar datos"
      message=" Necesitas reemplazar la información de ejemplo con tus propios datos. Elige cómo quieres proceder."
    />
  );
};

export default SecurityModal;