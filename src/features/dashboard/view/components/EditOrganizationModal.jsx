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
import { ConfirmModal } from '@/shared/components/Modal';
import styles from './EditOrganizationModal.module.css';

/**
 * EditOrganizationModal - Modal para editar organización existente
 * Usa datos centralizados de @/shared/data/CrearOrganizacion/organizationFormData
 */
const EditOrganizationModal = ({ isOpen, onClose, onSuccess, organization, logoUrl }) => {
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
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Cargar tipos de organización desde la API
  useEffect(() => {
    const fetchTipos = async () => {
      setLoadingTipos(true);
      try {
        const response = await fetch('/api/organizaciones/tipos');
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          setTiposOrganizacion([
            { value: 'fundacion', label: 'Fundación' },
            { value: 'asociacion', label: 'Asociación' },
            { value: 'asociasion', label: 'Asociación' },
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
    if (isOpen && organization) {
      setFormData({
        nombre: organization.nombre || '',
        tipo: organization.tipo_original || organization.tipo || '',
        descripcion: organization.descripcion || '',
        logo: null
      });
      setLogoPreview(logoUrl || null);
      setErrors({});
      setIsLoading(false);
    }
  }, [isOpen, organization, logoUrl]);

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
    
    if (isLoading || isDeleting) return; // 🔒 Prevenir múltiples clicks
    
    if (!validateForm()) return;
    if (!organization?.id) {
      setErrors(prev => ({ ...prev, submit: 'No se encontró ID de organización' }));
      return;
    }
    
    setIsLoading(true);
    
    try {
      // 1. Actualizar datos de organización
      const response = await fetch(`/api/organizaciones/${organization.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: formData.nombre.trim(),
          tipo: formData.tipo.trim(), // Ya viene en formato BD correcto
          descripcion: formData.descripcion.trim()
        })
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error al actualizar organización');
      }
      
      // 2. Actualizar logo si se cambió
      if (formData.logo) {
        const logoFormData = new FormData();
        logoFormData.append('logo', formData.logo);
        logoFormData.append('tipo_imagen', 'logo');
        logoFormData.append('alt', `Logo de ${formData.nombre}`);

        const logoResponse = await fetch(`/api/organizaciones/${organization.id}/imagenes`, {
          method: 'POST',
          body: logoFormData
        });

        const logoResult = await logoResponse.json();

        if (!logoResult.success) {
          // No fallar la operación completa, solo advertir
          throw new Error(logoResult.message || logoResult.error || 'Error al subir logo');
        }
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

  // Eliminar organización
  const handleDeleteOrganization = async () => {
    if (!organization?.id || isDeleting) return; // 🔒 Prevenir múltiples clicks
    
    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/organizaciones/${organization.id}`, {
        method: 'DELETE'
      });

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || 'Error al eliminar organización');
      }
      
      // Cerrar modales y notificar éxito
      setShowDeleteConfirm(false);
      onClose();
      
      // Redirigir al dashboard después de un breve delay
      setTimeout(() => {
        window.location.href = '/dashboard';
      }, 500);
      
    } catch (error) {
      alert(error.message || 'Error al eliminar la organización. Intenta nuevamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={isLoading || isDeleting ? undefined : onClose}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2>{icons.edit} {labels.sections.edit}</h2>
          <button 
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Cerrar modal"
            disabled={isLoading || isDeleting}
            style={{
              opacity: (isLoading || isDeleting) ? 0.5 : 1,
              cursor: (isLoading || isDeleting) ? 'not-allowed' : 'pointer'
            }}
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
          {errors.submit && (
            <div className={styles.errorMessage}>
              ❌ {errors.submit}
            </div>
          )}
          
          <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
            {/* Botón eliminar a la izquierda */}
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              className={styles.deleteButton}
              disabled={isLoading || isDeleting}
              style={{
                backgroundColor: '#f44336',
                color: 'white',
                padding: '12px 24px',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                marginRight: 'auto'
              }}
              onMouseEnter={(e) => {
                if (!isLoading && !isDeleting) {
                  e.target.style.backgroundColor = '#d32f2f';
                  e.target.style.transform = 'translateY(-2px)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#f44336';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              🗑️ Eliminar Organización
            </button>
            
            {/* Botones de acción a la derecha */}
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelButton}
              disabled={isLoading || isDeleting}
            >
              {labels.buttons.cancel}
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              className={styles.submitButton}
              disabled={isLoading || isDeleting}
            >
              {isLoading ? labels.states.saving : `💾 ${labels.buttons.update}`}
            </button>
          </div>
        </div>
        
        {/* Modal de confirmación para eliminar */}
        <ConfirmModal
          isOpen={showDeleteConfirm}
          onClose={() => setShowDeleteConfirm(false)}
          onConfirm={handleDeleteOrganization}
          onCancel={() => setShowDeleteConfirm(false)}
          title="⚠️ Eliminar Organización"
          message={
            <>
              <p style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.6' }}>
                ¿Estás seguro de que deseas eliminar esta organización?
              </p>
              <p style={{ marginBottom: '12px', fontSize: '14px', fontWeight: '600' }}>
                Esta acción es PERMANENTE y eliminará:
              </p>
              <ul style={{ 
                marginLeft: '20px', 
                marginBottom: '16px', 
                fontSize: '14px',
                lineHeight: '1.8'
              }}>
                <li style={{ marginBottom: '6px' }}>Todos los datos de la organización</li>
                <li style={{ marginBottom: '6px' }}>Logo e imágenes asociadas</li>
                <li style={{ marginBottom: '6px' }}>Todos los miembros de la organización</li>
                <li style={{ marginBottom: '6px' }}>Notificaciones relacionadas</li>
              </ul>
              <p style={{ 
                color: '#f44336', 
                fontWeight: '600', 
                fontSize: '14px',
                marginTop: '16px'
              }}>
                ⚠️ Esta acción NO se puede deshacer.
              </p>
            </>
          }
          confirmText={isDeleting ? 'Eliminando...' : 'Sí, Eliminar'}
          cancelText="Cancelar"
          type="danger"
          disabled={isDeleting}
        />
      </div>
    </div>
  );
};

export default EditOrganizationModal;
