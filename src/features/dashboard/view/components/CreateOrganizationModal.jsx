import React, { useState, useEffect } from 'react';
import { createOrganization, uploadOrganizationLogo } from '@/store/data/organizationData';
import { useAuthUser } from '@/shared/data/Login/useAuthUser';
import {
  initialOrganizationData,
  organizationConfig,
  placeholders,
  labels,
  helpTexts,
  icons,
  validateOrganizationForm,
  validateLogoFile,
  getCharCount
} from '@/shared/data/CrearOrganizacion/organizationFormData';
import PoliciesModal from './PoliciesModal';
import styles from './CreateOrganizationModal.module.css';

/**
 * CreateOrganizationModal - Modal para crear una nueva organización
 * Usa datos centralizados de @/shared/data/CrearOrganizacion/organizationFormData
 */
const CreateOrganizationModal = ({ isOpen, onClose, onSuccess }) => {
  const { dbUser, isAuthenticated, isLoading: authLoading } = useAuthUser();
  const [formData, setFormData] = useState(initialOrganizationData);
  const [errors, setErrors] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [showPolicies, setShowPolicies] = useState(false);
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
          console.error('Error al cargar tipos de organización');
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
        // Tipos por defecto en caso de error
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
      const newOrg = await createOrganization({
        nombre: formData.nombre,
        tipo: formData.tipo,
        email_anfitrion: formData.email_anfitrion,
        descripcion: formData.descripcion,
        anfitrion_id: dbUser.id // ID real del usuario de Supabase
      });
      
      // Subir logo si hay
      if (formData.logo && logoPreview) {
        await uploadOrganizationLogo(logoPreview, `Logo de ${formData.nombre}`);
      }
      
      // Notificar éxito
      if (onSuccess) {
        onSuccess(newOrg);
      }
      
      setShowPolicies(false);
      onClose();
    } catch (error) {
      console.error('Error al crear organización:', error);
      alert(`Error: ${error.message || 'Error al crear la organización. Intenta nuevamente.'}`);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      <div className={styles['modal-overlay']} onClick={!showPolicies ? onClose : undefined}>
        <div className={styles['modal-container']} onClick={(e) => e.stopPropagation()}>
          {/* Header */}
          <div className={styles['modal-header']}>
            <h2 className={styles['modal-title']}>
              🏢 Crear Organización
            </h2>
            <button 
              className={styles['modal-close-btn']} 
              onClick={onClose}
              type="button"
            >
              ✕
            </button>
          </div>

          {/* Content */}
          <form onSubmit={handleContinue} className={styles['modal-content']}>
            {/* Nombre */}
            <div className={styles['form-group']}>
              <label htmlFor="nombre" className={styles['form-label']}>
                {labels.fields.nombre} <span className={styles.required}>{labels.required}</span>
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className={`${styles['form-input']} ${errors.nombre ? styles.error : ''}`}
                placeholder={placeholders.nombre}
                maxLength={organizationConfig.maxLength.nombre}
              />
              {errors.nombre && (
                <span className={styles['error-message']}>{errors.nombre}</span>
              )}
              <span className={styles['char-count']}>
                {getCharCount(formData.nombre.length, organizationConfig.maxLength.nombre)}
              </span>
              <small className={styles['form-hint']}>{helpTexts.nombre}</small>
            </div>

            {/* Tipo */}
            <div className={styles['form-group']}>
              <label htmlFor="tipo" className={styles['form-label']}>
                {labels.fields.tipo} <span className={styles.required}>{labels.required}</span>
              </label>
              <select
                id="tipo"
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className={`${styles['form-input']} ${errors.tipo ? styles.error : ''}`}
                disabled={loadingTipos}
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
                <span className={styles['error-message']}>{errors.tipo}</span>
              )}
              <small className={styles['form-hint']}>{helpTexts.tipo}</small>
            </div>

            {/* Email Anfitrión (readonly) */}
            <div className={styles['form-group']}>
              <label htmlFor="email_anfitrion" className={styles['form-label']}>
                {labels.fields.email_anfitrion}
              </label>
              <input
                type="email"
                id="email_anfitrion"
                name="email_anfitrion"
                value={formData.email_anfitrion}
                className={styles['form-input']}
                readOnly
                title={helpTexts.readOnly}
              />
              <span className={styles['form-hint']}>{helpTexts.email_anfitrion}</span>
            </div>

            {/* Descripción */}
            <div className={styles['form-group']}>
              <label htmlFor="descripcion" className={styles['form-label']}>
                {labels.fields.descripcion} <span className={styles.required}>{labels.required}</span>
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className={`${styles['form-textarea']} ${errors.descripcion ? styles.error : ''}`}
                placeholder={placeholders.descripcion}
                rows={4}
                maxLength={organizationConfig.maxLength.descripcion}
              />
              {errors.descripcion && (
                <span className={styles['error-message']}>{errors.descripcion}</span>
              )}
              <span className={styles['char-count']}>
                {getCharCount(formData.descripcion.length, organizationConfig.maxLength.descripcion)}
              </span>
              <small className={styles['form-hint']}>{helpTexts.descripcion}</small>
            </div>

            {/* Logo (opcional) */}
            <div className={styles['form-group']}>
              <label className={styles['form-label']}>
                Logo de la Organización (opcional)
              </label>
              
              {!logoPreview ? (
                <div className={styles['logo-upload-area']}>
                  <input
                    type="file"
                    id="logo-upload"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleLogoChange}
                    className={styles['file-input']}
                  />
                  <label htmlFor="logo-upload" className={styles['upload-label']}>
                    <div className={styles['upload-icon']}>📷</div>
                    <div className={styles['upload-text']}>
                      <strong>Clic para subir</strong> o arrastra y suelta
                    </div>
                    <div className={styles['upload-hint']}>
                      JPG, PNG o WEBP (máx. 5MB, 100x100px - 2000x2000px)
                    </div>
                  </label>
                </div>
              ) : (
                <div className={styles['logo-preview']}>
                  <img src={logoPreview} alt="Preview logo" className={styles['preview-image']} />
                  <button
                    type="button"
                    onClick={handleRemoveLogo}
                    className={styles['remove-logo-btn']}
                  >
                    ✕ Eliminar
                  </button>
                </div>
              )}
              
              {errors.logo && (
                <span className={styles['error-message']}>{errors.logo}</span>
              )}
            </div>
          </form>

          {/* Footer */}
          <div className={styles['modal-footer']}>
            <button
              type="button"
              onClick={onClose}
              className={styles['btn-secondary']}
            >
              {labels.buttons.cancel}
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className={styles['btn-primary']}
              disabled={isLoading}
            >
              {labels.buttons.continue} →
            </button>
          </div>
        </div>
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
    </>
  );
};

export default CreateOrganizationModal;
