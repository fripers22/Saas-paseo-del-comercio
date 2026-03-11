// ============================================
// DATOS CENTRALIZADOS - CREAR ORGANIZACIÓN
// src/shared/data/CrearOrganizacion/organizationFormData.js
// ============================================

// ==========================================
// 1. ESTRUCTURA DE DATOS DEL FORMULARIO
// ==========================================

export const initialOrganizationData = {
  nombre: '',
  tipo: '',
  email_anfitrion: '',
  descripcion: '',
  logo: null,
  organizacion_redes_sociales: {
    facebook: '',
    instagram: '',
    tiktok: ''
  }
};

export const exampleOrganizationData = {
  nombre: 'Emprendedores Tech Santander',
  tipo: 'Asociación',
  email_anfitrion: '', // Se llena automáticamente con el usuario actual
  descripcion: 'Asociación de emprendedores tecnológicos de Santander dedicada a fomentar la innovación, el desarrollo de software y la colaboración entre profesionales del sector.',
  logo: null
};

// ==========================================
// 2. TIPOS DE ORGANIZACIÓN DISPONIBLES
// ==========================================
// Estos valores deben coincidir exactamente con el enum tipo_organizacion en la BD

export const organizationTypes = [
  { value: 'fundacion', label: 'Fundación' },
  { value: 'asociacion', label: 'Asociación' },
  { value: 'cooperativa', label: 'Cooperativa' },
  { value: 'empresa', label: 'Empresa' },
  { value: 'comunidad', label: 'Comunidad' },
  { value: 'otro', label: 'Otro' }
];

// ==========================================
// 3. CONFIGURACIONES Y LÍMITES
// ==========================================

export const organizationConfig = {
  // Límites de caracteres
  maxLength: {
    nombre: 100,
    tipo: 50,
    descripcion: 500,
    email: 255,
    socialMediaUrl: 300 // URLs de redes sociales
  },
  
  // Límites mínimos
  minLength: {
    nombre: 3,
    tipo: 3,
    descripcion: 10
  },
  
  // Redes sociales permitidas
  socialMedia: {
    allowed: ['facebook', 'instagram', 'tiktok'],
    facebook: {
      pattern: /^(https?:\/\/)?(www\.)?facebook\.com\/.+$/,
      placeholder: 'https://facebook.com/tu-pagina'
    },
    instagram: {
      pattern: /^(https?:\/\/)?(www\.)?instagram\.com\/.+$/,
      placeholder: 'https://instagram.com/tu-usuario'
    },
    tiktok: {
      pattern: /^(https?:\/\/)?(www\.)?tiktok\.com\/.+$/,
      placeholder: 'https://tiktok.com/@tu-usuario'
    }
  },
  
  // Límites de imagen
  logo: {
    maxSizeMB: 5,
    maxSizeBytes: 5 * 1024 * 1024,
    minWidth: 100,
    minHeight: 100,
    maxWidth: 2000,
    maxHeight: 2000,
    allowedFormats: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
    allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp']
  },
  
  // Límites de miembros
  members: {
    min: 1, // Mínimo el anfitrión
    max: 50, // Máximo de miembros por organización
    maxInvitationsPending: 10
  }
};

// ==========================================
// 4. PLACEHOLDERS
// ==========================================

export const placeholders = {
  nombre: 'ej: Mi Emprendimiento Tech',
  tipo: 'ej: Emprendimiento, Empresa, Equipo',
  email_anfitrion: 'tu-email@ejemplo.com',
  descripcion: 'Describe brevemente tu organización, sus objetivos y actividades...',
  facebook: 'https://facebook.com/tu-pagina',
  instagram: 'https://instagram.com/tu-usuario',
  tiktok: 'https://tiktok.com/@tu-usuario'
};

// ==========================================
// 5. TEXTOS DE AYUDA (HINTS)
// ==========================================

