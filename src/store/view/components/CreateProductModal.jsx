"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Select from "react-select";
import { IconTag } from "@tabler/icons-react";
import { TagCreator } from "@/features/store/view/pages/components/TagCreator";
import SecurityModal from "@/features/store/view/pages/components/modals/SecurityModal";
import SuccessModal from "@/features/store/view/pages/components/modals/SuccessModal";
import ProfessionalModal from "@/shared/components/Modal/ProfessionalModal";
import ClearFormModal from "@/features/store/view/pages/components/modals/ClearFormModal";
import ErrorModal from "@/features/store/view/pages/components/modals/ErrorModal";
import { resolveImageUrl } from "@/shared/utils/imageProxy";

import { CreateProductModalContainer } from "./createProductModal/CreateProductModalContainer";
import { useTheme } from "@/shared/context/ThemeContext";
import { useProductForm } from "@/features/store/viewmodel/useProductForm";
import {
  helpTexts,
  productCategories,
  labels,
  placeholders,
  productConfig,
  productStatusOptions,
} from "@/shared/data/CreateProduct/productData";

export function CreateProductModal({
  isOpen,
  onClose,
  onProductCreated,
  editMode = false,
  initialProduct = null,
}) {
  const { isDark } = useTheme();
  const menuPortalTarget = typeof window !== "undefined" ? document.body : null;

  // Estilos personalizados para react-select
  const getSelectStyles = (hasError = false) => ({
    control: (base, state) => ({
      ...base,
      backgroundColor: isDark ? "#1f2937" : "#ffffff",
      borderColor: hasError
        ? "#ef4444"
        : state.isFocused
          ? "#3b82f6"
          : isDark
            ? "#374151"
            : "#e5e7eb",
      borderWidth: "2px",
      borderRadius: "10px",
      padding: "4px 8px",
      boxShadow: state.isFocused
        ? "0 0 0 3px rgba(59, 130, 246, 0.1)"
        : hasError
          ? "0 0 0 3px rgba(239, 68, 68, 0.15)"
          : "none",
      "&:hover": {
        borderColor: hasError ? "#ef4444" : "#3b82f6",
      },
      minHeight: "48px",
      cursor: "pointer",
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: isDark ? "#1f2937" : "#ffffff",
      borderRadius: "10px",
      border: `2px solid ${isDark ? "#374151" : "#e5e7eb"}`,
      boxShadow:
        "0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      overflow: "hidden",
      zIndex: 9999,
    }),
    menuPortal: (base) => ({
      ...base,
      zIndex: 10050,
    }),
    menuList: (base) => ({
      ...base,
      padding: "8px",
      maxHeight: "240px",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#3b82f6"
        : state.isFocused
          ? isDark
            ? "#374151"
            : "#f3f4f6"
          : "transparent",
      color: state.isSelected ? "#ffffff" : isDark ? "#f9fafb" : "#1f2937",
      padding: "12px 16px",
      cursor: "pointer",
      borderRadius: "6px",
      fontWeight: state.isSelected ? "600" : "500",
      transition: "all 0.2s ease",
      "&:active": {
        backgroundColor: "#3b82f6",
      },
    }),
    singleValue: (base) => ({
      ...base,
      color: isDark ? "#f9fafb" : "#1f2937",
      fontWeight: "500",
    }),
    placeholder: (base) => ({
      ...base,
      color: isDark ? "#9ca3af" : "#6b7280",
    }),
    input: (base) => ({
      ...base,
      color: isDark ? "#f9fafb" : "#1f2937",
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      color: isDark ? "#9ca3af" : "#6b7280",
      transition: "transform 0.2s ease",
      transform: state.selectProps.menuIsOpen
        ? "rotate(180deg)"
        : "rotate(0deg)",
      "&:hover": {
        color: "#3b82f6",
      },
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
  });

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
    LIMITS,
  } = useProductForm(editMode ? initialProduct : null);

  const cancelSubmit = useCallback(() => {
    if (typeof cancelSubmitRaw === "function") {
      cancelSubmitRaw();
    }
  }, [cancelSubmitRaw]);

  const [activeHint, setActiveHint] = useState(null);
  const [showGuides, setShowGuides] = useState(true);
  const [isGuideSwitchPulsing, setIsGuideSwitchPulsing] = useState(false);
  const [showGuideHint, setShowGuideHint] = useState(false);
  const [showImageWarning, setShowImageWarning] = useState(false);
  const [imageWarningMessage, setImageWarningMessage] = useState("");
  const [isMobileGuides, setIsMobileGuides] = useState(false);
  const [infoPanelPosition, setInfoPanelPosition] = useState(null);
  const guideHintTimeoutRef = useRef(null);
  const infoButtonRefs = useRef({});

  useEffect(() => {
    if (editMode) {
      console.log("🔧 [Modal] Modo edición activado");
      console.log("📦 [Modal] initialProduct:", initialProduct);
      console.log("🖼️ [Modal] imagePreviews actual:", imagePreviews);
    }
  }, [editMode, initialProduct]);

  // Log cuando cambian las imágenes
  useEffect(() => {
    console.log("📸 [Modal] imagePreviews actualizado:", imagePreviews);
    console.log(
      "📸 [Modal] Tipos:",
      imagePreviews?.map((img) => typeof img),
    );
  }, [imagePreviews]);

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
      return () => {
        stopGuideHint();
      };
    }
    stopGuideHint();
    return undefined;
  }, [isOpen, triggerGuideHint, stopGuideHint]);

  useEffect(
    () => () => {
      stopGuideHint();
    },
    [stopGuideHint],
  );

  useEffect(() => {
    const evaluateMobileGuides = () => {
      if (typeof window === "undefined") return;
      setIsMobileGuides(window.innerWidth <= 768);
    };

    evaluateMobileGuides();
    window.addEventListener("resize", evaluateMobileGuides);

    return () => window.removeEventListener("resize", evaluateMobileGuides);
  }, []);

  const fieldGuides = {
    nombre_producto: {
      text: "Define un nombre claro y atractivo (3-100 caracteres) que ayude a los clientes a identificar tu producto al instante.",
      example: "Ejemplo: “Camiseta Unisex Algodón Premium”",
    },
    descripcion: {
      text: "Incluye materiales, beneficios y usos principales. Una descripción completa incrementa la confianza del comprador.",
      example:
        "Ejemplo: “Tela 100% algodón, costuras reforzadas y ajuste relajado ideal para uso diario.”",
    },
    categoria: {
      text: "Selecciona la categoría donde quieres que el producto aparezca dentro del catálogo general.",
      example: "Ejemplo: Ropa > Camisetas",
    },
    estado: {
      text: helpTexts.estado,
      example: "Ejemplo: “Publicado” si ya está disponible en la tienda.",
    },
    precio_base: {
      text: "Precio final en pesos colombianos. Evita símbolos adicionales y usa hasta 12 dígitos.",
      example: "Ejemplo: 89900",
    },
    cantidad: {
      text: "Indica cuántas unidades tienes disponibles en inventario. Usa solo números enteros.",
      example: "Ejemplo: 25",
    },
    images: {
      text: "Sube hasta 5 imágenes (JPG, PNG o WebP) menores a 5MB. Usa fondos limpios y muestra diferentes ángulos.",
      example: "Ejemplo: Foto frontal, lateral y detalle del producto.",
    },
    simpleTags: {
      text: helpTexts.simpleTags,
      example: "Ejemplo: “🇨🇴 Hecho a mano en Colombia”",
    },
    customDetails: {
      text: helpTexts.customDetails,
      example: "Ejemplo: “Material: Algodón peinado 180 g/m²”",
    },
    detailTitle: {
      text: "Utiliza títulos cortos (máx. 50 caracteres) para cada característica destacada del producto.",
      example: "Ejemplo: “Garantía” o “Material principal”",
    },
    detailDescription: {
      text: "Describe con más detalle cada característica (máx. 500 caracteres) para resolver dudas frecuentes.",
      example: "Ejemplo: “Garantía de 6 meses por defectos de fabricación.”",
    },
  };

  const fieldGuideTitles = {
    nombre_producto: "Nombre del producto",
    descripcion: "Descripción",
    categoria: "Categoría",
    estado: "Estado del producto",
    precio_base: "Precio (COP)",
    cantidad: "Cantidad en stock",
    images: "Galería del producto",
    simpleTags: "Etiquetas informativas",
    customDetails: "Características del producto",
    detailTitle: "Título de característica",
    detailDescription: "Detalle de característica",
  };

  const toggleHint = (fieldKey, e) => {
    if (!showGuides) return;

    if (e?.currentTarget && !isMobileGuides) {
      const rect = e.currentTarget.getBoundingClientRect();
      setInfoPanelPosition({
        top: rect.top,
        left: rect.right + 12,
        buttonRect: rect,
      });
    } else {
      setInfoPanelPosition(null);
    }

    setActiveHint((prev) => (prev === fieldKey ? null : fieldKey));
  };

  const renderInfoButton = (fieldKey, ariaLabel) => {
    if (!showGuides || !fieldGuides[fieldKey]) return null;
    return (
      <button
        type="button"
        className="info-badge"
        aria-label={ariaLabel}
        aria-expanded={activeHint === fieldKey}
        onClick={(e) => toggleHint(fieldKey, e)}
        ref={(el) => {
          if (el) infoButtonRefs.current[fieldKey] = el;
        }}
      >
        <span>?</span>
      </button>
    );
  };

  const renderInfoPanel = (isInlineMobile = false) => {
    if (!showGuides || !activeHint || !fieldGuides[activeHint]) return null;
    const guide = fieldGuides[activeHint];
    const panelTitle = fieldGuideTitles[activeHint] || "Información del campo";

    // En móvil: panel centrado. En desktop con posición: al lado del botón.
    const isMobilePositioned = isMobileGuides && !infoPanelPosition;

    return (
      <aside
        className={`info-panel ${isInlineMobile ? "mobile-inline" : ""} ${isMobilePositioned ? "mobile-centered" : ""} ${infoPanelPosition && !isMobileGuides ? "positioned-panel" : ""}`}
        style={
          infoPanelPosition && !isMobileGuides
            ? {
                position: "fixed",
                top: `${infoPanelPosition.top}px`,
                left: `${infoPanelPosition.left}px`,
              }
            : {}
        }
        onClick={(e) => e.stopPropagation()}
      >
        <div className="info-panel-header">
          <div>
            <span className="info-panel-label">Guía interactiva</span>
            <h4>{panelTitle}</h4>
          </div>
          <button
            type="button"
            className="info-panel-close"
            aria-label="Cerrar ayuda"
            onClick={() => setActiveHint(null)}
          >
            ✕
          </button>
        </div>
        <p className="info-panel-text">{guide.text}</p>
        {guide.example && (
          <div className="info-panel-example">
            <span>Ejemplo</span>
            <p>{guide.example}</p>
          </div>
        )}
      </aside>
    );
  };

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

  const categoryOptions = (
    categories && categories.length > 0 ? categories : productCategories
  ).map((cat) => ({
    value: cat.nombre || cat.name,
    label: cat.nombre || cat.name,
  }));

  useEffect(() => {
    if (isOpen) {
      // Bloquear scroll del body cuando el modal está abierto
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  // Cerrar modal con tecla Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === "Escape" && isOpen) {
        cancelSubmit();
        clearForm();
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose, clearForm, cancelSubmit]);

  const handleModalClose = useCallback(() => {
    cancelSubmit();
    onClose();
  }, [cancelSubmit, onClose]);

  // Manejar cuando el producto se crea exitosamente
  useEffect(() => {
    if (showSuccessModal && onProductCreated) {
      onProductCreated();
      setShowSuccessModal(false);
      clearForm();
      onClose();
    }
  }, [
    showSuccessModal,
    onProductCreated,
    onClose,
    setShowSuccessModal,
    clearForm,
  ]);

  // Limpiar formulario cuando el modal se cierra
  useEffect(() => {
    if (!isOpen) {
      cancelSubmit();
    }

    if (!isOpen && !editMode) {
      clearForm();
    }
  }, [isOpen, editMode, clearForm, cancelSubmit]);

  if (!isOpen) return null;

  return (
    <div
      className={`create-product-modal-overlay ${isMobileGuides && activeHint ? "info-panel-open-mobile" : ""}`}
    >
      <div
        className="create-product-modal-wrapper"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="create-product-modal-container">
          {/* Header del Modal */}
          <div className="create-product-modal-header">
            <h2 className="create-product-modal-title">
              {editMode ? "Editar Producto" : "Crear Nuevo Producto"}
            </h2>
            <div className="modal-header-actions create-product-modal-header-actions">
              <div
                className={`guide-switch-container ${isGuideSwitchPulsing ? "pulse" : ""} ${showGuideHint ? "hint-visible" : ""}`}
              >
                {showGuideHint && (
                  <div className="guide-switch-tooltip">Guía interactiva</div>
                )}
                <button
                  type="button"
                  className={`guide-switch ${showGuides ? "active" : ""}`}
                  aria-label="Alternar guía interactiva"
                  aria-pressed={showGuides}
                  onClick={handleToggleGuides}
                >
                  <span className="guide-switch-handle" />
                </button>
              </div>
              <button
                onClick={handleModalClose}
                className="create-product-modal-close"
                aria-label="Cerrar modal"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Contenido del Modal */}
          <div className="create-product-modal-content">
            <form onSubmit={handleSubmit} className="create-product-form">
              {/* En móvil la guía se muestra como modal centrado */}
              {isMobileGuides && activeHint && renderInfoPanel()}

              {/* Información básica */}
              <div className="form-section">
                <div className="form-group info-wrapper">
                  <div className="form-label-with-info info-floating">
                    <label htmlFor="nombre_producto">
                      {labels.fields.nombre_producto}
                    </label>
                    {renderInfoButton(
                      "nombre_producto",
                      "Ayuda para el nombre del producto",
                    )}
                  </div>
                  <input
                    type="text"
                    id="nombre_producto"
                    name="nombre_producto"
                    value={productData.nombre_producto}
                    onChange={handleChange}
                    required
                    placeholder={placeholders.nombre_producto}
                    maxLength={productConfig.maxLength.nombre_producto}
                    className={fieldErrors.nombre_producto ? "input-error" : ""}
                  />
                  {fieldErrors.nombre_producto && (
                    <small className="error-text">
                      {fieldErrors.nombre_producto}
                    </small>
                  )}
                  {!fieldErrors.nombre_producto && (
                    <small className="form-help form-help-counter">
                      {productData.nombre_producto.length}/
                      {productConfig.maxLength.nombre_producto} caracteres
                    </small>
                  )}
                </div>

                <div className="form-group info-wrapper">
                  <div className="form-label-with-info info-floating">
                    <label htmlFor="descripcion">
                      {labels.fields.descripcion}
                    </label>
                    {renderInfoButton(
                      "descripcion",
                      "Ayuda para la descripción del producto",
                    )}
                  </div>
                  <textarea
                    id="descripcion"
                    name="descripcion"
                    value={productData.descripcion}
                    onChange={handleChange}
                    required
                    rows="4"
                    placeholder={placeholders.descripcion}
                    maxLength={productConfig.maxLength.descripcion}
                    className={fieldErrors.descripcion ? "input-error" : ""}
                  />
                  {fieldErrors.descripcion && (
                    <small className="error-text">
                      {fieldErrors.descripcion}
                    </small>
                  )}
                  {!fieldErrors.descripcion && (
                    <small className="form-help form-help-counter">
                      {productData.descripcion.length}/
                      {productConfig.maxLength.descripcion} caracteres (mín.{" "}
                      {LIMITS?.DESCRIPTION?.min || 10})
                    </small>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-group info-wrapper">
                    <div className="form-label-with-info info-floating">
                      <label htmlFor="categoria">
                        {labels.fields.categoria}
                      </label>
                      {renderInfoButton(
                        "categoria",
                        "Ayuda para la categoría del producto",
                      )}
                    </div>
                    <Select
                      id="categoria"
                      name="categoria_principal"
                      value={
                        categoryOptions.find(
                          (option) =>
                            option.value === productData.categoria_principal,
                        ) || null
                      }
                      onChange={(selectedOption) => {
                        handleChange({
                          target: {
                            name: "categoria_principal",
                            value: selectedOption?.value || "",
                          },
                        });

                        if (fieldErrors.categoria) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.categoria;
                            return next;
                          });
                        }
                      }}
                      options={categoryOptions}
                      placeholder="Seleccionar categoría"
                      styles={getSelectStyles(Boolean(fieldErrors.categoria))}
                      isSearchable
                      isClearable
                      menuPortalTarget={menuPortalTarget}
                      menuPosition="fixed"
                      menuPlacement="auto"
                    />
                    {fieldErrors.categoria && (
                      <small className="error-text">
                        {fieldErrors.categoria}
                      </small>
                    )}
                  </div>

                  <div className="form-group info-wrapper">
                    <div className="form-label-with-info info-floating">
                      <label htmlFor="estado">{labels.fields.estado}</label>
                      {renderInfoButton(
                        "estado",
                        "Ayuda para el estado del producto",
                      )}
                    </div>
                    <Select
                      id="estado"
                      name="estado"
                      value={
                        productStatusOptions.find(
                          (status) => status.value === productData.estado,
                        )
                          ? {
                              value: productData.estado,
                              label: productStatusOptions.find(
                                (s) => s.value === productData.estado,
                              )?.label,
                            }
                          : null
                      }
                      onChange={(selectedOption) => {
                        handleChange({
                          target: {
                            name: "estado",
                            value: selectedOption?.value || "",
                          },
                        });

                        if (fieldErrors.estado) {
                          setFieldErrors((prev) => {
                            const next = { ...prev };
                            delete next.estado;
                            return next;
                          });
                        }
                      }}
                      options={productStatusOptions.map((status) => ({
                        value: status.value,
                        label: status.label,
                      }))}
                      styles={getSelectStyles(Boolean(fieldErrors.estado))}
                      isSearchable
                      isClearable
                      menuPortalTarget={menuPortalTarget}
                      menuPosition="fixed"
                      menuPlacement="auto"
                    />
                    {fieldErrors.estado && (
                      <small className="error-text">{fieldErrors.estado}</small>
                    )}
                  </div>
                </div>
              </div>

              {/* Precios y Stock */}
              <div className="form-section">
                <div className="form-row">
                  <div className="form-group info-wrapper">
                    <div className="form-label-with-info info-floating">
                      <label htmlFor="precio_base">
                        {labels.fields.precio_base}
                      </label>
                      {renderInfoButton(
                        "precio_base",
                        "Ayuda para el precio base",
                      )}
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      id="precio_base"
                      name="precio_base"
                      value={productData.precio_base}
                      onChange={handleChange}
                      required
                      placeholder={placeholders.precio_base}
                      maxLength={LIMITS?.PRICE?.maxDigits || 12}
                      className={fieldErrors.precio_base ? "input-error" : ""}
                    />
                    {fieldErrors.precio_base && (
                      <small className="error-text">
                        {fieldErrors.precio_base}
                      </small>
                    )}
                    {!fieldErrors.precio_base && (
                      <small className="form-help">
                        {productData.precio_base
                          ? `$${parseInt(productData.precio_base || "0", 10).toLocaleString("es-CO")} COP`
                          : "Ingresa el precio base"}
                        {` • Máx. ${LIMITS?.PRICE?.maxDigits || 12} dígitos`}
                      </small>
                    )}
                  </div>

                  <div className="form-group info-wrapper">
                    <div className="form-label-with-info info-floating">
                      <label htmlFor="cantidad">{labels.fields.cantidad}</label>
                      {renderInfoButton(
                        "cantidad",
                        "Ayuda para la cantidad en stock",
                      )}
                    </div>
                    <input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      id="cantidad"
                      name="cantidad"
                      value={productData.cantidad}
                      onChange={handleChange}
                      required
                      placeholder={placeholders.cantidad}
                      maxLength={LIMITS?.QUANTITY?.maxDigits || 12}
                      className={fieldErrors.cantidad ? "input-error" : ""}
                    />
                    {fieldErrors.cantidad && (
                      <small className="error-text">
                        {fieldErrors.cantidad}
                      </small>
                    )}
                    {!fieldErrors.cantidad && (
                      <small className="form-help">
                        {productData.cantidad
                          ? `${productData.cantidad} unidades`
                          : "Ingresa la cantidad en stock"}
                        {` • Máx. ${LIMITS?.QUANTITY?.maxDigits || 12} dígitos`}
                      </small>
                    )}
                  </div>
                </div>
              </div>

              {/* Imágenes */}
              <div className="form-section">
                <div className="form-group info-wrapper product-image-upload-group">
                  <div className="label-with-counter">
                    <div
                      className="form-label-with-info info-floating"
                      style={{ marginBottom: 0 }}
                    >
                      <label htmlFor="images" style={{ margin: 0 }}>
                        Subir Imágenes
                      </label>
                      {renderInfoButton(
                        "images",
                        "Ayuda para las imágenes del producto",
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: "14px",
                        fontWeight: "600",
                        color:
                          imagePreviews.length >= 5 ? "#ef4444" : "#10b981",
                        padding: "4px 12px",
                        borderRadius: "6px",
                        background:
                          imagePreviews.length >= 5
                            ? "rgba(239, 68, 68, 0.1)"
                            : "rgba(16, 185, 129, 0.1)",
                      }}
                    >
                      {imagePreviews.length}/5
                    </span>
                  </div>
                  <div className="product-image-upload-dropzone">
                    <input
                      type="file"
                      id="images"
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleImageUpload}
                      disabled={imagePreviews.length >= 5}
                      className="product-image-upload-input"
                    />
                    <div
                      className={`product-image-upload-box ${fieldErrors.images ? "has-error" : ""} ${imagePreviews.length >= 5 ? "is-disabled" : ""}`}
                      aria-hidden="true"
                    >
                      <div className="product-image-upload-content">
                        <span className="product-image-upload-button">
                          {imagePreviews.length >= 5
                            ? "Máximo alcanzado (5)"
                            : "Subir Imagen"}
                        </span>
                        <span className="product-image-upload-hint">
                          {imagePreviews.length >= 5
                            ? "Ya has subido el máximo de imágenes permitidas"
                            : "Formatos: JPG, PNG, WEBP • Máx. 5MB por imagen"}
                        </span>
                      </div>
                    </div>
                  </div>
                  {fieldErrors.images && (
                    <div className="image-validation-error-container">
                      <div className="image-validation-error-content">
                        {fieldErrors.images}
                      </div>
                    </div>
                  )}
                </div>

                {imagePreviews.length > 0 && (
                  <div className="image-previews">
                    {imagePreviews.map((preview, index) => {
                      // Ya viene con proxy URL desde useProductForm, pero por seguridad verificar
                      const imageUrl = resolveImageUrl(preview);

                      console.log(`🖼️ [Modal] Preview ${index}:`, imageUrl);
                      console.log(
                        `🔍 [Modal] Preview ${index} original:`,
                        preview,
                      );

                      return (
                        <div key={index} className="image-preview">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={`Preview ${index + 1}`}
                              onError={(e) => {
                                console.error(
                                  `❌ [Modal] Error cargando imagen ${index}:`,
                                  imageUrl,
                                );
                                e.target.style.display = "none";
                                const errorDiv = document.createElement("div");
                                errorDiv.className = "image-error-placeholder";
                                errorDiv.textContent = "⚠️ Error al cargar";
                                errorDiv.style.cssText =
                                  "display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; background: #f3f4f6; color: #6b7280; font-size: 14px;";
                                e.target.parentElement.appendChild(errorDiv);
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "100%",
                                height: "100%",
                                background: "#f3f4f6",
                                color: "#6b7280",
                                fontSize: "14px",
                              }}
                            >
                              ⚠️ URL inválida
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="remove-image-btn"
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Etiquetas Informativas */}
              <div className="form-section info-wrapper">
                <div className="info-inline-title info-floating">
                  <div className="info-inline-title-left">
                    <IconTag size={20} />
                    <span>Etiquetas informativas</span>
                  </div>
                  {renderInfoButton(
                    "simpleTags",
                    "Ayuda para las etiquetas informativas",
                  )}
                </div>

                {(showIconPicker || showColorPicker) && (
                  <div
                    className="popup-overlay"
                    onClick={() => {
                      setShowIconPicker(false);
                      setShowColorPicker(false);
                    }}
                    style={{
                      position: "fixed",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      backgroundColor: "rgba(0, 0, 0, 0.3)",
                      zIndex: 999,
                    }}
                  />
                )}

                <TagCreator
                  tagText={newSimpleTagContent}
                  setTagText={(value) => {
                    setNewSimpleTagContent(value);
                    // Limpiar error cuando el usuario escribe
                    if (fieldErrors.simpleTags && value.trim() !== "") {
                      const newErrors = { ...fieldErrors };
                      delete newErrors.simpleTags;
                      setFieldErrors(newErrors);
                    }
                  }}
                  tagIcon={tagIcon}
                  tagColor={newSimpleTagColor}
                  setTagColor={setNewSimpleTagColor}
                  showIconPicker={showIconPicker}
                  setShowIconPicker={setShowIconPicker}
                  showColorPicker={showColorPicker}
                  setShowColorPicker={setShowColorPicker}
                  searchIcon={searchIcon}
                  setSearchIcon={setSearchIcon}
                  iconPickerRef={iconPickerRef}
                  colorPickerRef={colorPickerRef}
                  selectIcon={selectIcon}
                  addTag={() => addSimpleTag(tagIcon)}
                />

                {fieldErrors.simpleTags && (
                  <small
                    className="error-text"
                    style={{ display: "block", marginTop: "8px" }}
                  >
                    {fieldErrors.simpleTags}
                  </small>
                )}

                <small
                  className="form-help form-help-counter"
                  style={{ marginTop: "8px", color: "#666", fontSize: "13px" }}
                >
                  {newSimpleTagContent.length}/{LIMITS?.TAGS?.contentMax || 100}{" "}
                  caracteres • Crea etiquetas informativas con iconos. Puedes
                  cambiar el color del icono.
                </small>

                {simpleTags.length > 0 && (
                  <div
                    className="tags-list"
                    style={{
                      marginTop: "16px",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "10px",
                    }}
                  >
                    {simpleTags.map((tag) => {
                      const IconComponent = tag.icon?.component;
                      return (
                        <div
                          key={tag.id}
                          className="tag-item"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "10px 14px",
                            background: isDark
                              ? "rgba(255, 255, 255, 0.08)"
                              : "rgba(0, 0, 0, 0.04)",
                            border: `1px solid ${isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(0, 0, 0, 0.08)"}`,
                            borderRadius: "8px",
                            fontSize: "14px",
                            fontWeight: "500",
                            color: isDark ? "#e5e7eb" : "#374151",
                            transition: "all 0.2s ease",
                            boxShadow: isDark
                              ? "0 2px 8px rgba(0, 0, 0, 0.3)"
                              : "0 2px 8px rgba(0, 0, 0, 0.06)",
                          }}
                        >
                          {IconComponent && (
                            <IconComponent
                              size={18}
                              color={tag.color}
                              strokeWidth={2}
                            />
                          )}
                          <span
                            style={{ lineHeight: "1", whiteSpace: "nowrap" }}
                          >
                            {tag.content}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeSimpleTag(tag.id)}
                            style={{
                              background: "none",
                              border: "none",
                              cursor: "pointer",
                              fontSize: "18px",
                              color: isDark ? "#9ca3af" : "#6b7280",
                              padding: "0 0 0 4px",
                              lineHeight: "1",
                              display: "flex",
                              alignItems: "center",
                              transition: "color 0.2s ease",
                            }}
                            onMouseEnter={(e) =>
                              (e.currentTarget.style.color = "#ef4444")
                            }
                            onMouseLeave={(e) =>
                              (e.currentTarget.style.color = isDark
                                ? "#9ca3af"
                                : "#6b7280")
                            }
                          >
                            ✕
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Detalles Personalizados */}
              <div className="form-section info-wrapper">
                <div className="form-section-title-row info-floating">
                  <h3 className="form-section-title-text">
                    Características del producto ({customDetails.length}/
                    {LIMITS?.DETAILS?.max || 15})
                  </h3>
                  {renderInfoButton(
                    "customDetails",
                    "Ayuda para las características del producto",
                  )}
                </div>

                {fieldErrors.customDetails && (
                  <small
                    className="error-text"
                    style={{ display: "block", marginBottom: "12px" }}
                  >
                    {fieldErrors.customDetails}
                  </small>
                )}

                <div className="detail-input-group">
                  <div className="detail-field info-wrapper">
                    <div className="form-label-with-info detail-inline-label info-floating">
                      <label htmlFor="detail_title_input">Título *</label>
                      {renderInfoButton(
                        "detailTitle",
                        "Ayuda para el título de la característica",
                      )}
                    </div>
                    <input
                      id="detail_title_input"
                      type="text"
                      value={newDetailTitle}
                      onChange={(e) => {
                        setNewDetailTitle(e.target.value);
                        if (fieldErrors.detailTitle) {
                          setFieldErrors((prev) => {
                            const newErrors = { ...prev };
                            delete newErrors.detailTitle;
                            return newErrors;
                          });
                        }
                      }}
                      placeholder="Título de la característica"
                      maxLength={LIMITS?.DETAILS?.titleMax || 50}
                      className={fieldErrors.detailTitle ? "input-error" : ""}
                    />
                    {fieldErrors.detailTitle && (
                      <small className="error-text">
                        {fieldErrors.detailTitle}
                      </small>
                    )}
                    {!fieldErrors.detailTitle && (
                      <small className="form-help form-help-counter">
                        {`${newDetailTitle.length}/${LIMITS?.DETAILS?.titleMax || 50} caracteres`}
                      </small>
                    )}
                  </div>
                  <div className="detail-field info-wrapper">
                    <div className="form-label-with-info detail-inline-label info-floating">
                      <label htmlFor="detail_description_input">
                        Descripción *
                      </label>
                      {renderInfoButton(
                        "detailDescription",
                        "Ayuda para la descripción de la característica",
                      )}
                    </div>
                    <textarea
                      id="detail_description_input"
                      value={newDetailDescription}
                      onChange={(e) => {
                        setNewDetailDescription(e.target.value);
                        if (fieldErrors.detailDescription) {
                          setFieldErrors((prev) => {
                            const newErrors = { ...prev };
                            delete newErrors.detailDescription;
                            return newErrors;
                          });
                        }
                      }}
                      placeholder="Descripción de la característica"
                      rows="2"
                      maxLength={LIMITS?.DETAILS?.descMax || 500}
                      className={
                        fieldErrors.detailDescription ? "input-error" : ""
                      }
                    />
                    {fieldErrors.detailDescription && (
                      <small className="error-text">
                        {fieldErrors.detailDescription}
                      </small>
                    )}
                    {!fieldErrors.detailDescription && (
                      <small className="form-help form-help-counter">
                        {`${newDetailDescription.length}/${LIMITS?.DETAILS?.descMax || 500} caracteres`}
                      </small>
                    )}
                  </div>
                  <button type="button" onClick={addCustomDetail}>
                    Agregar Característica
                  </button>
                </div>

                {customDetails.length > 0 && (
                  <div className="details-grid">
                    {customDetails.map((detail) => {
                      const isLongText =
                        (detail.description || "").length > 100;
                      return (
                        <article key={detail.id} className="detail-card">
                          <button
                            type="button"
                            className="detail-card-remove"
                            onClick={() => removeCustomDetail(detail.id)}
                            aria-label={`Eliminar característica ${detail.title || ""}`}
                          >
                            ✕
                          </button>
                          <div className="detail-card-content">
                            <h4>{detail.title || "Sin título"}</h4>
                            <p className="detail-card-description">
                              {detail.description ||
                                "Sin descripción disponible."}
                            </p>
                          </div>
                          {isLongText && (
                            <button
                              type="button"
                              className="detail-card-view-more"
                              onClick={() => {
                                setNewDetailTitle(detail.title || "");
                                setNewDetailDescription(
                                  detail.description || "",
                                );
                                document
                                  .querySelector(
                                    'input[placeholder="Título de la característica"]',
                                  )
                                  ?.focus();
                              }}
                            >
                              Ver más
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Botones de acción */}
              <div className="form-actions">
                {/* Botón invisible para equilibrio visual (móviles) */}
                <span className="btn-spacer" aria-hidden="true"></span>
                <button
                  type="button"
                  onClick={() => {
                    cancelSubmit();
                    clearForm();
                    onClose();
                  }}
                  className="btn-cancel"
                >
                  Cancelar
                </button>
                <button type="submit" disabled={loading} className="btn-submit">
                  {loading
                    ? editMode
                      ? "Actualizando..."
                      : "Creando..."
                    : editMode
                      ? "💾 Guardar Cambios"
                      : "Crear Producto"}
                </button>
              </div>
            </form>
          </div>

          {/* Modales */}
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
            productName={productData.nombre_producto}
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
        </div>
        {!isMobileGuides && renderInfoPanel()}
      </div>
    </div>
  );
}

export default CreateProductModal;
