'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import { IconPackage, IconTrash, IconX, IconCheck } from '@tabler/icons-react';
import { useTheme } from '../../../../shared/context/ThemeContext';
import { useToast } from '../../../../shared/components/Toast';

// Hooks personalizados
import { useStoreForm } from './hooks/useStoreForm';
import { useStoreInit } from './hooks/useStoreInit';
import { useStoreAuth } from './hooks/useStoreAuth';
import { useStoreValidation } from './hooks/useStoreValidation';
import { useStoreModals } from './hooks/useStoreModals';
import { useStoreSubmission } from './hooks/useStoreSubmission';

// Components
import { ThemeToggleButton } from './components/ThemeToggleButton';
import { BasicInfoSection } from './components/BasicInfoSection1';
import { TagSystem } from './components/TagSystem';
import { BusinessDaysSection } from './components/BusinessDaysSection';
import { LocationSection } from './components/LocationSection';
import { ContactInfoSection } from './components/ContactInfoSection';
import { SocialMediaInputs } from './components/SocialMediaInputs';
import { ImageUpload } from './components/ImageUpload';
import { SummarySection } from './components/SummarySection1';
import ErrorModal from './components/modals/ErrorModal';
import './CreateStorePage.module.css';

// Constants
import { initialStoreData } from '../../../../shared/data/CreateStore/storeData';