export const helpTexts = {
  nombre: 'Nombre descriptivo de tu organización (máx. 100 caracteres)',
  tipo: 'Tipo de organización: Asociación, Fundación, Cooperativa, etc.',
  email_anfitrion: 'Este es tu email registrado',
  descripcion: 'Describe los objetivos, actividades y propósito de tu organización',
  logo: 'JPG, PNG o WEBP (máx. 5MB, 100x100px - 2000x2000px)',
  logoOptional: 'Logo de la organización (opcional)',
  readOnly: 'El email del anfitrión no puede modificarse',
  facebook: 'URL de tu página de Facebook (opcional)',
  instagram: 'URL de tu perfil de Instagram (opcional)',
  tiktok: 'URL de tu perfil de TikTok (opcional)'
};

// ==========================================
// 6. MENSAJES DE VALIDACIÓN
// ==========================================

export const validationMessages = {
  // Nombre
  nombre: {
    required: 'El nombre es requerido',
    tooShort: (min) => `El nombre debe tener al menos ${min} caracteres`,
    tooLong: (max) => `Máximo ${max} caracteres`,
    invalid: 'El nombre contiene caracteres no válidos'
  },
  
  // Tipo
  tipo: {
    required: 'El tipo de organización es requerido',
    tooShort: (min) => `El tipo debe tener al menos ${min} caracteres`,
    tooLong: (max) => `Máximo ${max} caracteres`
  },
  
  // Email
  email_anfitrion: {
    required: 'El email del anfitrión es requerido',
    invalid: 'Formato de email inválido'
  },
  
  // Descripción
  descripcion: {
    required: 'La descripción es requerida',
    tooShort: (min) => `La descripción debe tener al menos ${min} caracteres`,
    tooLong: (max) => `Máximo ${max} caracteres`
  },
  
  // Redes Sociales
  socialMedia: {
    invalidUrl: (red) => `URL de ${red} no válida. Debe ser una URL completa (ej: https://...`,
    tooLong: (max) => `Máximo ${max} caracteres`,
    facebook: {
      invalidUrl: 'URL de Facebook no válida. Debe comenzar con https://facebook.com/'
    },
    instagram: {
      invalidUrl: 'URL de Instagram no válida. Debe comenzar con https://instagram.com/'
    },
    tiktok: {
      invalidUrl: 'URL de TikTok no válida. Debe comenzar con https://tiktok.com/'
    }
  },
  
  // Logo
  logo: {
    formatInvalid: 'Formato no válido. Solo se aceptan .jpg, .png y .webp',
    tooLarge: (maxMB) => `El archivo es muy grande. Máximo ${maxMB}MB`,
    dimensionsTooSmall: (minW, minH) => `Dimensiones muy pequeñas. Mínimo ${minW}x${minH}px`,
    dimensionsTooLarge: (maxW, maxH) => `Dimensiones muy grandes. Máximo ${maxW}x${maxH}px`
  },
  
  // Mensajes generales
  general: {
    createSuccess: '✅ Organización creada exitosamente',
    createError: '❌ Error al crear la organización. Por favor, intenta de nuevo.',
    updateSuccess: '✅ Organización actualizada exitosamente',
    updateError: '❌ Error al actualizar la organización.',
    noPermission: 'No tienes permisos para realizar esta acción',
    loadError: 'Error al cargar los datos de la organización'
  }
};

// ==========================================
// 7. LABELS Y TÍTULOS
// ==========================================

export const labels = {
  // Títulos de sección
  sections: {
    create: 'Crear Organización',
    edit: 'Editar Organización',
    manage: 'Gestionar Organización',
    members: 'Miembros',
    settings: 'Configuración'
  },
  
  // Campos del formulario
  fields: {
    nombre: 'Nombre de la Organización',
    tipo: 'Tipo de Organización',
    email_anfitrion: 'Email del Anfitrión',
    descripcion: 'Descripción',
    logo: 'Logo de la Organización'
  },
  
  // Indicadores requeridos
  required: '*',
  optional: '(opcional)',
  
  // Botones
  buttons: {
    create: 'Crear Organización',
    update: 'Guardar Cambios',
    cancel: 'Cancelar',
    continue: 'Continuar',
    accept: 'Aceptar',
    close: 'Cerrar',
    edit: 'Editar',
    delete: 'Eliminar',
    invite: 'Invitar Miembro',
    remove: 'Eliminar',
    removeLogo: 'Eliminar',
    uploadLogo: 'Subir Logo',
    fillExample: 'Llenar con Ejemplo',
    clearForm: 'Limpiar Formulario'
  },
  
  // Estados
  states: {
    loading: 'Cargando...',
    saving: 'Guardando...',
    uploading: 'Subiendo...',
    processing: 'Procesando...'
  }
};

