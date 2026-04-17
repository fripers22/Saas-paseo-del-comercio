import React, { useState, useEffect, useRef, useCallback } from 'react';
import Select from 'react-select';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';
import { getOrganizationTypesUseCase, updateOrganizationUseCase, updateOrganizationImagesUseCase } from '../../application/use-cases/organization-operations.use-case';
import { uploadOrganizationLogoUseCase } from '../../../organization/application/use-cases/upload-organization-logo.use-case';
import { useTheme } from '@/shared/context/ThemeContext';
import {
  organizationConfig,
  labels,
  helpTexts,
  icons,
  validateOrganizationForm,
  validateLogoFile,
  getCharCount,
  mapDatabaseToFormData
} from '@/features/dashboard/viewmodel/dashboard-data.contract';
import ProfessionalModal from '@/shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';
import styles from './EditOrganizationModal.module.css';

/**
 * EditOrganizationModal - Modal para editar organización existente
 * Usa datos centralizados de @/shared/data/CrearOrganizacion/organizationFormData
 */
const EditOrganizationModal = ({ isOpen, onClose, onSuccess, organization, logoData }) => {
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    nombre: '',
    tipo: '',
    descripcion: '',
    logo: null,
    organizacion_redes_sociales: {
      facebook: '',
      instagram: '',
      tiktok: ''
    }
  });
  const [errors, setErrors] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tiposOrganizacion, setTiposOrganizacion] = useState([]);
  const [loadingTipos, setLoadingTipos] = useState(false);
  
  // Estados para el sistema de guías
  const [showGuides, setShowGuides] = useState(true);
  const [activeHint, setActiveHint] = useState(null);
  const [showGuideHint, setShowGuideHint] = useState(false);
  const [isGuideSwitchPulsing, setIsGuideSwitchPulsing] = useState(false);
  const guideHintTimeoutRef = useRef(null);

  // Funciones para el hint del switch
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
    }, 3000);
  }, [clearGuideHintTimeout]);

  const stopGuideHint = useCallback(() => {
    clearGuideHintTimeout();
    setIsGuideSwitchPulsing(false);
    setShowGuideHint(false);
  }, [clearGuideHintTimeout]);

  // Estilos personalizados para react-select
  const getSelectStyles = (hasError = false) => ({
    control: (base, state) => ({
      ...base,
      backgroundColor: isDark ? '#1f2937' : '#ffffff',
      borderColor: hasError
        ? '#ef4444'
        : state.isFocused
          ? '#3b82f6'
          : (isDark ? '#374151' : '#e5e7eb'),
      borderWidth: '2px',
      borderRadius: '10px',
      padding: '4px 8px',
      boxShadow: state.isFocused
        ? '0 0 0 3px rgba(59, 130, 246, 0.1)'
        : hasError
          ? '0 0 0 3px rgba(239, 68, 68, 0.15)'
          : 'none',
      '&:hover': {
        borderColor: hasError ? '#ef4444' : '#3b82f6'
      },
      minHeight: '48px',
      cursor: 'pointer'
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: isDark ? '#1f2937' : '#ffffff',
      borderRadius: '10px',
      border: `2px solid ${isDark ? '#374151' : '#e5e7eb'}`,
      boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      marginTop: '4px',
      zIndex: 999
    }),
    menuList: (base) => ({
      ...base,
      padding: '4px'
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isFocused
        ? (isDark ? '#374151' : '#f3f4f6')
        : 'transparent',
      color: isDark ? '#f9fafb' : '#1f2937',
      cursor: 'pointer',
      padding: '10px 12px',
      fontSize: '14px',
      borderRadius: '6px',
      marginBottom: '2px',
      '&:active': {
        backgroundColor: isDark ? '#4b5563' : '#e5e7eb'
      }
    }),
    singleValue: (base) => ({
      ...base,
      color: isDark ? '#f9fafb' : '#1f2937',
      fontSize: '14px'
    }),
    placeholder: (base) => ({
      ...base,
      color: isDark ? '#9ca3af' : '#6b7280',
      fontSize: '14px'
    }),
    input: (base) => ({
      ...base,
      color: isDark ? '#f9fafb' : '#1f2937'
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: isDark ? '#9ca3af' : '#6b7280',
      '&:hover': {
        color: isDark ? '#d1d5db' : '#374151'
      }
    }),
    indicatorSeparator: () => ({
      display: 'none'
    })
  });

  // Definir las guías para cada campo
  const fieldGuides = {
    nombre: {
      text: 'Modifica el nombre de tu organización. Este nombre será visible en tu perfil público y debe ser claro y distintivo (máx. 100 caracteres).',
      example: 'Ejemplo: "Fundación Emprendedores del Valle"'
    },
    tipo: {
      text: 'Actualiza el tipo de organización que mejor represente su naturaleza jurídica o estructura actual.',
      example: 'Ejemplo: Fundación, Asociación, Cooperativa'
    },
    descripcion: {
      text: 'Actualiza la descripción de tu organización. Describe sus objetivos, actividades y propósito de manera clara y concisa (máx. 500 caracteres).',
      example: 'Ejemplo: "Promovemos el desarrollo empresarial en comunidades rurales a través de capacitación y microcréditos."'
    },
    logo: {
      text: 'Cambia el logo de tu organización. Usa una imagen clara con fondo transparente para mejores resultados. El logo actual se reemplazará.',
      example: 'Formatos: JPG, PNG, WEBP (máx. 5MB)'
    },
    socialMedia: {
      text: 'Actualiza las redes sociales de tu organización. Solo agrega URLs si deseas que aparezcan en tu perfil público. Puedes dejar un campo vacío si no tienes esa red social.',
      example: 'Ejemplo: https://www.facebook.com/tuorganizacion'
    }
  };

  const fieldGuideTitles = {
    nombre: 'Nombre de la Organización',
    tipo: 'Tipo de Organización',
    descripcion: 'Descripción',
    logo: 'Logo de la Organización',
    socialMedia: 'Redes Sociales'
  };

  // Funciones del sistema de guías
  const toggleHint = (fieldKey) => {
    if (!showGuides) return;
    setActiveHint(prev => (prev === fieldKey ? null : fieldKey));
  };

  const renderInfoButton = (fieldKey, ariaLabel) => {
    if (!showGuides || !fieldGuides[fieldKey]) return null;
    return (
      <button
        type="button"
        className="info-badge"
        aria-label={ariaLabel}
        aria-expanded={activeHint === fieldKey}
        onClick={() => toggleHint(fieldKey)}
      >
        <span>?</span>
      </button>
    );
  };

  const renderInfoPanel = () => {
    if (!showGuides || !activeHint || !fieldGuides[activeHint]) return null;
    const guide = fieldGuides[activeHint];
    const panelTitle = fieldGuideTitles[activeHint] || 'Información del campo';
    return (
      <aside className="info-panel" onClick={(e) => e.stopPropagation()}>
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
    setShowGuides(prev => {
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

  // Activar hint cuando se abre el modal
  useEffect(() => {
    if (isOpen) {
      triggerGuideHint();
    }
    return () => {
      clearGuideHintTimeout();
    };
  }, [isOpen, triggerGuideHint, clearGuideHintTimeout]);

  // Cargar tipos de organización desde la API
  useEffect(() => {
    const fetchTipos = async () => {
      setLoadingTipos(true);
      try {
        const result = await getOrganizationTypesUseCase();
        
        if (result.success && result.types) {
          setTiposOrganizacion(result.types);
        } else {
          // Fallback con tipos por defecto
          setTiposOrganizacion([
            { value: 'fundacion', label: 'Fundación' },
            { value: 'asociacion', label: 'Asociación' },
            { value: 'asociasion', label: 'Asociación' },
            { value: 'cooperativa', label: 'Cooperativa' },
            { value: 'empresa', label: 'Empresa' },
            { value: 'comunidad', label: 'Comunidad' },
            { value: 'otro', label: 'Otro' }
          ]);
        }
      } catch (error) {
        // Fallback en caso de error
        setTiposOrganizacion([
          { value: 'fundacion', label: 'Fundación' },
          { value: 'asociacion', label: 'Asociación' },
          { value: 'cooperativa', label: 'Cooperativa' },
          { value: 'empresa', label: 'Empresa' },
          { value: 'comunidad', label: 'Comunidad' },
          { value: 'otro', label: 'Otro' }
        ]);
      } finally {
        setLoadingTipos(false);
      }
    };
          setTiposOrganizacion(result.data || []);
        } else {
          setTiposOrganizacion([
            { value: 'fundacion', label: 'Fundación' },
            { value: 'asociacion', label: 'Asociación' },
            { value: 'asociasion', label: 'Asociación' },
            { value: 'cooperativa', label: 'Cooperativa' },
            { value: 'empresa', label: 'Empresa' },
            { value: 'comunidad', label: 'Comunidad' },
            { value: 'otro', label: 'Otro' }
          ]);
        }
      } catch (error) {
        setTiposOrganizacion([
          { value: 'fundacion', label: 'Fundación' },
          { value: 'asociacion', label: 'Asociación' },
          { value: 'asociasion', label: 'Asociación' },
          { value: 'cooperativa', label: 'Cooperativa' },
          { value: 'empresa', label: 'Empresa' },
          { value: 'comunidad', label: 'Comunidad' },
          { value: 'otro', label: 'Otro' }
        ]);
      } finally {
        setLoadingTipos(false);
      }
    };

    if (isOpen) {
      fetchTipos();
    }
  }, [isOpen]);

  // Cargar datos de la organización cuando el modal se abre
  useEffect(() => {
    console.log('[EDIT MODAL] useEffect - isOpen:', isOpen, 'organization:', organization?.id);
    if (isOpen && organization) {
      console.log('[EDIT MODAL] Datos de organization para redes sociales:', {
        organizacion_redes_sociales: organization.organizacion_redes_sociales,
        socialMedia: organization.socialMedia
      });
      // Usar socialMedia si existe, sino usar organizacion_redes_sociales
      const redesSociales = organization.socialMedia || organization.organizacion_redes_sociales || {};
      setFormData({
        nombre: organization.nombre || '',
        tipo: organization.tipo_original || organization.tipo || '',
        descripcion: organization.descripcion || '',
        logo: null,
        organizacion_redes_sociales: {
          facebook: redesSociales.facebook || '',
          instagram: redesSociales.instagram || '',
          tiktok: redesSociales.tiktok || ''
        }
      });
      console.log('[EDIT MODAL] formData seteado con redes sociales:', redesSociales);
      setLogoPreview(logoData ? selectBestImageUrl(logoData, 'thumb') : null);
      setErrors({});
      setIsLoading(false);
    }
  }, [isOpen, organization, logoData]);

  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  // Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Limpiar error al escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  // Manejar subida de logo con validación centralizada
  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar usando función centralizada
    const validation = await validateLogoFile(file);
    
    if (!validation.isValid) {
      setErrors(prev => ({ ...prev, logo: validation.error }));
      return;
    }

    // Todo OK
    setFormData(prev => ({ ...prev, logo: file }));
    setLogoPreview(validation.preview);
    setErrors(prev => ({ ...prev, logo: '' }));
  };

  // Eliminar logo
  const handleRemoveLogo = () => {
    setFormData(prev => ({
      ...prev,
      logo: null
    }));
    setLogoPreview(null);
  };

  // Validar formulario usando función centralizada
  const validateForm = () => {
    const validation = validateOrganizationForm(formData);
    setErrors(validation.errors);
    return validation.isValid;
  };

  // Actualizar organización
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isLoading) return; // 🔒 Prevenir múltiples clicks
    
    if (!validateForm()) return;
    if (!organization?.id) {
      setErrors(prev => ({ ...prev, submit: 'No se encontró ID de organización' }));
      return;
    }
    
    setIsLoading(true);
    
    try {
      // 1. Actualizar datos de organización
      console.log('[EDIT ORG] Enviando actualización con redes sociales:', formData.organizacion_redes_sociales);
      
      const result = await updateOrganizationUseCase(organization.id, {
        nombre: formData.nombre.trim(),
        tipo: formData.tipo.trim(), // Ya viene en formato BD correcto
        descripcion: formData.descripcion.trim(),
        organizacion_redes_sociales: formData.organizacion_redes_sociales || null
      });

      if (!result.success) {
        throw new Error(result.error || 'Error al actualizar organización');
      }

      touchImageUrlsFromData(organization, result, logoData);
      
      // 2. Actualizar logo si se cambió
      if (formData.logo) {
        const logoFormData = new FormData();
        logoFormData.append('logo', formData.logo);
        logoFormData.append('tipo_imagen', 'logo');
        logoFormData.append('alt', `Logo de ${formData.nombre}`);

        const logoResult = await updateOrganizationImagesUseCase(
          organization.id,
          logoFormData
        );

        if (!logoResult.success) {
          // No fallar la operación completa, solo advertir
          throw new Error(logoResult.error || 'Error al subir logo');
        }

        touchImageUrlsFromData(logoResult, formData.logo, logoPreview);
      }
      
      // Notificar éxito
      if (onSuccess) {
        await onSuccess();
      }
      
      onClose();
    } catch (error) {
      setErrors({ 
        submit: error.message || 'Error al actualizar la organización. Intenta nuevamente.' 
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className={styles.modalOverlay}>
        <div className={styles.modalContainer}>
          {/* Header */}
          <div className={styles.modalHeader}>
            <h2 className={styles.modalTitle}>
              {icons.edit} {labels.sections.edit}
            </h2>
            <div className="modal-header-actions">
              <div className={`guide-switch-container ${isGuideSwitchPulsing ? 'pulse' : ''} ${showGuideHint ? 'hint-visible' : ''}`}>
                {showGuideHint && (
                  <div className="guide-switch-tooltip">
                    Guía interactiva
                  </div>
                )}
                <button
                  type="button"
                  className={`guide-switch ${showGuides ? 'active' : ''}`}
                  onClick={handleToggleGuides}
                  aria-pressed={showGuides}
                  aria-label="Activar o desactivar guías"
                  disabled={isLoading}
                >
                  <span className="guide-switch-handle" />
                </button>
              </div>
              <button 
                className={styles.modalCloseBtn}
                onClick={onClose}
                type="button"
                aria-label="Cerrar modal"
                disabled={isLoading}
              >
                ✕
              </button>
            </div>
          </div>

          {/* Content */}
          <form onSubmit={handleSubmit} className={styles.modalContent}>
            <div className="info-wrapper">
              {errors.general && (
                <div className={styles.errorBanner}>
                  {errors.general}
                </div>
              )}

              {/* Nombre */}
              <div className="global-form-group">
                <label htmlFor="nombre" className="global-form-label">
                  {labels.fields.nombre} <span className="global-form-required">{labels.required}</span>
                  {renderInfoButton('nombre', 'Ayuda sobre el nombre de la organización')}
                </label>
                <input
                  type="text"
                  id="nombre"
                  name="nombre"
                  value={formData.nombre}
                  onChange={handleChange}
                  className={`global-form-input ${errors.nombre ? 'global-form-input-error' : ''}`}
                  placeholder={organizationConfig.maxLength.nombre ? `Máximo ${organizationConfig.maxLength.nombre} caracteres` : ''}
                  maxLength={organizationConfig.maxLength.nombre}
                  disabled={isLoading}
                />
                {errors.nombre && (
                  <span className="global-form-error-text">{errors.nombre}</span>
                )}
                <span className="global-form-char-count">
                  {getCharCount(formData.nombre.length, organizationConfig.maxLength.nombre)}
                </span>
              </div>

              {/* Tipo */}
              <div className="global-form-group">
                <label htmlFor="tipo" className="global-form-label">
                  {labels.fields.tipo} <span className="global-form-required">{labels.required}</span>
                  {renderInfoButton('tipo', 'Ayuda sobre el tipo de organización')}
                </label>
                <Select
                  id="tipo"
                  name="tipo"
                  options={tiposOrganizacion}
                  value={tiposOrganizacion.find(opt => opt.value === formData.tipo) || null}
                  onChange={(selectedOption) => {
                    setFormData(prev => ({
                      ...prev,
                      tipo: selectedOption ? selectedOption.value : ''
                    }));
                    if (errors.tipo) {
                      setErrors(prev => ({ ...prev, tipo: '' }));
                    }
                  }}
                  styles={getSelectStyles(!!errors.tipo)}
                  placeholder={loadingTipos ? 'Cargando tipos...' : 'Selecciona un tipo de organización'}
                  isDisabled={isLoading || loadingTipos}
                  isLoading={loadingTipos}
                  isSearchable
                  noOptionsMessage={() => 'No hay opciones disponibles'}
                  loadingMessage={() => 'Cargando...'}
                />
                {errors.tipo && (
                  <span className="global-form-error-text">{errors.tipo}</span>
                )}
              </div>

              {/* Descripción */}
              <div className="global-form-group">
                <label htmlFor="descripcion" className="global-form-label">
                  {labels.fields.descripcion} <span className="global-form-required">{labels.required}</span>
                  {renderInfoButton('descripcion', 'Ayuda sobre la descripción')}
                </label>
                <textarea
                  id="descripcion"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleChange}
                  className={`global-form-textarea ${errors.descripcion ? 'global-form-input-error' : ''}`}
                  placeholder={helpTexts.descripcion}
                  rows={4}
                  maxLength={organizationConfig.maxLength.descripcion}
                  disabled={isLoading}
                />
                {errors.descripcion && (
                  <span className="global-form-error-text">{errors.descripcion}</span>
                )}
                <span className="global-form-char-count">
                  {getCharCount(formData.descripcion.length, organizationConfig.maxLength.descripcion)}
                </span>
              </div>

              {/* Redes Sociales */}
              <div className="info-wrapper">
                <span className="global-form-label">
                  📱 Redes Sociales (Opcional)
                  {renderInfoButton('socialMedia', 'Ayuda sobre redes sociales')}
                </span>

                {/* Facebook */}
                <div className="global-form-group">
                  <label htmlFor="facebook" className="global-form-label">
                    Facebook
                  </label>
                  <input
                    type="url"
                    id="facebook"
                    name="facebook"
                    value={formData.organizacion_redes_sociales?.facebook || ''}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        organizacion_redes_sociales: {
                          ...prev.organizacion_redes_sociales,
                          facebook: e.target.value
                        }
                      }));
                      if (errors.organizacion_redes_sociales?.facebook) {
                        setErrors(prev => ({
                          ...prev,
                          organizacion_redes_sociales: {
                            ...prev.organizacion_redes_sociales,
                            facebook: ''
                          }
                        }));
                      }
                    }}
                    className={`global-form-input ${errors.organizacion_redes_sociales?.facebook ? 'global-form-input-error' : ''}`}
                    placeholder="https://www.facebook.com/tuorganizacion"
                    maxLength={organizationConfig.maxLength.socialMediaUrl}
                    disabled={isLoading}
                  />
                  {errors.organizacion_redes_sociales?.facebook && (
                    <span className="global-form-error-text">{errors.organizacion_redes_sociales.facebook}</span>
                  )}
                </div>

                {/* Instagram */}
                <div className="global-form-group">
                  <label htmlFor="instagram" className="global-form-label">
                    Instagram
                  </label>
                  <input
                    type="url"
                    id="instagram"
                    name="instagram"
                    value={formData.organizacion_redes_sociales?.instagram || ''}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        organizacion_redes_sociales: {
                          ...prev.organizacion_redes_sociales,
                          instagram: e.target.value
                        }
                      }));
                      if (errors.organizacion_redes_sociales?.instagram) {
                        setErrors(prev => ({
                          ...prev,
                          organizacion_redes_sociales: {
                            ...prev.organizacion_redes_sociales,
                            instagram: ''
                          }
                        }));
                      }
                    }}
                    className={`global-form-input ${errors.organizacion_redes_sociales?.instagram ? 'global-form-input-error' : ''}`}
                    placeholder="https://www.instagram.com/tuorganizacion"
                    maxLength={organizationConfig.maxLength.socialMediaUrl}
                    disabled={isLoading}
                  />
                  {errors.organizacion_redes_sociales?.instagram && (
                    <span className="global-form-error-text">{errors.organizacion_redes_sociales.instagram}</span>
                  )}
                </div>

                {/* TikTok */}
                <div className="global-form-group">
                  <label htmlFor="tiktok" className="global-form-label">
                    TikTok
                  </label>
                  <input
                    type="url"
                    id="tiktok"
                    name="tiktok"
                    value={formData.organizacion_redes_sociales?.tiktok || ''}
                    onChange={(e) => {
                      setFormData(prev => ({
                        ...prev,
                        organizacion_redes_sociales: {
                          ...prev.organizacion_redes_sociales,
                          tiktok: e.target.value
                        }
                      }));
                      if (errors.organizacion_redes_sociales?.tiktok) {
                        setErrors(prev => ({
                          ...prev,
                          organizacion_redes_sociales: {
                            ...prev.organizacion_redes_sociales,
                            tiktok: ''
                          }
                        }));
                      }
                    }}
                    className={`global-form-input ${errors.organizacion_redes_sociales?.tiktok ? 'global-form-input-error' : ''}`}
                    placeholder="https://www.tiktok.com/@tuorganizacion"
                    maxLength={organizationConfig.maxLength.socialMediaUrl}
                    disabled={isLoading}
                  />
                  {errors.organizacion_redes_sociales?.tiktok && (
                    <span className="global-form-error-text">{errors.organizacion_redes_sociales.tiktok}</span>
                  )}
                </div>
              </div>

              {/* Logo */}
              <div className="global-form-group">
                <label className="global-form-label">
                  {labels.fields.logo} {labels.optional}
                  {renderInfoButton('logo', 'Ayuda sobre el logo')}
                </label>

                {!logoPreview ? (
                  <div className="global-form-upload-area">
                    <input
                      type="file"
                      id="logo-upload-edit"
                      accept={organizationConfig.logo.allowedFormats.join(',')}
                      onChange={handleLogoChange}
                      className="global-form-upload-input"
                      disabled={isLoading}
                    />
                    <label htmlFor="logo-upload-edit" className="global-form-upload-label">
                      <div className="global-form-upload-button">Subir Imagen</div>
                      <div className="global-form-upload-hint">
                        {helpTexts.logo}
                      </div>
                    </label>
                  </div>
                ) : (
                  <div className="global-form-preview">
                    <img src={logoPreview} alt="Preview logo" className="global-form-preview-image" />
                    <button
                      type="button"
                      onClick={handleRemoveLogo}
                      className="global-form-preview-remove"
                      disabled={isLoading}
                    >
                      ✕ {labels.buttons.removeLogo}
                    </button>
                  </div>
                )}

                {errors.logo && (
                  <span className="global-form-error-text">{errors.logo}</span>
                )}
              </div>

              {/* Footer dentro del formulario */}
              <div className="global-form-footer">
                {errors.submit && (
                  <div className={styles.errorMessage}>
                    ❌ {errors.submit}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '12px', width: '100%', justifyContent: 'flex-end' }}>
                  {/* Botones de acción */}
                  <button
                    type="button"
                    onClick={onClose}
                    className="global-form-btn-secondary"
                    disabled={isLoading}
                  >
                    {labels.buttons.cancel}
                  </button>
                  <button
                    type="submit"
                    className="global-form-btn-primary"
                    disabled={isLoading}
                  >
                    {isLoading ? labels.states.saving : `💾 ${labels.buttons.update}`}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Panel de información */}
      {renderInfoPanel()}
    </>
  );
};

export default EditOrganizationModal;
