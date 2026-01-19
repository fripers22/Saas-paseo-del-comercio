import React, { useState, useEffect } from 'react';
import { getCurrentUser, createOrganization, uploadOrganizationLogo } from '@/store/data/organizationData';
import PoliciesModal from './PoliciesModal';
import styles from './CreateOrganizationModal.module.css';

/**
 * CreateOrganizationModal - Modal para crear una nueva organización
 * Formulario con validación manual siguiendo el patrón de CreateProductModal
 */
const CreateOrganizationModal = ({ isOpen, onClose, onSuccess }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [formData, setFormData] = useState({
    nombre: '',
    tipo: '',
    email_anfitrion: '',
    descripcion: '',
    logo: null
  });
  const [errors, setErrors] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);
  const [showPolicies, setShowPolicies] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const user = getCurrentUser();
    setCurrentUser(user);
    setFormData(prev => ({
      ...prev,
      email_anfitrion: user?.email || ''
    }));
  }, []);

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

  // Manejar subida de logo
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    
    if (file) {
      // Validar formato
      const validFormats = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validFormats.includes(file.type)) {
        setErrors(prev => ({
          ...prev,
          logo: 'Formato no válido. Solo se aceptan .jpg, .png y .webp'
        }));
        return;
      }
      
      // Validar tamaño (máx 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          logo: 'El archivo es muy grande. Máximo 5MB'
        }));
        return;
      }
      
      // Validar dimensiones
      const img = new Image();
      const reader = new FileReader();
      
      reader.onload = (e) => {
        img.src = e.target.result;
        
        img.onload = () => {
          if (img.width < 100 || img.height < 100) {
            setErrors(prev => ({
              ...prev,
              logo: 'Dimensiones muy pequeñas. Mínimo 100x100px'
            }));
            return;
          }
          
          if (img.width > 2000 || img.height > 2000) {
            setErrors(prev => ({
              ...prev,
              logo: 'Dimensiones muy grandes. Máximo 2000x2000px'
            }));
            return;
          }
          
          // Todo OK
          setFormData(prev => ({
            ...prev,
            logo: file
          }));
          setLogoPreview(e.target.result);
          setErrors(prev => ({
            ...prev,
            logo: ''
          }));
        };
      };
      
      reader.readAsDataURL(file);
    }
  };

  // Eliminar logo
  const handleRemoveLogo = () => {
    setFormData(prev => ({
      ...prev,
      logo: null
    }));
    setLogoPreview(null);
  };

  // Validar formulario
  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es requerido';
    } else if (formData.nombre.length > 100) {
      newErrors.nombre = 'Máximo 100 caracteres';
    }
    
    if (!formData.tipo.trim()) {
      newErrors.tipo = 'El tipo de organización es requerido';
    } else if (formData.tipo.length > 50) {
      newErrors.tipo = 'Máximo 50 caracteres';
    }
    
    if (!formData.descripcion.trim()) {
      newErrors.descripcion = 'La descripción es requerida';
    } else if (formData.descripcion.length > 500) {
      newErrors.descripcion = 'Máximo 500 caracteres';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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
      // Crear organización
      const newOrg = createOrganization({
        nombre: formData.nombre,
        tipo: formData.tipo,
        email_anfitrion: formData.email_anfitrion,
        descripcion: formData.descripcion
      });
      
      // Subir logo si hay
      if (formData.logo && logoPreview) {
        uploadOrganizationLogo(logoPreview, `Logo de ${formData.nombre}`);
      }
      
      // Notificar éxito
      if (onSuccess) {
        onSuccess(newOrg);
      }
      
      setShowPolicies(false);
      onClose();
    } catch (error) {
      console.error('Error al crear organización:', error);
      alert('Error al crear la organización. Intenta nuevamente.');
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
                Nombre de la Organización <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                className={`${styles['form-input']} ${errors.nombre ? styles.error : ''}`}
                placeholder="ej: Mi Emprendimiento Tech"
                maxLength={100}
              />
              {errors.nombre && (
                <span className={styles['error-message']}>{errors.nombre}</span>
              )}
              <span className={styles['char-count']}>{formData.nombre.length}/100</span>
            </div>

            {/* Tipo */}
            <div className={styles['form-group']}>
              <label htmlFor="tipo" className={styles['form-label']}>
                Tipo de Organización <span className={styles.required}>*</span>
              </label>
              <input
                type="text"
                id="tipo"
                name="tipo"
                value={formData.tipo}
                onChange={handleChange}
                className={`${styles['form-input']} ${errors.tipo ? styles.error : ''}`}
                placeholder="ej: Emprendimiento, Empresa, Equipo"
                maxLength={50}
              />
              {errors.tipo && (
                <span className={styles['error-message']}>{errors.tipo}</span>
              )}
              <span className={styles['char-count']}>{formData.tipo.length}/50</span>
            </div>

            {/* Email anfitrión (readonly) */}
            <div className={styles['form-group']}>
              <label htmlFor="email_anfitrion" className={styles['form-label']}>
                Email del Anfitrión
              </label>
              <input
                type="email"
                id="email_anfitrion"
                name="email_anfitrion"
                value={formData.email_anfitrion}
                className={styles['form-input']}
                readOnly
                title="El email del anfitrión no puede modificarse"
              />
              <span className={styles['form-hint']}>Este es tu email registrado</span>
            </div>

            {/* Descripción */}
            <div className={styles['form-group']}>
              <label htmlFor="descripcion" className={styles['form-label']}>
                Descripción <span className={styles.required}>*</span>
              </label>
              <textarea
                id="descripcion"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                className={`${styles['form-textarea']} ${errors.descripcion ? styles.error : ''}`}
                placeholder="Describe brevemente tu organización, sus objetivos y actividades..."
                rows={4}
                maxLength={500}
              />
              {errors.descripcion && (
                <span className={styles['error-message']}>{errors.descripcion}</span>
              )}
              <span className={styles['char-count']}>{formData.descripcion.length}/500</span>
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
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className={styles['btn-primary']}
              disabled={isLoading}
            >
              Continuar →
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
