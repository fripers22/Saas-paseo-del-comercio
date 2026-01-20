'use client';

import React, { useEffect } from 'react';
import { useTheme } from '../../../shared/context/ThemeContext';
import ProductFormHeader from '../../../features/store/view/pages/components/ProductFormHeader.jsx';
import BasicInfoSection from '../../../features/store/view/pages/components/BasicInfoSection.jsx';
import SimpleTagsSection from '../../../features/store/view/pages/components/SimpleTagsSection.jsx';
import CustomDetailsSection from '../../../features/store/view/pages/components/CustomDetailsSection';
import ImagesSection from '../../../features/store/view/pages/components/ImagesSection';
import SummarySection from '../../../features/store/view/pages/components/SummarySection';
import FormActions from '../../../features/store/view/pages/components/FormActions';
import SecurityModal from '../../../features/store/view/pages/components/modals/SecurityModal';
import SuccessModal from '../../../features/store/view/pages/components/modals/SuccessModal';
import ClearFormModal from '../../../features/store/view/pages/components/modals/ClearFormModal';
import ErrorModal from '../../../features/store/view/pages/components/modals/ErrorModal';
import { useProductForm } from '../../../features/store/view/pages/hooks/useProductForm';
import styles from '../../../features/store/view/pages/CreateProductPage.module.css';

export function CreateProductModal({ isOpen, onClose, onProductCreated }) {
  const { isDark } = useTheme();
  const {
    productData,
    simpleTags,
    customDetails,
    imagePreviews,
    loading,
    showSuccessModal,
    setShowSuccessModal,
    showClearFormModal,
    setShowClearFormModal,
    showSecurityModal,
    showErrorModal,
    setShowErrorModal,
    errorMessages,
    errorSuggestion,
    categories,
    newSimpleTagContent,
    setNewSimpleTagContent,
    newSimpleTagColor,
    setNewSimpleTagColor,
    tagIcon,
    setTagIcon,
    showIconPicker,
    setShowIconPicker,
    showColorPicker,
    setShowColorPicker,
    searchIcon,
    setSearchIcon,
    iconPickerRef,
    colorPickerRef,
    selectIcon,
    newDetailTitle,
    setNewDetailTitle,
    newDetailDescription,
    setNewDetailDescription,
    handleChange,
    handleImageUpload,
    removeImage,
    addSimpleTag,
    removeSimpleTag,
    addCustomDetail,
    removeCustomDetail,
    updateCustomDetailTitle,
    updateCustomDetailDescription,
    handleSubmit: originalHandleSubmit,
    fillExampleData,
    clearForm,
    handleGoToDashboard,
    handleAddAnotherProduct,
    handleCloseSecurityModal,
    handleClearAndContinue,
    formatPrice,
    getIconForType,
    LIMITS,
    fieldErrors
  } = useProductForm();

  // Cerrar modal con tecla Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // Wrapper para el submit que notifica al padre
  const handleSubmitModal = (e) => {
    // Solo llamar al original handleSubmit, el modal de éxito se mostrará si es necesario
    originalHandleSubmit(e);
  };

  if (!isOpen) return null;

  return (
    <div className="create-product-modal-overlay" onClick={onClose}>
      <div 
        className="create-product-modal-container-full" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal */}
        <div className={styles.containerHeader}>
          <ProductFormHeader 
            onFillExample={fillExampleData}
            onClearForm={() => setShowClearFormModal(true)}
            isModal={true}
          />
          <button 
            onClick={onClose} 
            className="create-product-modal-close"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Contenido del Modal */}
        <div className="create-product-modal-content-full">
          <form onSubmit={handleSubmitModal} className={styles.form}> 
            <BasicInfoSection 
              productData={productData}
              onChange={handleChange}
              categories={categories}
              LIMITS={LIMITS}
              fieldErrors={fieldErrors}
            />
            
            <SimpleTagsSection
              simpleTags={simpleTags}
              newSimpleTagContent={newSimpleTagContent}
              setNewSimpleTagContent={setNewSimpleTagContent}
              newSimpleTagColor={newSimpleTagColor}
              setNewSimpleTagColor={setNewSimpleTagColor}
              tagIcon={tagIcon}
              setTagIcon={setTagIcon}
              showIconPicker={showIconPicker}
              setShowIconPicker={setShowIconPicker}
              showColorPicker={showColorPicker}
              setShowColorPicker={setShowColorPicker}
              searchIcon={searchIcon}
              setSearchIcon={setSearchIcon}
              iconPickerRef={iconPickerRef}
              colorPickerRef={colorPickerRef}
              selectIcon={selectIcon}
              addSimpleTag={addSimpleTag}
              removeSimpleTag={removeSimpleTag}
              LIMITS={LIMITS}
            />
            
            <CustomDetailsSection
              customDetails={customDetails}
              newDetailTitle={newDetailTitle}
              setNewDetailTitle={setNewDetailTitle}
              newDetailDescription={newDetailDescription}
              setNewDetailDescription={setNewDetailDescription}
              addCustomDetail={addCustomDetail}
              removeCustomDetail={removeCustomDetail}
              updateCustomDetailTitle={updateCustomDetailTitle}
              updateCustomDetailDescription={updateCustomDetailDescription}
              getIconForType={getIconForType}
              LIMITS={LIMITS}
            />
            
            <ImagesSection
              imagePreviews={imagePreviews}
              onImageUpload={handleImageUpload}
              onRemoveImage={removeImage}
              fieldErrors={fieldErrors}
              LIMITS={LIMITS}
            />
            
            <SummarySection
              productData={productData}
              simpleTags={simpleTags}
              customDetails={customDetails}
              imagePreviews={imagePreviews}
              formatPrice={formatPrice}
            />
            
            <FormActions loading={loading} productData={productData} isModal={true} onCancel={onClose} />
          </form>

          <SecurityModal
            isOpen={showSecurityModal}
            onClose={handleCloseSecurityModal}
            onConfirm={handleClearAndContinue}
          />
          
          <SuccessModal
            isOpen={showSuccessModal}
            onClose={() => {
              setShowSuccessModal(false);
            }}
            onConfirm={() => {
              setShowSuccessModal(false);
              clearForm();
              // Mantener abierto para crear otro producto
            }}
            onCancel={() => {
              setShowSuccessModal(false);
              onClose();
            }}
            productName={productData.nombre_producto}
            isModal={true}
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
        </div>
      </div>
    </div>
  );
}

export default CreateProductModal;
