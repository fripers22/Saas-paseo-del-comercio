'use client';

import React from 'react';
import { useTheme } from '../../../../shared/context/ThemeContext';
import ProductFormHeader from './components/ProductFormHeader.jsx';
import BasicInfoSection from './components/BasicInfoSection.jsx';
import SimpleTagsSection from './components/SimpleTagsSection.jsx';
import CustomDetailsSection from './components/CustomDetailsSection';
import ImagesSection from './components/ImagesSection';
import SummarySection from './components/SummarySection';
import FormActions from './components/FormActions';
import SecurityModal from './components/modals/SecurityModal';
import SuccessModal from './components/modals/SuccessModal';
import ClearFormModal from './components/modals/ClearFormModal';
import ErrorModal from './components/modals/ErrorModal';
import { useProductForm } from '../../viewmodel/useProductForm';
import styles from './CreateProductPage.module.css';

export function CreateProductPage() {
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
    handleSubmit,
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

  // Estilo de fondo dinámico (inline styles)
  const backgroundStyle = {
    minHeight: '100vh',
    backgroundImage: isDark 
      ? `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)` 
      : `linear-gradient(rgba(255, 255, 255, 0.2), rgba(255, 255, 255, 0.4)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative',
    transition: 'background-image 0.5s ease-in-out'
  };

  return (
    <div style={backgroundStyle} className={styles.background}> 
      <div className={styles.container}> 
        <ProductFormHeader 
          onFillExample={fillExampleData}
          onClearForm={() => setShowClearFormModal(true)} 
        />
        
        <form onSubmit={handleSubmit} className={styles.form}> 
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
          
          <FormActions loading={loading} productData={productData} />
        </form>

        <SecurityModal
          isOpen={showSecurityModal}
          onClose={handleCloseSecurityModal}
          onConfirm={handleClearAndContinue}
        />
        
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => setShowSuccessModal(false)}
          onConfirm={handleGoToDashboard}
          onCancel={handleAddAnotherProduct}
          productName={productData.nombre_producto}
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
  );
}

export default CreateProductPage;