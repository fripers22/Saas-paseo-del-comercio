import React, { useState, useEffect } from 'react';
import { 
  getOrganization, 
  updateOrganization, 
  uploadOrganizationLogo, 
  getOrganizationLogo 
} from '@/store/data/organizationData';
import {
  organizationConfig,
  labels,
  helpTexts,
  icons,
  validateOrganizationForm,
  validateLogoFile,
  getCharCount,
  mapDatabaseToFormData
} from '@/shared/data/CrearOrganizacion/organizationFormData';
import styles from './EditOrganizationModal.module.css';

/**
 * EditOrganizationModal - Modal para editar organización existente
 * Usa datos centralizados de @/shared/data/CrearOrganizacion/organizationFormData
 */
const EditOrganizationModal = ({ isOpen, onClose, onSuccess }) => {
  const [organization, setOrganization] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    tipo: '',
    descripcion: '',
    logo: null
  });
  const [errors, setErrors] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [tiposOrganizacion, setTiposOrganizacion] = useState([]);
  const [loadingTipos, setLoadingTipos] = useState(false);

  // Cargar tipos de organización desde la API
  useEffect(() => {
    const fetchTipos = async () => {
      setLoadingTipos(true);
      try {
        const response = await fetch('/api/organizaciones/tipos');
        
        // Verificar que la respuesta sea JSON
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          console.warn('El endpoint /api/organizaciones/tipos no está disponible, usando tipos por defecto');
          // Tipos por defecto
          setTiposOrganizacion([
            { value: 'fundacion', label: 'Fundación' },
            { value: 'asociacion', label: 'Asociación' },
            { value: 'cooperativa', label: 'Cooperativa' },
            { value: 'empresa', label: 'Empresa' },
            { value: 'comunidad', label: 'Comunidad' },
            { value: 'otro', label: 'Otro' }
          ]);
          return;
        }
        
        if (response.ok) {
          const result = await response.json();
          setTiposOrganizacion(result.data || []);
        } else {
          // Tipos por defecto en caso de error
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
        console.error('Error al cargar tipos:', error);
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

  // Cargar datos de la organización cuando el modal se abre
  useEffect(() => {
    if (isOpen) {
      const org = getOrganization();
      const logo = getOrganizationLogo();
      
      if (org) {
        setOrganization(org);
        setFormData(mapDatabaseToFormData(org));
        setLogoPreview(logo?.url_imagen || null);
      }
      
      setErrors({});
      setIsLoading(false);
    }
  }, [isOpen]);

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
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Actualizar datos de organización
      const updated = await updateOrganization({
        nombre: formData.nombre.trim(),
        tipo: formData.tipo.trim(),
        descripcion: formData.descripcion.trim()
      });
      
      // Actualizar logo si se cambió
      if (formData.logo && logoPreview) {
        await uploadOrganizationLogo(logoPreview, `Logo de ${formData.nombre}`);
      }
      
      // Notificar éxito
      if (onSuccess) {
        onSuccess(updated);
      }
      
      onClose();
    } catch (error) {
      console.error('Error al actualizar organización:', error);
      setErrors({ general: 'Error al actualizar la organización. Intenta nuevamente.' });
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2>{icons.edit} {labels.sections.edit}</h2>
          <button 
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className={styles.modalContent}>
          {errors.general && (
            <div className={styles.errorBanner}>
              {errors.general}
            </div>
          )}

          {/* Nombre */}
          <div className={styles.formGroup}>
            <label htmlFor="nombre">
              {labels.fields.nombre} <span className={styles.required}>{labels.required}</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={errors.nombre ? styles.inputError : ''}
              placeholder={organizationConfig.maxLength.nombre ? `Máximo ${organizationConfig.maxLength.nombre} caracteres` : ''}
              maxLength={organizationConfig.maxLength.nombre}
              disabled={isLoading}
            />
            {errors.nombre && (
              <span className={styles.errorText}>{errors.nombre}</span>
            )}
            <span className={styles.charCount}>
              {getCharCount(formData.nombre.length, organizationConfig.maxLength.nombre)}
            </span>
          </div>

          {/* Tipo */}
          <div className={styles.formGroup}>
            <label htmlFor="tipo">
              {labels.fields.tipo} <span className={styles.required}>{labels.required}</span>
            </label>
            <select
              id="tipo"
              name="tipo"
              value={formData.tipo}
              onChange={handleChange}
              className={errors.tipo ? styles.inputError : ''}
              disabled={isLoading || loadingTipos}
            >
              <option value="">
                {loadingTipos ? 'Cargando tipos...' : 'Selecciona un tipo de organización'}
              </option>
              {tiposOrganizacion.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
            {errors.tipo && (
              <span className={styles.errorText}>{errors.tipo}</span>
            )}
          </div>

          {/* Descripción */}
          <div className={styles.formGroup}>
            <label htmlFor="descripcion">
              {labels.fields.descripcion} <span className={styles.required}>{labels.required}</span>
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className={errors.descripcion ? styles.inputError : ''}
              placeholder={helpTexts.descripcion}
              rows={4}
              maxLength={organizationConfig.maxLength.descripcion}
              disabled={isLoading}
            />
            {errors.descripcion && (
              <span className={styles.errorText}>{errors.descripcion}</span>
            )}
            <span className={styles.charCount}>
              {getCharCount(formData.descripcion.length, organizationConfig.maxLength.descripcion)}
            </span>
          </div>

          {/* Logo */}
          <div className={styles.formGroup}>
            <label>{labels.fields.logo} {labels.optional}</label>
            
            {!logoPreview ? (
              <div className={styles.logoUploadArea}>
                <input
                  type="file"
                  id="logo-upload"
                  accept={organizationConfig.logo.allowedFormats.join(',')}
                  onChange={handleLogoChange}
                  className={styles.fileInput}
                  disabled={isLoading}
                />
                <label htmlFor="logo-upload" className={styles.uploadLabel}>
                  <div className={styles.uploadIcon}>{icons.logo}</div>
                  <div className={styles.uploadText}>
                    <strong>Clic para subir</strong> o arrastra y suelta
                  </div>
                  <div className={styles.uploadHint}>
                    {helpTexts.logo}
                  </div>
                </label>
              </div>
            ) : (
              <div className={styles.logoPreview}>
                <img src={logoPreview} alt="Preview logo" className={styles.previewImage} />
                <button
                  type="button"
                  onClick={handleRemoveLogo}
                  className={styles.removeLogoBtn}
                  disabled={isLoading}
                >
                  ✕ {labels.buttons.removeLogo}
                </button>
              </div>
            )}
            
            {errors.logo && (
              <span className={styles.errorText}>{errors.logo}</span>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button
            type="button"
            onClick={onClose}
            className={styles.cancelButton}
            disabled={isLoading}
          >
            {labels.buttons.cancel}
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className={styles.submitButton}
            disabled={isLoading}
          >
            {isLoading ? labels.states.saving : `💾 ${labels.buttons.update}`}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditOrganizationModal;
