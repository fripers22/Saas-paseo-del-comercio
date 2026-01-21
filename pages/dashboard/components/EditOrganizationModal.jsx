import React, { useState, useEffect } from 'react';
import { 
  getOrganization, 
  updateOrganization, 
  uploadOrganizationLogo, 
  getOrganizationLogo 
} from '@/store/data/organizationData';
import styles from './EditOrganizationModal.module.css';

/**
 * EditOrganizationModal - Modal para editar organización existente
 * Pre-popula datos y permite actualizar nombre, tipo, descripción y logo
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

  // Cargar datos de la organización cuando el modal se abre
  useEffect(() => {
    if (isOpen) {
      const org = getOrganization();
      const logo = getOrganizationLogo();
      
      if (org) {
        setOrganization(org);
        setFormData({
          nombre: org.nombre || '',
          tipo: org.tipo || '',
          descripcion: org.descripcion || '',
          logo: null
        });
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

  // Actualizar organización
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsLoading(true);
    
    try {
      // Actualizar datos de organización
      const updated = updateOrganization({
        nombre: formData.nombre.trim(),
        tipo: formData.tipo.trim(),
        descripcion: formData.descripcion.trim()
      });
      
      // Actualizar logo si se cambió
      if (formData.logo && logoPreview) {
        uploadOrganizationLogo(logoPreview, `Logo de ${formData.nombre}`);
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
          <h2>✏️ Editar Organización</h2>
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
              Nombre de la Organización <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={errors.nombre ? styles.inputError : ''}
              placeholder="ej: Mi Emprendimiento Tech"
              maxLength={100}
              disabled={isLoading}
            />
            {errors.nombre && (
              <span className={styles.errorText}>{errors.nombre}</span>
            )}
            <span className={styles.charCount}>{formData.nombre.length}/100</span>
          </div>

          {/* Tipo */}
          <div className={styles.formGroup}>
            <label htmlFor="tipo">
              Tipo de Organización <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              id="tipo"
              name="tipo"
              value={formData.tipo}
              onChange={handleChange}
              className={errors.tipo ? styles.inputError : ''}
              placeholder="ej: Emprendimiento, Empresa, Equipo"
              maxLength={50}
              disabled={isLoading}
            />
            {errors.tipo && (
              <span className={styles.errorText}>{errors.tipo}</span>
            )}
            <span className={styles.charCount}>{formData.tipo.length}/50</span>
          </div>

          {/* Descripción */}
          <div className={styles.formGroup}>
            <label htmlFor="descripcion">
              Descripción <span className={styles.required}>*</span>
            </label>
            <textarea
              id="descripcion"
              name="descripcion"
              value={formData.descripcion}
              onChange={handleChange}
              className={errors.descripcion ? styles.inputError : ''}
              placeholder="Describe brevemente tu organización, sus objetivos y actividades..."
              rows={4}
              maxLength={500}
              disabled={isLoading}
            />
            {errors.descripcion && (
              <span className={styles.errorText}>{errors.descripcion}</span>
            )}
            <span className={styles.charCount}>{formData.descripcion.length}/500</span>
          </div>

          {/* Logo */}
          <div className={styles.formGroup}>
            <label>Logo de la Organización (opcional)</label>
            
            {!logoPreview ? (
              <div className={styles.logoUploadArea}>
                <input
                  type="file"
                  id="logo-upload"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleLogoChange}
                  className={styles.fileInput}
                  disabled={isLoading}
                />
                <label htmlFor="logo-upload" className={styles.uploadLabel}>
                  <div className={styles.uploadIcon}>📷</div>
                  <div className={styles.uploadText}>
                    <strong>Clic para subir</strong> o arrastra y suelta
                  </div>
                  <div className={styles.uploadHint}>
                    JPG, PNG o WEBP (máx. 5MB, 100x100px - 2000x2000px)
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
                  ✕ Eliminar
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
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className={styles.submitButton}
            disabled={isLoading}
          >
            {isLoading ? 'Guardando...' : '💾 Guardar Cambios'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EditOrganizationModal;
