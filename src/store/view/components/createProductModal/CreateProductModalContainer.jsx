'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useTheme } from '../../../../shared/context/ThemeContext';
import { useProductForm } from '../../../../features/store/viewmodel/useProductForm';
import { labels, placeholders, productConfig, productCategories, productStatusOptions } from '../../../../shared/data/CreateProduct/productData';
import { getSelectStyles as buildSelectStyles } from './selectStyles';
import { renderInfoButton, GuidePanel } from './GuideHelpers';
import { BasicInfoSection } from './sections/BasicInfoSection';
import { ImagesAndTagsSection } from './sections/ImagesAndTagsSection';
import { DetailsSection } from './sections/DetailsSection';
import { ActionModals } from './ActionModals';

export function CreateProductModalContainer({ isOpen, onClose, onProductCreated, editMode = false, initialProduct = null }) {
  const { isDark } = useTheme();
  const menuPortalTarget = typeof window !== 'undefined' ? document.body : null;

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
    fieldErrors,
    setFieldErrors,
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
    handleSubmit,
    cancelSubmit: cancelSubmitRaw,
    clearForm,
    handleCloseSecurityModal,
    handleClearAndContinue,
    LIMITS
  } = useProductForm(editMode ? initialProduct : null);

  const cancelSubmit = useCallback(() => {
    if (typeof cancelSubmitRaw === 'function') cancelSubmitRaw();
  }, [cancelSubmitRaw]);

  const [activeHint, setActiveHint] = useState(null);
  const [showGuides, setShowGuides] = useState(true);
  const [isGuideSwitchPulsing, setIsGuideSwitchPulsing] = useState(false);
  const [showGuideHint, setShowGuideHint] = useState(false);
  const [isMobileGuide, setIsMobileGuide] = useState(false);
  const guideHintTimeoutRef = useRef(null);

  const clearGuideHintTimeout = useCallback(() => {
    if (guideHintTimeoutRef.current) {
      clearTimeout(guideHintTimeoutRef.current);
      guideHintTimeoutRef.current = null;
    }
  }, []);

  const triggerGuideHint = useCallback(() => {
    clearGuideHintTimeout();
    setShowGuideHint(true);
    setIsGuideSwitchPulsing(true);
    guideHintTimeoutRef.current = setTimeout(() => {
      setIsGuideSwitchPulsing(false);
      setShowGuideHint(false);
      guideHintTimeoutRef.current = null;
    }, 2000);
  }, [clearGuideHintTimeout]);

  const stopGuideHint = useCallback(() => {
    clearGuideHintTimeout();
    setIsGuideSwitchPulsing(false);
    setShowGuideHint(false);
  }, [clearGuideHintTimeout]);

  useEffect(() => {
    if (isOpen) {
      setShowGuides(true);
      setActiveHint(null);
      triggerGuideHint();
      return () => stopGuideHint();
    }
    stopGuideHint();
    return undefined;
  }, [isOpen, triggerGuideHint, stopGuideHint]);

  useEffect(() => () => stopGuideHint(), [stopGuideHint]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape' && isOpen) {
        cancelSubmit();
        clearForm();
        onClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose, clearForm, cancelSubmit]);

  useEffect(() => {
    if (showSuccessModal && onProductCreated) {
      onProductCreated();
      setShowSuccessModal(false);
      clearForm();
      onClose();
    }
  }, [showSuccessModal, onProductCreated, onClose, setShowSuccessModal, clearForm]);

  useEffect(() => {
    if (!isOpen) cancelSubmit();
    if (!isOpen && !editMode) clearForm();
  }, [isOpen, editMode, clearForm, cancelSubmit]);

  const categoryOptions = (categories && categories.length > 0 ? categories : productCategories).map((category) => ({
    value: category.nombre || category.name,
    label: category.nombre || category.name
  }));

  const getSelectStyles = useCallback((hasError = false) => buildSelectStyles(isDark, hasError), [isDark]);

  const toggleHint = (fieldKey) => {
    if (!showGuides) return;
    setActiveHint((prev) => (prev === fieldKey ? null : fieldKey));
  };

  const infoButton = (fieldKey, ariaLabel) => renderInfoButton(showGuides, activeHint, toggleHint, fieldKey, ariaLabel);

  const handleToggleGuides = () => {
    setShowGuides((prev) => {
      const next = !prev;
      if (!next) {
        setActiveHint(null);
        stopGuideHint();
      } else {
        triggerGuideHint();
      }
      return next;
    });
  };

  const handleCloseModal = () => {
    cancelSubmit();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="create-product-modal-overlay">
      <div className="create-product-modal-wrapper" onClick={(event) => event.stopPropagation()}>
        <div className="create-product-modal-container">
          <div className="create-product-modal-header">
            <h2 className="create-product-modal-title">{editMode ? 'Editar Producto' : 'Crear Nuevo Producto'}</h2>
            <div className="modal-header-actions">
              <div className={`guide-switch-container ${isGuideSwitchPulsing ? 'pulse' : ''} ${showGuideHint ? 'hint-visible' : ''}`}>
                {showGuideHint && <div className="guide-switch-tooltip">Guía interactiva</div>}
                <button type="button" className={`guide-switch ${showGuides ? 'active' : ''}`} aria-label="Alternar guía interactiva" aria-pressed={showGuides} onClick={handleToggleGuides}>
                  <span className="guide-switch-handle" />
                </button>
              </div>
              <button onClick={handleCloseModal} className="create-product-modal-close" aria-label="Cerrar modal">✕</button>
            </div>
          </div>

          <div className="create-product-modal-content">
            <form onSubmit={handleSubmit} className="create-product-form">
              {/* Panel de Guía Integrada */}
              <GuidePanel showGuides={showGuides} activeHint={activeHint} onClose={() => setActiveHint(null)} isMobile={isMobileGuide} />

              <BasicInfoSection
                labels={labels}
                placeholders={placeholders}
                productConfig={productConfig}
                productData={productData}
                handleChange={handleChange}
                fieldErrors={fieldErrors}
                setFieldErrors={setFieldErrors}
                categoryOptions={categoryOptions}
                productStatusOptions={productStatusOptions}
                getSelectStyles={getSelectStyles}
                menuPortalTarget={menuPortalTarget}
                LIMITS={LIMITS}
                renderInfoButton={infoButton}
              />

              <ImagesAndTagsSection
                isDark={isDark}
                imagePreviews={imagePreviews}
                fieldErrors={fieldErrors}
                handleImageUpload={handleImageUpload}
                removeImage={removeImage}
                showIconPicker={showIconPicker}
                setShowIconPicker={setShowIconPicker}
                showColorPicker={showColorPicker}
                setShowColorPicker={setShowColorPicker}
                newSimpleTagContent={newSimpleTagContent}
                setNewSimpleTagContent={setNewSimpleTagContent}
                tagIcon={tagIcon}
                setTagIcon={setTagIcon}
                newSimpleTagColor={newSimpleTagColor}
                setNewSimpleTagColor={setNewSimpleTagColor}
                searchIcon={searchIcon}
                setSearchIcon={setSearchIcon}
                iconPickerRef={iconPickerRef}
                colorPickerRef={colorPickerRef}
                selectIcon={selectIcon}
                addSimpleTag={addSimpleTag}
                simpleTags={simpleTags}
                removeSimpleTag={removeSimpleTag}
                LIMITS={LIMITS}
                setFieldErrors={setFieldErrors}
                renderInfoButton={infoButton}
              />

              <DetailsSection
                customDetails={customDetails}
                LIMITS={LIMITS}
                fieldErrors={fieldErrors}
                setFieldErrors={setFieldErrors}
                newDetailTitle={newDetailTitle}
                setNewDetailTitle={setNewDetailTitle}
                newDetailDescription={newDetailDescription}
                setNewDetailDescription={setNewDetailDescription}
                addCustomDetail={addCustomDetail}
                removeCustomDetail={removeCustomDetail}
                renderInfoButton={infoButton}
                onCancel={() => {
                  cancelSubmit();
                  clearForm();
                  onClose();
                }}
                loading={loading}
                editMode={editMode}
              />
            </form>
          </div>

          <ActionModals
            showSecurityModal={showSecurityModal}
            handleCloseSecurityModal={handleCloseSecurityModal}
            handleClearAndContinue={handleClearAndContinue}
            showSuccessModal={showSuccessModal}
            setShowSuccessModal={setShowSuccessModal}
            onClose={onClose}
            productName={productData.nombre_producto}
            editMode={editMode}
            showClearFormModal={showClearFormModal}
            setShowClearFormModal={setShowClearFormModal}
            clearForm={clearForm}
            showErrorModal={showErrorModal}
            setShowErrorModal={setShowErrorModal}
            errorMessages={errorMessages}
            errorSuggestion={errorSuggestion}
          />
        </div>
      </div>
    </div>
  );
}
