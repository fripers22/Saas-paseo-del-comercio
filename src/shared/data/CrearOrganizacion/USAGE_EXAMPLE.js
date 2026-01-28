// ============================================
// EJEMPLO DE USO - DATOS CENTRALIZADOS DE ORGANIZACIÓN
// src/shared/data/CrearOrganizacion/USAGE_EXAMPLE.js
// ============================================

/**
 * Este archivo muestra cómo usar los datos centralizados
 * del formulario de organización en tus componentes.
 */

// ==========================================
// EJEMPLO 1: CreateOrganizationModal
// ==========================================

import React, { useState, useEffect } from 'react';
import {
  initialOrganizationData,
  organizationConfig,
  placeholders,
  labels,
  helpTexts,
  validateOrganizationForm,
  validateLogoFile,
  mapFormDataToDatabase,
  getCharCount
} from '@/shared/data/CrearOrganizacion/organizationFormData';

const CreateOrganizationModalExample = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState(initialOrganizationData);
  const [errors, setErrors] = useState({});
  const [logoPreview, setLogoPreview] = useState(null);

  // Manejar cambios en inputs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Limpiar error al escribir
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Manejar subida de logo
  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validar con función centralizada
    const validation = await validateLogoFile(file);
    
    if (!validation.isValid) {
      setErrors(prev => ({ ...prev, logo: validation.error }));
      return;
    }

    // Actualizar estado
    setFormData(prev => ({ ...prev, logo: file }));
    setLogoPreview(validation.preview);
    setErrors(prev => ({ ...prev, logo: '' }));
  };

  // Enviar formulario
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validar con función centralizada
    const validation = validateOrganizationForm(formData);
    
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Mapear datos para BD
    const dbData = mapFormDataToDatabase(formData, userId);
    
    // Enviar a API
    createOrganization(dbData)
      .then(() => onSuccess())
      .catch((error) => console.error(error));
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Nombre */}
      <div>
        <label>
          {labels.fields.nombre} <span>{labels.required}</span>
        </label>
        <input
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          placeholder={placeholders.nombre}
          maxLength={organizationConfig.maxLength.nombre}
        />
        {errors.nombre && <span className="error">{errors.nombre}</span>}
        <span className="char-count">
          {getCharCount(formData.nombre.length, organizationConfig.maxLength.nombre)}
        </span>
        <small>{helpTexts.nombre}</small>
      </div>

      {/* Tipo */}
      <div>
        <label>
          {labels.fields.tipo} <span>{labels.required}</span>
        </label>
        <input
          name="tipo"
          value={formData.tipo}
          onChange={handleChange}
          placeholder={placeholders.tipo}
          maxLength={organizationConfig.maxLength.tipo}
        />
        {errors.tipo && <span className="error">{errors.tipo}</span>}
        <span className="char-count">
          {getCharCount(formData.tipo.length, organizationConfig.maxLength.tipo)}
        </span>
      </div>

      {/* Email */}
      <div>
        <label>{labels.fields.email_anfitrion}</label>
        <input
          type="email"
          name="email_anfitrion"
          value={formData.email_anfitrion}
          readOnly
          title={helpTexts.readOnly}
        />
        <small>{helpTexts.email_anfitrion}</small>
      </div>

      {/* Descripción */}
      <div>
        <label>
          {labels.fields.descripcion} <span>{labels.required}</span>
        </label>
        <textarea
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          placeholder={placeholders.descripcion}
          maxLength={organizationConfig.maxLength.descripcion}
          rows={4}
        />
        {errors.descripcion && <span className="error">{errors.descripcion}</span>}
        <span className="char-count">
          {getCharCount(formData.descripcion.length, organizationConfig.maxLength.descripcion)}
        </span>
      </div>

      {/* Logo */}
      <div>
        <label>{labels.fields.logo} {labels.optional}</label>
        {!logoPreview ? (
          <input
            type="file"
            accept={organizationConfig.logo.allowedFormats.join(',')}
            onChange={handleLogoChange}
          />
        ) : (
          <div>
            <img src={logoPreview} alt="Preview" />
            <button type="button" onClick={() => {
              setFormData(prev => ({ ...prev, logo: null }));
              setLogoPreview(null);
            }}>
              {labels.buttons.removeLogo}
            </button>
          </div>
        )}
        {errors.logo && <span className="error">{errors.logo}</span>}
        <small>{helpTexts.logo}</small>
      </div>

      {/* Botones */}
      <button type="button" onClick={onClose}>
        {labels.buttons.cancel}
      </button>
      <button type="submit">
        {labels.buttons.create}
      </button>
    </form>
  );
};

// ==========================================
// EJEMPLO 2: EditOrganizationModal
// ==========================================

