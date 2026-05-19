"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { useNavigate } from "../../../../lib/navigation";
import { ConfirmModal } from "../../../../shared/components/Modal/Modal";
import {
  IconX,
  IconCheck,
  IconTag,
  IconCalendar,
  IconMail,
  IconPhoto,
} from "@tabler/icons-react";
import { useTheme } from "../../../../shared/context/ThemeContext";
import { useToast } from "../../../../shared/components/Toast";

// Hooks personalizados
import { useStoreForm } from "../../viewmodel/useStoreForm";
import { useStoreInit } from "../../viewmodel/useStoreInit";
import { useStoreAuth } from "../../viewmodel/useStoreAuth";
import { useStoreValidation } from "../../viewmodel/useStoreValidation";
import { useStoreModals } from "../../viewmodel/useStoreModals";
import { useStoreSubmission } from "../../viewmodel/useStoreSubmission";
import { useLocationSearch } from "../../viewmodel/useLocationSearch";

// Components
import { ThemeToggleButton } from "./components/ThemeToggleButton";
import { BasicInfoSection } from "./components/BasicInfoSection1";
import { TagSystem } from "./components/TagSystem";
import { BusinessDaysSection } from "./components/BusinessDaysSection";
import { LocationSection } from "./components/LocationSection";
import { ContactInfoSection } from "./components/ContactInfoSection";
import { SocialMediaInputs } from "./components/SocialMediaInputs";
import { ImageUpload } from "./components/ImageUpload";
import ErrorModal from "./components/modals/ErrorModal";
import { validateAndFormatWhatsApp } from "../../../../shared/utils/whatsappHelpers";

// Constants
import { initialStoreData } from "../../viewmodel/create-store.contract";

const STORE_FORM_TABS = [
  { id: "info_tags", label: "Info y Etiquetas", icon: IconTag },
  {
    id: "schedule_location",
    label: "Horarios y Ubicacion",
    icon: IconCalendar,
  },
  { id: "contact_social", label: "Contacto y Redes", icon: IconMail },
  { id: "logo", label: "Logo", icon: IconPhoto },
];

const DESKTOP_TAB_BREAKPOINT = 1024;

const ERROR_FIELD_TAB_MAP = {
  name: "info_tags",
  description: "info_tags",
  "logo-upload": "logo",
  logo: "logo",
  contactEmail: "contact_social",
  contactPhone: "contact_social",
  "address-input": "schedule_location",
  address: "schedule_location",
  "business-days-section": "schedule_location",
  businessDays: "schedule_location",
  whatsapp: "contact_social",
};

