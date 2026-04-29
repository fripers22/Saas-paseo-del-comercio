import SecurityModal from '../../../../features/store/view/pages/components/modals/SecurityModal';
import SuccessModal from '../../../../features/store/view/pages/components/modals/SuccessModal';
import ClearFormModal from '../../../../features/store/view/pages/components/modals/ClearFormModal';
import ErrorModal from '../../../../features/store/view/pages/components/modals/ErrorModal';

export function ActionModals({
  showSecurityModal,
  handleCloseSecurityModal,
  handleClearAndContinue,
  showSuccessModal,
  setShowSuccessModal,
  onClose,
  productName,
  editMode,
  showClearFormModal,
  setShowClearFormModal,
  clearForm,
  showErrorModal,
  setShowErrorModal,
  errorMessages,
  errorSuggestion
}) {
  return (
    <>
      <SecurityModal
        isOpen={showSecurityModal}
        onClose={handleCloseSecurityModal}
        onConfirm={handleClearAndContinue}
      />

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        onConfirm={onClose}
        onCancel={onClose}
        productName={productName}
        editMode={editMode}
      />

      <ClearFormModal
        isOpen={showClearFormModal}
        onClose={() => setShowClearFormModal(false)}
        onConfirm={clearForm}
      />

      <ErrorModal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        errors={errorMessages}
        suggestion={errorSuggestion}
      />
    </>
  );
}