// ==========================================
// 8. ICONOS Y EMOJIS
// ==========================================

export const icons = {
  organization: '🏢',
  create: '+',
  edit: '✏️',
  delete: '🗑️',
  members: '👥',
  invite: '✉️',
  settings: '⚙️',
  logo: '📷',
  success: '✅',
  error: '❌',
  warning: '⚠️',
  info: 'ℹ️',
  lock: '🔒'
};

// ==========================================
// 9. REGLAS DE VALIDACIÓN
// ==========================================

/**
 * Valida el nombre de la organización
 * @param {string} nombre - Nombre a validar
 * @returns {object} { isValid: boolean, error: string }
 */
export const validateNombre = (nombre) => {
  // Extraer string de forma segura
  const nombreStr = typeof nombre === 'string' ? nombre.trim() : String(nombre || '').trim();
  
  if (!nombreStr) {
    return { isValid: false, error: validationMessages.nombre.required };
  }
  
  if (nombreStr.length < organizationConfig.minLength.nombre) {
    return { isValid: false, error: validationMessages.nombre.tooShort(organizationConfig.minLength.nombre) };
  }
  
  if (nombreStr.length > organizationConfig.maxLength.nombre) {
    return { isValid: false, error: validationMessages.nombre.tooLong(organizationConfig.maxLength.nombre) };
  }
  
  return { isValid: true, error: '' };
};

/**
 * Valida el tipo de organización
 * @param {string} tipo - Tipo a validar
 * @returns {object} { isValid: boolean, error: string }
 */
export const validateTipo = (tipo) => {
  // Extraer string de forma segura
  const tipoStr = typeof tipo === 'string' ? tipo.trim() : String(tipo || '').trim();
  
  if (!tipoStr) {
    return { isValid: false, error: validationMessages.tipo.required };
  }
  
  if (tipoStr.length < organizationConfig.minLength.tipo) {
    return { isValid: false, error: validationMessages.tipo.tooShort(organizationConfig.minLength.tipo) };
  }
  
  if (tipoStr.length > organizationConfig.maxLength.tipo) {
    return { isValid: false, error: validationMessages.tipo.tooLong(organizationConfig.maxLength.tipo) };
  }
  
  return { isValid: true, error: '' };
};

/**
 * Valida la descripción
 * @param {string} descripcion - Descripción a validar
 * @returns {object} { isValid: boolean, error: string }
 */
export const validateDescripcion = (descripcion) => {
  // Extraer string de forma segura
  const descripcionStr = typeof descripcion === 'string' ? descripcion.trim() : String(descripcion || '').trim();
  
  if (!descripcionStr) {
    return { isValid: false, error: validationMessages.descripcion.required };
  }
  
  if (descripcionStr.length < organizationConfig.minLength.descripcion) {
    return { isValid: false, error: validationMessages.descripcion.tooShort(organizationConfig.minLength.descripcion) };
  }
  
  if (descripcionStr.length > organizationConfig.maxLength.descripcion) {
    return { isValid: false, error: validationMessages.descripcion.tooLong(organizationConfig.maxLength.descripcion) };
  }
  
  return { isValid: true, error: '' };
};

/**
 * Valida una URL de red social
 * @param {string} url - URL a validar
 * @param {string} red - Nombre de la red social (facebook, instagram, tiktok)
 * @returns {object} { isValid: boolean, error: string }
 */
