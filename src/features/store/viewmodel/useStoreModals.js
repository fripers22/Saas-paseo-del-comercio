import { useState, useCallback } from 'react';

/**
 * Hook para manejar los estados de los modales en CreateStorePage
 */
export const useStoreModals = () => {
  // Estados de los modales
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);

  // Handlers de apertura/cierre
  const openSuccessModal = useCallback(() => setShowSuccessModal(true), []);
  const closeSuccessModal = useCallback(() => setShowSuccessModal(false), []);
  
  const openReplaceModal = useCallback(() => setShowReplaceModal(true), []);
  const closeReplaceModal = useCallback(() => setShowReplaceModal(false), []);
  
  const openSecurityModal = useCallback(() => setShowSecurityModal(true), []);
  const closeSecurityModal = useCallback(() => setShowSecurityModal(false), []);
  
  const openDuplicateModal = useCallback(() => setShowDuplicateModal(true), []);
  const closeDuplicateModal = useCallback(() => setShowDuplicateModal(false), []);
  
  const openLimitModal = useCallback(() => setShowLimitModal(true), []);
  const closeLimitModal = useCallback(() => setShowLimitModal(false), []);

  // Cerrar todos los modales
  const closeAllModals = useCallback(() => {
    setShowSuccessModal(false);
    setShowReplaceModal(false);
    setShowSecurityModal(false);
    setShowDuplicateModal(false);
    setShowLimitModal(false);
  }, []);

  return {
    // Estados
    showSuccessModal,
    showReplaceModal,
    showSecurityModal,
    showDuplicateModal,
    showLimitModal,
    // Setters directos
    setShowSuccessModal,
    setShowReplaceModal,
    setShowSecurityModal,
    setShowDuplicateModal,
    setShowLimitModal,
    // Handlers
    openSuccessModal,
    closeSuccessModal,
    openReplaceModal,
    closeReplaceModal,
    openSecurityModal,
    closeSecurityModal,
    openDuplicateModal,
    closeDuplicateModal,
    openLimitModal,
    closeLimitModal,
    closeAllModals
  };
};