import { mapDatabaseToFormData } from '@/shared/data/CrearOrganizacion/organizationFormData';

const EditOrganizationModalExample = ({ organization, onClose, onSuccess }) => {
  // Cargar datos existentes usando función de mapeo
  const [formData, setFormData] = useState(() => 
    mapDatabaseToFormData(organization)
  );
  const [errors, setErrors] = useState({});

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validar
    const validation = validateOrganizationForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    // Mapear para BD
    const dbData = mapFormDataToDatabase(formData, userId);
    
    // Actualizar
    await updateOrganization(organization.id, dbData);
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* ... campos similares al ejemplo 1 ... */}
      <button type="submit">
        {labels.buttons.update}
      </button>
    </form>
  );
};

// ==========================================
// EJEMPLO 3: Usar tipos de organización
// ==========================================

import { organizationTypes } from '@/shared/data/CrearOrganizacion/organizationFormData';

const OrganizationTypeSelect = ({ value, onChange }) => {
  return (
    <select name="tipo" value={value} onChange={onChange}>
      <option value="">Selecciona un tipo</option>
      {organizationTypes.map(type => (
        <option key={type.value} value={type.value}>
          {type.label}
        </option>
      ))}
    </select>
  );
};

// ==========================================
// EJEMPLO 4: Validación individual de campos
// ==========================================

import {
  validateNombre,
  validateTipo,
  validateDescripcion
} from '@/shared/data/CrearOrganizacion/organizationFormData';

const ValidatedInput = ({ name, value, onChange }) => {
  const [error, setError] = useState('');

  const handleBlur = () => {
    let validation;
    
    switch(name) {
      case 'nombre':
        validation = validateNombre(value);
        break;
      case 'tipo':
        validation = validateTipo(value);
        break;
      case 'descripcion':
        validation = validateDescripcion(value);
        break;
      default:
        return;
    }

    if (!validation.isValid) {
      setError(validation.error);
    } else {
      setError('');
    }
  };

  return (
    <div>
      <input
        name={name}
        value={value}
        onChange={(e) => {
          onChange(e);
          setError(''); // Limpiar error al escribir
        }}
        onBlur={handleBlur}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
};

// ==========================================
// EJEMPLO 5: Importar desde el index central
// ==========================================

// También puedes importar desde el index central de shared/data
import {
  initialOrganizationData,
  organizationConfig,
  validateOrganizationForm,
  mapOrganizationToDatabase
} from '@/shared/data';

// Usar de la misma manera que en los ejemplos anteriores

// ==========================================
// EJEMPLO 6: Detectar cambios sin guardar
// ==========================================

import { hasUnsavedChanges } from '@/shared/data/CrearOrganizacion/organizationFormData';

const OrganizationFormWithWarning = () => {
  const [originalData, setOriginalData] = useState(initialOrganizationData);
  const [formData, setFormData] = useState(initialOrganizationData);

  useEffect(() => {
    // Detectar cambios al intentar salir
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges(originalData, formData)) {
        e.preventDefault();
        e.returnValue = '¿Seguro que quieres salir? Tienes cambios sin guardar.';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [originalData, formData]);

  // ... resto del componente
};

// ==========================================
// EJEMPLO 7: Resetear formulario
// ==========================================

import { resetForm } from '@/shared/data/CrearOrganizacion/organizationFormData';

const OrganizationFormWithReset = ({ userEmail }) => {
  const [formData, setFormData] = useState(() => resetForm(userEmail));

  const handleClear = () => {
    if (confirm('¿Seguro que quieres limpiar el formulario?')) {
      setFormData(resetForm(userEmail));
    }
  };

  return (
    <form>
      {/* ... campos ... */}
      <button type="button" onClick={handleClear}>
        {labels.buttons.clearForm}
      </button>
    </form>
  );
};

// ==========================================
// EJEMPLO 8: Mensajes de éxito/error
// ==========================================

import { validationMessages } from '@/shared/data/CrearOrganizacion/organizationFormData';

const OrganizationFormWithFeedback = () => {
  const [message, setMessage] = useState(null);

  const handleSubmit = async (data) => {
    try {
      await createOrganization(data);
      setMessage({
        type: 'success',
        text: validationMessages.general.createSuccess
      });
    } catch (error) {
      setMessage({
        type: 'error',
        text: validationMessages.general.createError
      });
    }
  };

  return (
    <div>
      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.text}
        </div>
      )}
      {/* ... formulario ... */}
    </div>
  );
};

export {
  CreateOrganizationModalExample,
  EditOrganizationModalExample,
  OrganizationTypeSelect,
  ValidatedInput,
  OrganizationFormWithWarning,
  OrganizationFormWithReset,
  OrganizationFormWithFeedback
};