export const validateSocialMediaUrl = (url, red) => {
  // Si está vacía, es válida (opcional)
  if (!url || url.trim().length === 0) {
    return { isValid: true, error: '' };
  }
  
  const urlTrimmed = url.trim();
  
  // Validar que sea una URL válida
  const urlRegex = /^https?:\/\/.+/;
  if (!urlRegex.test(urlTrimmed)) {
    return { 
      isValid: false, 
      error: validationMessages.socialMedia[red]?.invalidUrl || validationMessages.socialMedia.invalidUrl(red)
    };
  }
  
  // Validar longitud
  if (urlTrimmed.length > organizationConfig.maxLength.socialMediaUrl) {
    return { 
      isValid: false, 
      error: validationMessages.socialMedia.tooLong(organizationConfig.maxLength.socialMediaUrl)
    };
  }
  
  return { isValid: true, error: '' };
};

/**
 * Valida todas las redes sociales
 * @param {object} redesSociales - Objeto con URLs de redes sociales
 * @returns {object} { isValid: boolean, errors: object }
 */
export const validateRedesSociales = (redesSociales) => {
  const errors = {};
  
  if (!redesSociales || typeof redesSociales !== 'object') {
    return { isValid: true, errors: {} }; // Opcional
  }
  
  for (const red of organizationConfig.socialMedia.allowed) {
    const validation = validateSocialMediaUrl(redesSociales[red] || '', red);
    if (!validation.isValid) {
      errors[red] = validation.error;
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

/**
 * Valida el formato del email
 * @param {string} email - Email a validar
 * @returns {object} { isValid: boolean, error: string }
 */
export const validateEmail = (email) => {
  // Extraer string de forma segura
  const emailStr = typeof email === 'string' ? email.trim() : String(email || '').trim();
  
  if (!emailStr) {
    return { isValid: false, error: validationMessages.email_anfitrion.required };
  }
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(emailStr)) {
    return { isValid: false, error: validationMessages.email_anfitrion.invalid };
  }
  
  return { isValid: true, error: '' };
};

/**
 * Valida el archivo de logo
 * @param {File} file - Archivo a validar
 * @returns {Promise<object>} { isValid: boolean, error: string }
 */
export const validateLogoFile = (file) => {
  return new Promise((resolve) => {
    // Validar formato
    if (!organizationConfig.logo.allowedFormats.includes(file.type)) {
      resolve({ 
        isValid: false, 
        error: validationMessages.logo.formatInvalid 
      });
      return;
    }
    
    // Validar tamaño
    if (file.size > organizationConfig.logo.maxSizeBytes) {
      resolve({ 
        isValid: false, 
        error: validationMessages.logo.tooLarge(organizationConfig.logo.maxSizeMB) 
      });
      return;
    }
    
    // Validar dimensiones
    const img = new Image();
    const reader = new FileReader();
    
    reader.onload = (e) => {
      img.src = e.target.result;
      
      img.onload = () => {
        const { minWidth, minHeight, maxWidth, maxHeight } = organizationConfig.logo;
        
        if (img.width < minWidth || img.height < minHeight) {
          resolve({ 
            isValid: false, 
            error: validationMessages.logo.dimensionsTooSmall(minWidth, minHeight) 
          });
          return;
        }
        
        if (img.width > maxWidth || img.height > maxHeight) {
          resolve({ 
            isValid: false, 
            error: validationMessages.logo.dimensionsTooLarge(maxWidth, maxHeight) 
          });
          return;
        }
        
        resolve({ isValid: true, error: '', preview: e.target.result });
      };
      
      img.onerror = () => {
        resolve({ isValid: false, error: 'Error al cargar la imagen' });
      };
    };
    
    reader.onerror = () => {
      resolve({ isValid: false, error: 'Error al leer el archivo' });
    };
    
    reader.readAsDataURL(file);
  });
};

/**
 * Valida todo el formulario de organización
 * @param {object} formData - Datos del formulario
 * @returns {object} { isValid: boolean, errors: object }
 */
export const validateOrganizationForm = (formData) => {
  const errors = {};
  
  // Validar nombre
  const nombreValidation = validateNombre(formData.nombre);
  if (!nombreValidation.isValid) {
    errors.nombre = nombreValidation.error;
  }
  
  // Validar tipo
  const tipoValidation = validateTipo(formData.tipo);
  if (!tipoValidation.isValid) {
    errors.tipo = tipoValidation.error;
  }
  
  // Validar descripción
  const descripcionValidation = validateDescripcion(formData.descripcion);
  if (!descripcionValidation.isValid) {
    errors.descripcion = descripcionValidation.error;
  }
  
  // Validar email (si no está readonly)
  if (formData.email_anfitrion) {
    const emailValidation = validateEmail(formData.email_anfitrion);
    if (!emailValidation.isValid) {
      errors.email_anfitrion = emailValidation.error;
    }
  }
  
  // Validar redes sociales (opcional)
  if (formData.organizacion_redes_sociales) {
    const redesValidation = validateRedesSociales(formData.organizacion_redes_sociales);
    if (!redesValidation.isValid) {
      errors.organizacion_redes_sociales = redesValidation.errors;
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// ==========================================
// 10. FUNCIONES DE MAPEO A BASE DE DATOS
// ==========================================

/**
 * Transforma los datos del formulario al formato esperado por la base de datos
 * @param {object} formData - Datos del formulario
 * @param {string} userId - ID del usuario (anfitrión)
 * @returns {object} Datos formateados para la BD
 */
export const mapFormDataToDatabase = (formData, userId) => {
  // Sanitizar textos para prevenir XSS
  const sanitizarTexto = (texto) => {
    if (!texto) return texto;
    return texto
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .trim();
  };

  // Filtrar redes sociales vacías
  const redesSociales = {};
  if (formData.organizacion_redes_sociales) {
    for (const [red, url] of Object.entries(formData.organizacion_redes_sociales)) {
      if (url && url.trim().length > 0) {
        redesSociales[red] = url.trim();
      }
    }
  }

  return {
    organizacion: {
      nombre: sanitizarTexto(formData.nombre),
      tipo: sanitizarTexto(formData.tipo),
      descripcion: sanitizarTexto(formData.descripcion),
      email_anfitrion: formData.email_anfitrion.trim(),
      anfitrion_id: userId,
      organizacion_redes_sociales: Object.keys(redesSociales).length > 0 ? redesSociales : null
    },
    logo: formData.logo ? {
      archivo: formData.logo,
      tipo_imagen: 'logo',
      alt_text: `Logo de ${sanitizarTexto(formData.nombre)}`,
      orden: 1,
      activa: true
    } : null
  };
};

/**
 * Transforma los datos de la base de datos al formato del formulario
 * @param {object} dbData - Datos de la base de datos
 * @returns {object} Datos formateados para el formulario
 */
export const mapDatabaseToFormData = (dbData) => {
  return {
    nombre: dbData.nombre || '',
    tipo: dbData.tipo || '',
    email_anfitrion: dbData.email_anfitrion || '',
    descripcion: dbData.descripcion || '',
    logo: null // El logo se maneja separadamente como preview
  };
};

// ==========================================
// 11. UTILIDADES
// ==========================================

/**
 * Genera un contador de caracteres formateado
 * @param {number} current - Cantidad actual de caracteres
 * @param {number} max - Máximo de caracteres permitidos
 * @returns {string} Texto formateado "X/Y"
 */
export const getCharCount = (current, max) => {
  return `${current}/${max}`;
};

/**
 * Verifica si el formulario tiene cambios sin guardar
 * @param {object} originalData - Datos originales
 * @param {object} currentData - Datos actuales
 * @returns {boolean} true si hay cambios
 */
export const hasUnsavedChanges = (originalData, currentData) => {
  return JSON.stringify(originalData) !== JSON.stringify(currentData);
};

/**
 * Resetea el formulario a su estado inicial
 * @param {string} userEmail - Email del usuario actual
 * @returns {object} Datos iniciales del formulario
 */
export const resetForm = (userEmail = '') => {
  return {
    ...initialOrganizationData,
    email_anfitrion: userEmail
  };
};
