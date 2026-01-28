import React from 'react';
import ProfessionalModal from '../../../../../../shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';

const ClearFormModal = ({ isOpen, onClose, onConfirm }) => {
  return (
    <ProfessionalModal
      isOpen={isOpen}
      onClose={onClose}
      title="¿Limpiar formulario?"
      description="Esta acción eliminará todos los datos ingresados en el formulario."
      type="warning"
      primaryButton={{
        label: 'Limpiar todo',
        onClick: onConfirm,
        icon: TablerIcons.IconTrash
      }}
      secondaryButton={{
        label: 'Cancelar',
        onClick: onClose
      }}
    />
  );
};

export default ClearFormModal;