export function CreateStorePage({
  initialData = null,
  initialStoreData = null,
  isEditing = false,
}) {
  const router = useRouter();
  const navigate = useNavigate();
  const { isDark, toggleTheme } = useTheme();

  // CSS layout fix v2 - Force recompile

  // Detectar modo edición y normalizar alias de props para compatibilidad.
  const normalizedInitialData = initialData || initialStoreData;
  const isEditMode = Boolean(
    isEditing ||
    (normalizedInitialData?.storeId && normalizedInitialData?.storeData),
  );

  // ============ Hooks principales ============

  // Hook de autenticación
  const { authUserId, authProvider, isLoaded, firebaseAuthUserId } =
    useStoreAuth();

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
    clearForm,
  } = useStoreInit(normalizedInitialData, isLoaded, firebaseAuthUserId);

  // Hook de validación
  const { fieldErrors, setFieldErrors, validateForm, scrollToField } =
    useStoreValidation(storeData, businessDaysHook, fileUploadHook);

  // Hook de modales
  const modals = useStoreModals();

  // Hook de toast
  const toast = useToast();

  // Hook de envío
  const submission = useStoreSubmission({
    authUserId,
    authProvider,
    isEditMode,
    storeId: normalizedInitialData?.storeId,
    modals,
    toast,
    navigate,
  });

  const locationSearch = useLocationSearch();

  // Estados locales
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isDesktopTabs, setIsDesktopTabs] = useState(false);
  const [activeTab, setActiveTab] = useState(STORE_FORM_TABS[0].id);
  const [showLocationCandidates, setShowLocationCandidates] = useState(false);

  const activeTabIndex = Math.max(
    0,
    STORE_FORM_TABS.findIndex((tab) => tab.id === activeTab),
  );

  const isLastTab = activeTabIndex === STORE_FORM_TABS.length - 1;
  const isFirstTab = activeTabIndex === 0;
  const isSubmitDisabled = loading || fileUploadHook.uploading;

  // Debug modo edición
  useEffect(() => {
    console.log("🔍 [CreateStorePage] isEditMode:", isEditMode);
  }, [isEditMode]);

  // Fix hydration mismatch - Aplicar estilos solo en cliente
  useEffect(() => {
    setIsMounted(true);

    const evaluateDesktopTabs = () => {
      if (typeof window === "undefined") return;
      setIsDesktopTabs(window.innerWidth >= DESKTOP_TAB_BREAKPOINT);
    };

    evaluateDesktopTabs();
    window.addEventListener("resize", evaluateDesktopTabs);

    return () => window.removeEventListener("resize", evaluateDesktopTabs);
  }, []);

  const goToNextTab = () => {
    if (isLastTab) return;
    setActiveTab(STORE_FORM_TABS[activeTabIndex + 1].id);
  };

  const goToPreviousTab = () => {
    if (isFirstTab) return;
    setActiveTab(STORE_FORM_TABS[activeTabIndex - 1].id);
  };

  const shouldRenderTabContent = (tabId) =>
    !isDesktopTabs || activeTab === tabId;

  const getTabFromErrorField = (fieldId) =>
    ERROR_FIELD_TAB_MAP[fieldId] || STORE_FORM_TABS[0].id;

  const createEmptyFieldErrors = () => ({
    name: "",
    description: "",
    logo: "",
    contactEmail: "",
    contactPhone: "",
    address: "",
    businessDays: "",
    whatsapp: "",
  });

  const validateCurrentTab = (tabId = activeTab) => {
    const tabErrors = createEmptyFieldErrors();
    let firstErrorField = null;

    if (tabId === "info_tags") {
      if (!storeData.name?.trim()) {
        tabErrors.name = "El nombre de la tienda es obligatorio";
        if (!firstErrorField) firstErrorField = "name";
      }

      if (!storeData.description?.trim()) {
        tabErrors.description = "La descripción es obligatoria";
        if (!firstErrorField) firstErrorField = "description";
      }
    }

    if (tabId === "schedule_location") {
      const selectedDays = businessDaysHook.businessDays.filter(
        (day) => day.selected,
      );
      if (selectedDays.length === 0) {
        tabErrors.businessDays =
          "Debes seleccionar al menos un día de apertura";
        if (!firstErrorField) firstErrorField = "business-days-section";
      }

      if (
        storeData.location?.enabled &&
        !storeData.location.address?.trim() &&
        !addressInput?.trim()
      ) {
        tabErrors.address =
          "La dirección es obligatoria cuando la ubicación está habilitada";
        if (!firstErrorField) firstErrorField = "address-input";
      }
    }

    if (tabId === "contact_social") {
      if (!storeData.contactEmail?.trim()) {
        tabErrors.contactEmail = "El email de contacto es obligatorio";
        if (!firstErrorField) firstErrorField = "contactEmail";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.contactEmail)) {
        tabErrors.contactEmail = "El email no es válido";
        if (!firstErrorField) firstErrorField = "contactEmail";
      }

      if (!storeData.contactPhone?.trim()) {
        tabErrors.contactPhone = "El teléfono de contacto es obligatorio";
        if (!firstErrorField) firstErrorField = "contactPhone";
      }

      if (!storeData.socialMedia?.whatsapp?.trim()) {
        tabErrors.whatsapp = "El número de WhatsApp es obligatorio";
        if (!firstErrorField) firstErrorField = "whatsapp";
      } else {
        const whatsappValidation = validateAndFormatWhatsApp(
          storeData.socialMedia.whatsapp,
        );
        if (!whatsappValidation.valid) {
          tabErrors.whatsapp =
            whatsappValidation.error || "Formato de WhatsApp inválido";
          if (!firstErrorField) firstErrorField = "whatsapp";
        }
      }
    }

    setFieldErrors(tabErrors);

    if (firstErrorField) {
      scrollToField(firstErrorField);
      return { isValid: false, firstErrorField };
    }

    return { isValid: true, firstErrorField: null };
  };

  const handleNextTab = () => {
    if (isLastTab) return;

    const validation = validateCurrentTab(activeTab);
    if (!validation.isValid) return;

    goToNextTab();
  };

  const handleTabClick = (targetTabId) => {
    const targetIndex = STORE_FORM_TABS.findIndex(
      (tab) => tab.id === targetTabId,
    );
    const currentIndex = STORE_FORM_TABS.findIndex(
      (tab) => tab.id === activeTab,
    );

    // Siempre permitir volver a tabs anteriores.
    if (targetIndex <= currentIndex) {
      setActiveTab(targetTabId);
      return;
    }

    // Para avanzar, validar el tab actual primero.
    const validation = validateCurrentTab(activeTab);
    if (!validation.isValid) return;

    setActiveTab(targetTabId);
  };

  const desktopFlatPanelStyle = isDesktopTabs
    ? {
        background: "transparent",
        border: "none",
        boxShadow: "none",
        padding: 0,
        margin: 0,
      }
    : undefined;

  const desktopUnifiedInfoTagsStyle = isDesktopTabs
    ? {
        background: "var(--card-bg, #1e1e1e)",
        border: "1px solid var(--border-color, rgba(255, 255, 255, 0.12))",
        borderRadius: "14px",
        margin: "0",
        padding: "30px 34px",
        opacity: 1,
        backdropFilter: "none",
        WebkitBackdropFilter: "none",
      }
    : undefined;

  const desktopUnifiedTabStyle = desktopUnifiedInfoTagsStyle;

  const desktopUnifiedSchedulePanelStyle = isDesktopTabs
    ? {
        ...desktopFlatPanelStyle,
        ...desktopUnifiedTabStyle,
      }
    : undefined;

  const renderTabPanels = () => (
    <>
      {shouldRenderTabContent("info_tags") && (
        <div
          id="create-store-tab-panel-info_tags"
          className="create-store-tab-panel create-store-info-tags-flat is-active"
          style={desktopFlatPanelStyle}
          role="tabpanel"
        >
          <div
            className="create-store-info-tags-unified"
            style={desktopUnifiedInfoTagsStyle}
          >
            <BasicInfoSection
              storeData={storeData}
              handleChange={handleChange}
              fieldErrors={fieldErrors}
              flat
            />
            <TagSystem {...tagsHook} flat />
          </div>
        </div>
      )}

      {shouldRenderTabContent("schedule_location") && (
        <div
          id="create-store-tab-panel-schedule_location"
          className="create-store-tab-panel is-active"
          style={desktopUnifiedSchedulePanelStyle}
          role="tabpanel"
        >
          <BusinessDaysSection
            {...businessDaysHook}
            fieldErrors={fieldErrors}
            flat
            unified
          />
          <LocationSection
            flat
            unified
            storeData={storeData}
            addressInput={addressInput}
            setAddressInput={setAddressInput}
            toggleLocation={toggleLocation}
            searchLocation={searchLocation}
            locationCandidates={locationSearch.candidates}
            isSearchingLocation={locationSearch.isSearching}
            locationSearchError={locationSearch.error}
            selectLocationCandidate={selectLocationCandidate}
            clearLocationCandidates={locationSearch.clearCandidates}
            showLocationCandidates={showLocationCandidates}
            onToggleLocationCandidates={() =>
              setShowLocationCandidates((prev) => !prev)
            }
            fieldErrors={fieldErrors}
          />
        </div>
      )}

      {shouldRenderTabContent("contact_social") && (
        <div
          id="create-store-tab-panel-contact_social"
          className="create-store-tab-panel is-active"
          style={desktopFlatPanelStyle}
          role="tabpanel"
        >
          <div
            className="create-store-tab-unified"
            style={desktopUnifiedTabStyle}
          >
            <ContactInfoSection
              flat
              unified
              storeData={storeData}
              handleChange={handleChange}
              fieldErrors={fieldErrors}
            />
            <SocialMediaInputs
              flat
              unified
              storeData={storeData}
              handleSocialMediaChange={handleSocialMediaChange}
              fieldErrors={fieldErrors}
            />
          </div>
        </div>
      )}

      {shouldRenderTabContent("logo") && (
        <div
          id="create-store-tab-panel-logo"
          className="create-store-tab-panel is-active"
          style={
            isDesktopTabs
              ? { ...desktopFlatPanelStyle, ...desktopUnifiedTabStyle }
              : desktopFlatPanelStyle
          }
          role="tabpanel"
        >
          <ImageUpload
            flat
            unified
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
        </div>
      )}
    </>
  );

  // ============ Funciones del componente ============

  const toggleLocation = () => {
    setStoreData((prev) => ({
      ...prev,
      location: { ...prev.location, enabled: !prev.location.enabled },
    }));
  };

  const selectLocationCandidate = (candidate) => {
    setStoreData((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        address: candidate.displayName || addressInput,
        coordinates: {
          lat: candidate.lat,
          lon: candidate.lon,
          label: candidate.displayName || addressInput,
        },
      },
    }));
    if (candidate.displayName) {
      setAddressInput(candidate.displayName);
    }
    locationSearch.clearCandidates();
    setShowLocationCandidates(false);
  };

  const searchLocation = async () => {
    const query = addressInput.trim();
    if (!query) {
      submission.toast?.warning(
        "Por favor ingresa una dirección para buscar",
        5000,
      );
      return;
    }

    setStoreData((prev) => ({
      ...prev,
      location: { ...prev.location, address: query, coordinates: null },
    }));

    const results = await locationSearch.searchAddress(query);
    if (results.length === 0) {
      setShowLocationCandidates(false);
      return;
    }

    selectLocationCandidate(results[0]);
    setShowLocationCandidates(results.length > 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (fileUploadHook.uploading) {
      setActiveTab("logo");
      submission.toast?.warning(
        "Espera a que termine la subida del logo antes de crear la tienda.",
        5000,
      );
      return;
    }

    // Asegurar que la dirección se guarde
    if (storeData.location?.enabled && addressInput.trim()) {
      setStoreData((prev) => ({
        ...prev,
        location: { ...prev.location, address: addressInput },
      }));
    }

    const validation = validateForm();
    if (!validation.isValid) {
      if (isDesktopTabs && validation.firstErrorField) {
        const targetTab = getTabFromErrorField(validation.firstErrorField);
        setActiveTab(targetTab);
        setTimeout(() => scrollToField(validation.firstErrorField), 70);
      }
      return;
    }

    // Verificar si son datos de ejemplo
    if (submission.isExampleData(storeData, tagsHook, businessDaysHook)) {
      modals.setShowSecurityModal(true);
      return;
    }

    setLoading(true);
    submission.handleSubmit(
      storeData,
      tagsHook,
      businessDaysHook,
      fileUploadHook,
      setLoading,
      isEditMode,
    );
  };

  const handleReplaceStore = () => {
    modals.setShowReplaceModal(false);
    submission.replaceStore(
      storeData,
      tagsHook,
      businessDaysHook,
      fileUploadHook,
      setLoading,
    );
  };

  // Handlers de modales
  const handleGoToDashboard = () => {
    modals.closeAllModals();
    navigate("/dashboard");
  };

  const handleAddProducts = () => {
    modals.closeAllModals();
    navigate("/dashboard?openCreateProduct=true");
  };

  const handleClearAndContinue = () => {
    clearForm();
    modals.setShowSecurityModal(false);
  };

  // Estilos de fondo
  const backgroundStyle = isMounted
    ? {
        minHeight: "100vh",
        backgroundImage: isDark
          ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)`
          : `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.9)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
        position: "relative",
        transition: "background-image 0.5s ease-in-out",
      }
    : {
        minHeight: "100vh",
        position: "relative",
      };

  // Layout base: limita ancho de secciones de forma consistente en desktop
  const containerStyle = {
    width: "100%",
    maxWidth: isDesktopTabs ? "1320px" : "100%",
    margin: isDesktopTabs ? "0 auto" : "0",
    padding: isDesktopTabs ? "14px 16px" : "0",
    boxSizing: "border-box",
  };

  const headerStyle = {
    width: isDesktopTabs ? "calc(100% - 104px)" : "100%",
    maxWidth: isDesktopTabs ? "calc(100% - 104px)" : "100%",
    margin: isDesktopTabs ? "0 0 14px 104px" : "0 0 14px 0",
    boxSizing: "border-box",
  };

  const formStyle = {
    width: "100%",
    maxWidth: isDesktopTabs ? "100%" : "100%",
    margin: isDesktopTabs ? "0 auto" : "0",
  };

  const desktopTabsLayoutStyle = isDesktopTabs
    ? {
        position: "relative",
        display: "grid",
        gridTemplateColumns: "86px minmax(0, 1fr)",
        columnGap: "18px",
        alignItems: "start",
      }
    : undefined;

  const desktopTabsAsideStyle = isDesktopTabs
    ? {
        padding: "0",
        borderRadius: "0",
        border: "none",
        background: "transparent",
        position: "sticky",
        left: "auto",
        top: "8px",
        width: "86px",
        zIndex: 40,
        boxShadow: "none",
        alignSelf: "start",
        transform: "none",
      }
    : undefined;

  const desktopTabsListStyle = isDesktopTabs
    ? {
        display: "flex",
        flexDirection: "column",
        gap: "32px",
      }
    : undefined;

  const desktopTabButtonStyle = isDesktopTabs
    ? {
        appearance: "none",
        WebkitAppearance: "none",
        width: "100%",
        textAlign: "center",
        border: "none",
        background: "transparent",
        color: "var(--text-secondary, #4b5563)",
        borderRadius: "0",
        padding: "0",
        minHeight: "82px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "0",
        cursor: "pointer",
      }
    : undefined;

  const desktopTabButtonActiveStyle = isDesktopTabs
    ? {
        background: "transparent",
        borderColor: "transparent",
        color: "var(--text-primary, #1f1f1f)",
      }
    : undefined;

  const desktopTabsMainStyle = isDesktopTabs
    ? {
        minWidth: 0,
        width: "100%",
        maxWidth: "100%",
        paddingLeft: "0",
        paddingRight: "0",
        margin: "0",
        boxSizing: "border-box",
        overflow: "hidden",
      }
    : undefined;

  const getIconRingStyle = (stepIndex) => {
    if (!isDesktopTabs) return undefined;

    const isCurrent = stepIndex === activeTabIndex;

    return {
      width: "64px",
      height: "64px",
      borderRadius: "50%",
      position: "relative",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      boxShadow: isCurrent ? "0 0 0 2px rgba(245, 196, 0, 0.2)" : "none",
      transform: "rotate(0deg)",
      transition: "box-shadow 0.2s ease",
    };
  };

  const getSegmentStrokeColor = (stepIndex, segmentIndex) => {
    const hasReachedStep = stepIndex <= activeTabIndex;
    const filledSegments = hasReachedStep ? stepIndex + 1 : 0;

    if (segmentIndex < filledSegments) return "var(--color-primary, #f5c400)";
    return "rgba(148, 163, 184, 0.45)";
  };

  const getIconCoreStyle = (stepIndex) => {
    if (!isDesktopTabs) return undefined;

    const isCompleted = stepIndex < activeTabIndex;
    const isCurrent = stepIndex === activeTabIndex;

    return {
      width: "46px",
      height: "46px",
      borderRadius: "50%",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      background:
        "color-mix(in srgb, var(--bg-secondary, #111827) 92%, #000000)",
      color:
        isCompleted || isCurrent
          ? "var(--color-primary, #f5c400)"
          : "var(--text-secondary, #9ca3af)",
    };
  };

  return (
    <div
      className="create-store-page-background"
      style={backgroundStyle}
      suppressHydrationWarning
    >
      <div className="create-store-container" style={containerStyle}>
        <div className="create-store-header" style={headerStyle}>
          <div className="create-store-header-controls">
            <button
              className="create-store-back-btn"
              onClick={() => {
                // Si no estamos en modo edición ni hay tienda inicial, ir al home en lugar de usar el historial
                if (!isEditMode && !normalizedInitialData?.storeId) {
                  navigate("/");
                } else {
                  window.history.back();
                }
              }}
              aria-label="Volver"
            >
              ←
            </button>

            <div className="create-store-theme-toggle">
              <ThemeToggleButton isDark={isDark} toggleTheme={toggleTheme} />
            </div>
          </div>

          <h1>{isEditMode ? "Editar Tienda" : "Crea tu Tienda Virtual"}</h1>
          <p>
            {isEditMode
              ? "Actualiza la información de tu tienda"
              : "Comparte tus productos con el mundo en nuestro centro comercial virtual"}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="create-store-form"
          style={formStyle}
        >
          {isDesktopTabs ? (
            <div
              className="create-store-tabs-layout"
              style={desktopTabsLayoutStyle}
            >
              <aside
                className="create-store-tabs-desktop"
                style={desktopTabsAsideStyle}
                role="tablist"
                aria-label="Secciones del formulario crear tienda"
              >
                <div
                  className="create-store-tabs-list"
                  style={desktopTabsListStyle}
                >
                  {STORE_FORM_TABS.map((tab, index) => (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      title={tab.label}
                      aria-label={tab.label}
                      aria-selected={activeTab === tab.id}
                      aria-controls={`create-store-tab-panel-${tab.id}`}
                      className={`create-store-tab-btn ${activeTab === tab.id ? "is-active" : ""}`}
                      style={
                        activeTab === tab.id
                          ? {
                              ...desktopTabButtonStyle,
                              ...desktopTabButtonActiveStyle,
                            }
                          : desktopTabButtonStyle
                      }
                      onClick={() => handleTabClick(tab.id)}
                    >
                      <span style={getIconRingStyle(index)}>
                        <svg
                          width="64"
                          height="64"
                          viewBox="0 0 36 36"
                          style={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none",
                          }}
                          aria-hidden="true"
                        >
                          {[0, 1, 2, 3].map((segmentIndex) => (
                            <circle
                              key={`${tab.id}-segment-${segmentIndex}`}
                              cx="18"
                              cy="18"
                              r="15.5"
                              fill="none"
                              stroke={getSegmentStrokeColor(
                                index,
                                segmentIndex,
                              )}
                              strokeWidth="2.8"
                              strokeLinecap="round"
                              strokeDasharray="14.8 100"
                              transform={`rotate(${segmentIndex * 90} 18 18)`}
                            />
                          ))}
                        </svg>
                        <span style={getIconCoreStyle(index)}>
                          <tab.icon size={29} stroke={1.9} />
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              </aside>

              <div
                className="create-store-tabs-main"
                style={desktopTabsMainStyle}
              >
                <div className="create-store-tabs-scrollarea">
                  {renderTabPanels()}
                </div>

                <div className="create-store-tabs-actions">
                  <button
                    type="button"
                    className="btn-secondary create-store-tab-nav-btn"
                    onClick={() => navigate("/")}
                    disabled={loading}
                  >
                    Cancelar
                  </button>
                  <button
                    type={isLastTab ? "submit" : "button"}
                    className="btn-primary create-store-tab-nav-btn"
                    disabled={isSubmitDisabled}
                    onClick={!isLastTab ? handleNextTab : undefined}
                  >
                    {fileUploadHook.uploading
                      ? "Subiendo logo..."
                      : loading
                        ? isEditMode
                          ? "Actualizando..."
                          : "Creando..."
                        : isLastTab
                          ? isEditMode
                            ? "Actualizar Tienda"
                            : "Crear Mi Tienda"
                          : "Siguiente"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            renderTabPanels()
          )}

          {!isDesktopTabs && (
            <div className="form-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => navigate("/")}
                disabled={loading}
              >
                <IconX size={18} style={{ marginRight: "8px" }} />
                Cancelar
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={
                  isSubmitDisabled ||
                  !storeData.name ||
                  !storeData.description ||
                  !storeData.contactEmail
                }
              >
                {isSubmitDisabled ? (
                  <>
                    <span className="spinner"></span>
                    {fileUploadHook.uploading
                      ? "Subiendo logo..."
                      : isEditMode
                        ? "Actualizando..."
                        : "Creando..."}
                  </>
                ) : (
                  <>
                    <IconCheck size={18} style={{ marginRight: "8px" }} />
                    {isEditMode ? "Actualizar Tienda" : "Crear Mi Tienda"}
                  </>
                )}
              </button>
            </div>
          )}
        </form>

        {/* Modales */}
        <ConfirmModal
          isOpen={modals.showSuccessModal}
          onClose={modals.closeSuccessModal}
          title="¡Tienda Creada con Éxito! 🎉"
          message={`Tu tienda "${storeData.name || ""}" ha sido creada exitosamente.`}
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
          message={`Ya existe una tienda con el nombre "${storeData.name || ""}". Por favor, cambia el nombre.`}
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
          onConfirm={() => {
            modals.closeLimitModal();
            navigate("/dashboard");
          }}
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
