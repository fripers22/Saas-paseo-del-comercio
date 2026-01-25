import React from 'react';
import ProfessionalModal from '../../../../../../shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';

const SecurityModal = ({ isOpen, onClose, onConfirm }) => {
  return (
    <ProfessionalModal
      isOpen={isOpen}
      onClose={onClose}
      title="Datos de Ejemplo Detectados"
      description="El formulario contiene información de ejemplo. Debes reemplazarla con tus propios datos antes de continuar."
      type="warning"
      primaryButton={{
        label: 'Limpiar formulario',
        onClick: onConfirm,
        icon: TablerIcons.IconTrash
      }}
      secondaryButton={{
        label: 'Editar datos',
        onClick: onClose
      }}
    />
  );
};

export default SecurityModal;