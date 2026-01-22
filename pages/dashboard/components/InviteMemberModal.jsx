import React, { useState, useEffect } from 'react';
import { inviteMember, isEmailDuplicate, MAX_MEMBERS, ROLES } from '@/store/data/organizationData';
import styles from './InviteMemberModal.module.css';

/**
 * InviteMemberModal - Modal para invitar nuevos miembros a la organización
 * Validación de límite de miembros, emails duplicados y formato de email
 */
const InviteMemberModal = ({ isOpen, onClose, onSuccess, currentMembersCount = 0 }) => {
  const [formData, setFormData] = useState({
    email: '',
    nombre: '',
    rol_id: ROLES.CLIENTE
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        email: '',
        nombre: '',
        rol_id: ROLES.CLIENTE
      });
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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'rol_id' ? parseInt(value) : value
    }));
    
    // Limpiar error del campo al escribir
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // Validar límite de miembros
    if (currentMembersCount >= MAX_MEMBERS) {
      newErrors.general = `Has alcanzado el límite máximo de ${MAX_MEMBERS} miembros`;
      setErrors(newErrors);
      return false;
    }

    // Validar email
    if (!formData.email.trim()) {
      newErrors.email = 'El email es obligatorio';
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newErrors.email = 'Formato de email inválido';
      } else if (isEmailDuplicate(formData.email)) {
        newErrors.email = 'Este email ya pertenece a la organización';
      }
    }

    // Validar nombre
    if (!formData.nombre.trim()) {
      newErrors.nombre = 'El nombre es obligatorio';
    } else if (formData.nombre.trim().length < 3) {
      newErrors.nombre = 'El nombre debe tener al menos 3 caracteres';
    }

    // Validar rol
    if (!formData.rol_id || ![ROLES.CLIENTE, ROLES.EMPRENDEDOR].includes(formData.rol_id)) {
      newErrors.rol_id = 'Selecciona un rol válido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsLoading(true);
    
    try {
      const result = inviteMember({
        email: formData.email.trim(),
        nombre: formData.nombre.trim(),
        rol_id: formData.rol_id
      });

      if (result.success) {
        onSuccess(result.member);
        onClose();
      } else {
        setErrors({ general: result.error || 'Error al invitar al miembro' });
      }
    } catch (error) {
      setErrors({ general: 'Error inesperado al procesar la invitación' });
      console.error('Error inviting member:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Invitar Nuevo Miembro</h2>
          <button 
            className={styles.closeButton}
            onClick={onClose}
            type="button"
            aria-label="Cerrar modal"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.modalContent}>
          {errors.general && (
            <div className={styles.errorBanner}>
              {errors.general}
            </div>
          )}

          <div className={styles.infoBox}>
            <p>📨 Se enviará una invitación al email proporcionado</p>
            <p className={styles.memberCount}>
              Miembros actuales: {currentMembersCount}/{MAX_MEMBERS}
            </p>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="email">
              Email <span className={styles.required}>*</span>
            </label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? styles.inputError : ''}
              placeholder="ejemplo@correo.com"
              disabled={isLoading}
              autoComplete="email"
            />
            {errors.email && <span className={styles.errorText}>{errors.email}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="nombre">
              Nombre Completo <span className={styles.required}>*</span>
            </label>
            <input
              type="text"
              id="nombre"
              name="nombre"
              value={formData.nombre}
              onChange={handleChange}
              className={errors.nombre ? styles.inputError : ''}
              placeholder="Juan Pérez"
              disabled={isLoading}
              autoComplete="name"
              maxLength={100}
            />
            {errors.nombre && <span className={styles.errorText}>{errors.nombre}</span>}
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="rol_id">
              Rol <span className={styles.required}>*</span>
            </label>
            <select
              id="rol_id"
              name="rol_id"
              value={formData.rol_id}
              onChange={handleChange}
              className={errors.rol_id ? styles.inputError : ''}
              disabled={isLoading}
            >
              <option value={ROLES.CLIENTE}>Cliente</option>
              <option value={ROLES.EMPRENDEDOR}>Emprendedor</option>
            </select>
            {errors.rol_id && <span className={styles.errorText}>{errors.rol_id}</span>}
            <p className={styles.helperText}>
              {formData.rol_id === ROLES.EMPRENDEDOR 
                ? '🏪 Los emprendedores pueden gestionar tiendas y productos' 
                : '👤 Los clientes tienen acceso limitado a la organización'}
            </p>
          </div>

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
              type="submit"
              className={styles.submitButton}
              disabled={isLoading || currentMembersCount >= MAX_MEMBERS}
            >
              {isLoading ? 'Invitando...' : '📧 Enviar Invitación'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InviteMemberModal;
