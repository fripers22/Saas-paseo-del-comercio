import React, { useState, useEffect, useRef, useCallback } from 'react';
import Select from 'react-select';
import { createOrganizationUseCase } from '../../application/use-cases/create-organization.use-case';
import { uploadOrganizationLogoUseCase } from '../../../organization/application/use-cases/upload-organization-logo.use-case';
import {
  useAuthUser,
  initialOrganizationData,
  organizationConfig,
  placeholders,
  labels,
  helpTexts,
  icons,
  validateOrganizationForm,
  validateLogoFile,
  getCharCount
} from '@/features/dashboard/viewmodel/dashboard-data.contract';
import { useTheme } from '@/shared/context/ThemeContext';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';
import { getOrganizationTypesUseCase } from '../../application/use-cases/organization-operations.use-case';
import PoliciesModal from './PoliciesModal';
import ProfessionalModal from '@/shared/components/Modal/ProfessionalModal';
import * as TablerIcons from '@tabler/icons-react';
import styles from './CreateOrganizationModal.module.css';

/**
 * CreateOrganizationModal - Modal para crear una nueva organización
 * Usa datos centralizados de @/shared/data/CrearOrganizacion/organizationFormData
 */
const CreateOrganizationModal = ({ isOpen, onClose, onSuccess }) => {
  const { dbUser, isAuthenticated, isLoading: authLoading } = useAuthUser();
  const { isDark } = useTheme();
  const [formData, setFormData] = useState(initialOrganizationData);
  const [errors, setErrors] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [showPolicies, setShowPolicies] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [tiposOrganizacion, setTiposOrganizacion] = useState([]);
  const [loadingTipos, setLoadingTipos] = useState(false);
  const [showErrorModal, setShowErrorModal] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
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
      overflow: 'hidden',
      zIndex: 9999
    }),
    menuList: (base) => ({
      ...base,
      padding: '8px',
      maxHeight: '240px'
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected 
        ? '#3b82f6' 
        : state.isFocused 
          ? (isDark ? '#374151' : '#f3f4f6')
          : 'transparent',
      color: state.isSelected ? '#ffffff' : (isDark ? '#f9fafb' : '#1f2937'),
      padding: '12px 16px',
      cursor: 'pointer',
      borderRadius: '6px',
      fontWeight: state.isSelected ? '600' : '500',
      transition: 'all 0.2s ease',
      '&:active': {
        backgroundColor: '#3b82f6'
      }
    }),
    singleValue: (base) => ({
      ...base,
      color: isDark ? '#f9fafb' : '#1f2937',
      fontWeight: '500'
    }),
    placeholder: (base) => ({
      ...base,
      color: isDark ? '#9ca3af' : '#6b7280'
    }),
    input: (base) => ({
      ...base,
      color: isDark ? '#f9fafb' : '#1f2937'
    }),
    dropdownIndicator: (base, state) => ({
      ...base,
      color: isDark ? '#9ca3af' : '#6b7280',
      transition: 'transform 0.2s ease',
      transform: state.selectProps.menuIsOpen ? 'rotate(180deg)' : 'rotate(0deg)',
      '&:hover': {
        color: '#3b82f6'
      }
    }),
    indicatorSeparator: () => ({
      display: 'none'
    })
  });

  // Definir las guías para cada campo
  const fieldGuides = {
    nombre: {
      text: 'Define un nombre claro y distintivo para tu organización (máx. 100 caracteres). Este será visible en tu perfil público.',
      example: 'Ejemplo: "Fundación Emprendedores del Valle"'
    },
    tipo: {
      text: 'Selecciona el tipo que mejor represente la naturaleza jurídica o estructura de tu organización.',
      example: 'Ejemplo: Fundación, Asociación, Cooperativa'
    },
    email_anfitrion: {
      text: 'Este es el email registrado del anfitrión de la organización. Se usará para notificaciones importantes.',
      example: 'Este campo se completa automáticamente'
    },
    descripcion: {
      text: 'Describe brevemente los objetivos, actividades y propósito de tu organización (máx. 500 caracteres).',
      example: 'Ejemplo: "Promovemos el desarrollo empresarial en comunidades rurales a través de capacitación y microcréditos."'
    },
    logo: {
      text: 'Sube el logo oficial de tu organización. Usa una imagen clara con fondo transparente para mejores resultados.',
      example: 'Formatos: JPG, PNG, WEBP (máx. 5MB)'
    }
  };

  const fieldGuideTitles = {
    nombre: 'Nombre de la Organización',
    tipo: 'Tipo de Organización',
    email_anfitrion: 'Email del Anfitrión',
    descripcion: 'Descripción',
    logo: 'Logo de la Organización'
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

  useEffect(() => () => {
    stopGuideHint();
  }, [stopGuideHint]);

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

  // Actualizar email cuando el usuario esté cargado
  useEffect(() => {
    if (dbUser && isAuthenticated) {
      setFormData(prev => ({
        ...prev,
        email_anfitrion: dbUser.email || ''
      }));
    }
  }, [dbUser, isAuthenticated]);

  // Cerrar con Escape
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !showPolicies) {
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
  }, [isOpen, showPolicies, onClose]);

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

  // Continuar a políticas
  const handleContinue = (e) => {
    e.preventDefault();
    
    if (validateForm()) {
      setShowPolicies(true);
    }
  };

  // Crear organización después de aceptar políticas
  const handleAcceptPolicies = async () => {
    setIsLoading(true);
    
    try {
      // Verificar que haya usuario autenticado
      if (!dbUser || !isAuthenticated) {
        throw new Error('Debes estar autenticado para crear una organización');
      }

      // Crear organización con el ID del usuario real
      const newOrg = await createOrganizationUseCase({
        nombre: formData.nombre,
        tipo: formData.tipo,
        email_anfitrion: formData.email_anfitrion,
        descripcion: formData.descripcion,
        anfitrion_id: dbUser.id, // ID real del usuario de Supabase
        organizacion_redes_sociales: formData.organizacion_redes_sociales // Pasar redes sociales
      });

      touchImageUrlsFromData(newOrg);
      
      // Subir logo si hay
      if (formData.logo && logoPreview) {
        try {
          const logoResult = await uploadOrganizationLogoUseCase(newOrg.id, logoPreview, `Logo de ${formData.nombre}`);
          touchImageUrlsFromData(logoResult, logoPreview);
        } catch (logoError) {
          // No lanzar el error para que la organización se cree de todos modos
          setErrorMessage(`Organización creada, pero hubo un error al subir el logo: ${logoError.message}`);
          setShowErrorModal(true);
        }
      }
      
      // Notificar éxito
      if (onSuccess) {
        onSuccess(newOrg);
      }
      
      setShowPolicies(false);
      onClose();
    } catch (error) {
      setErrorMessage(error.message || 'Error al crear la organización. Intenta nuevamente.');
      setShowErrorModal(true);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className={styles['modal-overlay']}>
        <div className={styles['modal-container']}>
          {/* Header */}
          <div className={styles['modal-header']}>
            <h2 className={styles['modal-title']}>
              🏢 Crear Organización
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
                >
                  <span className="guide-switch-handle" />
                </button>
              </div>
              <button 
                className={styles['modal-close-btn']} 
                onClick={onClose}
                type="button"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Content */}
          <form onSubmit={handleContinue} className={styles['modal-content']}>
            <div className="info-wrapper">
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
                  placeholder={placeholders.nombre}
                  maxLength={organizationConfig.maxLength.nombre}
                />
                {errors.nombre && (
                  <span className="global-form-error-text">{errors.nombre}</span>
                )}
                <span className="global-form-char-count">
                  {getCharCount(formData.nombre.length, organizationConfig.maxLength.nombre)}
                </span>
              </div>
            </div>

            <div className="info-wrapper">
              {/* Tipo */}
              <div className="global-form-group">
                <label htmlFor="tipo" className="global-form-label">
                  {labels.fields.tipo} <span className="global-form-required">{labels.required}</span>
                  {renderInfoButton('tipo', 'Ayuda sobre el tipo de organización')}
                </label>
              <Select
                id="tipo"
                name="tipo"
                value={tiposOrganizacion.find(t => t.value === formData.tipo) || null}
                onChange={(selectedOption) => {
                  setFormData(prev => ({
                    ...prev,
                    tipo: selectedOption ? selectedOption.value : ''
                  }));
                  if (errors.tipo) {
                    setErrors(prev => ({ ...prev, tipo: '' }));
                  }
                }}
                options={tiposOrganizacion}
                styles={getSelectStyles(!!errors.tipo)}
                placeholder={loadingTipos ? 'Cargando tipos...' : 'Selecciona un tipo de organización'}
                isLoading={loadingTipos}
                isDisabled={loadingTipos}
                isClearable
                isSearchable
                noOptionsMessage={() => 'No hay opciones disponibles'}
                loadingMessage={() => 'Cargando...'}
              />
              {errors.tipo && (
                <span className="global-form-error-text">{errors.tipo}</span>
              )}
            </div>
          </div>

            <div className="info-wrapper">
              {/* Email Anfitrión (readonly) */}
              <div className="global-form-group">
                <label htmlFor="email_anfitrion" className="global-form-label">
                  {labels.fields.email_anfitrion}
                  {renderInfoButton('email_anfitrion', 'Ayuda sobre el email del anfitrión')}
                </label>
              <input
                type="email"
                id="email_anfitrion"
                name="email_anfitrion"
                value={formData.email_anfitrion}
                className="global-form-input"
                readOnly
                title={helpTexts.readOnly}
              />
            </div>
          </div>

            <div className="info-wrapper">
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
                className={`global-form-textarea ${errors.descripcion ? 'global-form-textarea-error' : ''}`}
                placeholder={placeholders.descripcion}
                rows={4}
                maxLength={organizationConfig.maxLength.descripcion}
              />
              {errors.descripcion && (
                <span className="global-form-error-text">{errors.descripcion}</span>
              )}
              <span className="global-form-char-count">
                {getCharCount(formData.descripcion.length, organizationConfig.maxLength.descripcion)}
              </span>
            </div>
          </div>

            <div className="info-wrapper">
              {/* Logo (opcional) */}
              <div className="global-form-group">
                <span className="global-form-label">
                  Logo de la Organización (opcional)
                  {renderInfoButton('logo', 'Ayuda sobre el logo')}
                </span>
              
              {!logoPreview ? (
                <div className="global-form-upload-area">
                  <input
                    type="file"
                    id="logo-upload"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleLogoChange}
                    className="global-form-upload-input"
                  />
                  <label htmlFor="logo-upload" className="global-form-upload-label">
                    <div className="global-form-upload-button">Subir Imagen</div>
                    <div className="global-form-upload-hint">
                      Formatos: JPG, PNG, WEBP • Máx. 5MB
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
                  >
                    ✕ Eliminar
                  </button>
                </div>
              )}
              
              {errors.logo && (
                <span className="global-form-error-text">{errors.logo}</span>
              )}
            </div>
          </div>

            {/* Redes Sociales (opcional) */}
            <div className="info-wrapper">
              <div className="global-form-section-title">📱 Redes Sociales (Opcional)</div>
              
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
                  placeholder={placeholders.facebook}
                  maxLength={organizationConfig.maxLength.socialMediaUrl}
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
                  placeholder={placeholders.instagram}
                  maxLength={organizationConfig.maxLength.socialMediaUrl}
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
                  placeholder={placeholders.tiktok}
                  maxLength={organizationConfig.maxLength.socialMediaUrl}
                />
                {errors.organizacion_redes_sociales?.tiktok && (
                  <span className="global-form-error-text">{errors.organizacion_redes_sociales.tiktok}</span>
                )}
              </div>
            </div>

            {/* Footer con botones dentro del formulario */}
            <div className="global-form-footer">
              <button
                type="button"
                onClick={onClose}
                className="global-form-btn-secondary"
              >
                {labels.buttons.cancel}
              </button>
              <button
                type="button"
                onClick={handleContinue}
                className="global-form-btn-primary"
                disabled={isLoading}
              >
                {labels.buttons.continue} →
              </button>
            </div>
          </form>
        </div>
        {/* Panel de información fuera del modal */}
        {renderInfoPanel()}
      </div>

      {/* Modal de Políticas */}
      {showPolicies && (
        <PoliciesModal
          isOpen={showPolicies}
          onClose={() => setShowPolicies(false)}
          onAccept={handleAcceptPolicies}
          isLoading={isLoading}
        />
      )}
      
      {/* Modal de error */}
      <ProfessionalModal
        isOpen={showErrorModal}
        onClose={() => setShowErrorModal(false)}
        title="Error"
        description={errorMessage}
        type="error"
      />
    </>
  );
};

export default CreateOrganizationModal;