export function CreateStorePage({ initialData = null }) {
  const router = useRouter();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();
  
  // CSS layout fix v2 - Force recompile
  
  // Detectar modo edición
  const { edit, storeId } = router.query;
  const isEditMode = !!(initialData?.storeId && initialData?.storeData);

  // ============ Hooks principales ============
  
  // Hook de autenticación
  const { authUserId, authProvider, isLoaded, firebaseAuthUserId } = useStoreAuth();
  
  // Hook de inicialización de datos
  const {
    storeData,
    setStoreData,
    addressInput,
    setAddressInput,
    tagsHook,
    businessDaysHook,
    fileUploadHook,
    handleChange,
    handleSocialMediaChange,
    clearForm
  } = useStoreInit(initialData, isLoaded, firebaseAuthUserId);
  
  // Hook de validación
  const { fieldErrors, setFieldErrors, validateForm } = useStoreValidation(
    storeData, 
    businessDaysHook, 
    fileUploadHook
  );
  
  // Hook de modales
  const modals = useStoreModals();
  
  // Hook de toast
  const toast = useToast();
  
  // Hook de envío
  const submission = useStoreSubmission({
    authUserId,
    authProvider,
    isEditMode,
    storeId: initialData?.storeId,
    modals,
    toast,
    navigate
  });

  // Estados locales
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Debug modo edición
  useEffect(() => {
    console.log('🔍 [CreateStorePage] isEditMode:', isEditMode);
  }, [isEditMode]);

  // Fix hydration mismatch - Aplicar estilos solo en cliente
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // ============ Funciones del componente ============
  
  const toggleLocation = () => {
    setStoreData(prev => ({
      ...prev,
      location: { ...prev.location, enabled: !prev.location.enabled }
    }));
  };

  const searchLocation = () => {
    if (!addressInput.trim()) {
      submission.toast?.warning('Por favor ingresa una dirección para buscar', 5000);
      return;
    }
    setStoreData(prev => ({
      ...prev,
      location: { ...prev.location, address: addressInput }
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Asegurar que la dirección se guarde
    if (storeData.location?.enabled && addressInput.trim()) {
      setStoreData(prev => ({
        ...prev,
        location: { ...prev.location, address: addressInput }
      }));
    }
    
    const validation = validateForm();
    if (!validation.isValid) return;
    
    // Verificar si son datos de ejemplo
    if (submission.isExampleData(storeData, tagsHook, businessDaysHook)) {
      modals.setShowSecurityModal(true);
      return;
    }
    
    setLoading(true);
    submission.handleSubmit(storeData, tagsHook, businessDaysHook, fileUploadHook, setLoading, isEditMode);
  };

  const handleReplaceStore = () => {
    modals.setShowReplaceModal(false);
    submission.replaceStore(storeData, tagsHook, businessDaysHook, fileUploadHook, setLoading);
  };

  const fillExampleData = () => {
    submission.fillExampleData(setStoreData, tagsHook, businessDaysHook, setAddressInput);
  };

  // Handlers de modales
  const handleGoToDashboard = () => {
    modals.closeAllModals();
    navigate('/dashboard');
  };

  const handleAddProducts = () => {
    modals.closeAllModals();
    navigate('/dashboard?openCreateProduct=true');
  };

  const handleClearAndContinue = () => {
    clearForm();
    modals.setShowSecurityModal(false);
  };

  // Estilos de fondo
  const backgroundStyle = isMounted ? {
    minHeight: '100vh',
    backgroundImage: isDark 
      ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)` 
      : `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.9)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative',
    transition: 'background-image 0.5s ease-in-out'
  } : {
    minHeight: '100vh',
    position: 'relative'
  };

  // Layout base: limita ancho de secciones de forma consistente en desktop
  const containerStyle = {
    width: '100%',
    maxWidth: '1240px',
    margin: '0 auto',
    padding: '20px 16px',
    boxSizing: 'border-box'
  };

  const headerStyle = {
    width: '100%',
    maxWidth: '820px',
    margin: '0 auto 20px auto'
  };

  const formStyle = {
    width: '100%',
    maxWidth: '820px',
    margin: '0 auto'
  };

  return (
    <div 
      className="create-store-page-background"
      style={backgroundStyle}
      suppressHydrationWarning
    >
      <div className="create-store-container" style={containerStyle}>
        <div className="create-store-header" style={headerStyle}>
          <div className="header-top-controls">
            <button 
              className="store-back-btn"
              onClick={() => window.history.back()} 
              aria-label="Volver"
            >
              ←
            </button>

            <div className="theme-toggle-container">
              <ThemeToggleButton isDark={isDark} toggleTheme={toggleTheme} />
            </div>
          </div>
          
          <h1>{isEditMode ? 'Editar Tienda' : 'Crea tu Tienda Virtual'}</h1>
          <p>{isEditMode 
            ? 'Actualiza la información de tu tienda' 
            : 'Comparte tus productos con el mundo en nuestro centro comercial virtual'}</p>
          
          <div className="header-actions">
            <button type="button" className="btn-example" onClick={fillExampleData}>
              <IconPackage size={18} style={{ marginRight: '8px' }} />
              Ver Ejemplo
            </button>
            <button type="button" className="btn-clear" onClick={clearForm}>
              <IconTrash size={18} style={{ marginRight: '8px' }} />
              Limpiar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="create-store-form" style={formStyle}>
          <BasicInfoSection 
            storeData={storeData} 
            handleChange={handleChange} 
            fieldErrors={fieldErrors}
          />
          
          <TagSystem {...tagsHook} />
          
          <BusinessDaysSection {...businessDaysHook} fieldErrors={fieldErrors} />
          
          <LocationSection 
            storeData={storeData}
            addressInput={addressInput}
            setAddressInput={setAddressInput}
            toggleLocation={toggleLocation}
            searchLocation={searchLocation}
            fieldErrors={fieldErrors}
          />
          
          <ContactInfoSection 
            storeData={storeData} 
            handleChange={handleChange}
            fieldErrors={fieldErrors}
          />
          
          <SocialMediaInputs 
            storeData={storeData} 
            handleSocialMediaChange={handleSocialMediaChange}
            fieldErrors={fieldErrors}
          />
          
          <ImageUpload 
            logoPreview={fileUploadHook.logoPreview}
            bannerPreview={fileUploadHook.bannerPreview}
            handleLogoUpload={fileUploadHook.handleLogoUpload}
            handleBannerUpload={fileUploadHook.handleBannerUpload}
            setLogoPreview={fileUploadHook.setLogoPreview}
            setBannerPreview={fileUploadHook.setBannerPreview}
            setStoreData={setStoreData}
            uploading={fileUploadHook.uploading}
            compressionProgress={fileUploadHook.compressionProgress}
            fieldErrors={fieldErrors}
            showImageErrorModal={fileUploadHook.showImageErrorModal}
            setShowImageErrorModal={fileUploadHook.setShowImageErrorModal}
            imageErrorMessages={fileUploadHook.imageErrorMessages}
            imageErrorSuggestion={fileUploadHook.imageErrorSuggestion}
          />

          <SummarySection 
            storeData={storeData}
            tags={tagsHook.tags}
            businessDays={businessDaysHook.businessDays}
          />
          
          <div className="form-actions">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              <IconX size={18} style={{ marginRight: '8px' }} />
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading || !storeData.name || !storeData.description || !storeData.contactEmail}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  {isEditMode ? 'Actualizando...' : 'Creando...'}
                </>
              ) : (
                <>
                  <IconCheck size={18} style={{ marginRight: '8px' }} />
                  {isEditMode ? 'Actualizar Tienda' : 'Crear Mi Tienda'}
                </>
              )}
            </button>
          </div>
        </form>

        {/* Modales */}
        <ConfirmModal
          isOpen={modals.showSuccessModal}
          onClose={modals.closeSuccessModal}
          title="¡Tienda Creada con Éxito! 🎉"
          message={`Tu tienda "${storeData.name || ''}" ha sido creada exitosamente.`}
          confirmText="Ir al Dashboard"
          cancelText="Agregar Productos"
          onConfirm={handleGoToDashboard}
          onCancel={handleAddProducts}
          type="success"
        />

        <ConfirmModal
          isOpen={modals.showReplaceModal}
          onClose={modals.closeReplaceModal}
          title="¿Reemplazar Tienda Existente?"
          message="Ya tienes una tienda creada. Si creas una nueva, la anterior será eliminada."
          confirmText="Sí, Reemplazar"
          cancelText="Cancelar"
          onConfirm={handleReplaceStore}
          onCancel={modals.closeReplaceModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={modals.showSecurityModal}
          onClose={modals.closeSecurityModal}
          title="Datos de Ejemplo Detectados"
          message="Estás usando datos de ejemplo para crear tu tienda. ¿Qué quieres hacer?"
          confirmText="Sí, Limpiar Todo"
          cancelText="No, Voy a Editar"
          onConfirm={handleClearAndContinue}
          onCancel={modals.closeSecurityModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={modals.showDuplicateModal}
          onClose={modals.closeDuplicateModal}
          title="⚠️ Tienda Duplicada"
          message={`Ya existe una tienda con el nombre "${storeData.name || ''}". Por favor, cambia el nombre.`}
          confirmText="Cerrar"
          onConfirm={modals.closeDuplicateModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={modals.showLimitModal}
          onClose={modals.closeLimitModal}
          title="🏪 Límite de Tiendas Alcanzado"
          message="Actualmente el límite es de 1 tienda por usuario."
          confirmText="Ir a Mi Tienda"
          onConfirm={() => { modals.closeLimitModal(); navigate('/dashboard'); }}
          type="info"
        />

        <ErrorModal
          isOpen={fileUploadHook.showImageErrorModal}
          onClose={() => fileUploadHook.setShowImageErrorModal(false)}
          title="⚠️ Error al subir imagen"
          errors={fileUploadHook.imageErrorMessages}
          suggestion={fileUploadHook.imageErrorSuggestion}
        />
      </div>
    </div>
  );
}

export default CreateStorePage;
