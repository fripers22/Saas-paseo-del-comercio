/**
 * Utilidades para validación y formateo de números de WhatsApp
 * Incluye validación de códigos de país y conversión a URLs wa.me
 */

/**
 * Códigos de país válidos soportados
 * Formato: { código: 'nombre del país' }
 */
export const VALID_COUNTRY_CODES = {
  '1': 'USA/Canadá',
  '34': 'España',
  '51': 'Perú',
  '52': 'México',
  '54': 'Argentina',
  '56': 'Chile',
  '57': 'Colombia',
  '58': 'Venezuela',
  '593': 'Ecuador',
  '598': 'Uruguay'
};

/**
 * Extrae el código de país de un número de teléfono
 * @param {string} phone - Número de teléfono (con o sin +)
 * @returns {string|null} - Código de país o null si no se encuentra
 */
export function extractCountryCode(phone) {
  if (!phone) return null;
  
  // Limpiar el número (solo dígitos)
  const cleaned = phone.replace(/[^\d]/g, '');
  
  // Intentar extraer código de país
  // Probar códigos de 1, 2 y 3 dígitos
  for (let length = 3; length >= 1; length--) {
    const code = cleaned.substring(0, length);
    if (VALID_COUNTRY_CODES[code]) {
      return code;
    }
  }
  
  return null;
}

/**
 * Valida si un número tiene un código de país válido
 * @param {string} phone - Número de teléfono a validar
 * @returns {boolean} - true si el código de país es válido
 */
export function isValidCountryCode(phone) {
  return extractCountryCode(phone) !== null;
}

/**
 * Limpia un número de teléfono dejando solo dígitos y el símbolo +
 * AGRESIVAMENTE elimina espacios y caracteres especiales
 * @param {string} phone - Número a limpiar
 * @returns {string} - Número limpio
 */
export function cleanPhoneNumber(phone) {
  if (!phone) return '';
  
  // Convertir a string si es necesario
  const phoneStr = String(phone);
  
  // PRIMERO: Eliminar espacios, guiones, paréntesis y otros caracteres
  let cleaned = phoneStr.replace(/[\s\-()]/g, '');
  
  // SEGUNDO: Mantener solo dígitos y el símbolo +
  cleaned = cleaned.replace(/[^\d+]/g, '');
  
  // Asegurar que solo haya un + al inicio
  if (cleaned.includes('+')) {
    cleaned = '+' + cleaned.replace(/\+/g, '');
  }
  
  return cleaned;
}

/**
 * Extrae el número de teléfono de una URL de WhatsApp
 * @param {string|Object} url - URL de WhatsApp (https://wa.me/...) o {url_imagen: 'url'} o {url: '...', phone: '...', valid: true}
 * @returns {string|null} - Número extraído o null
 */
export function extractPhoneFromURL(url) {
  // Extraer string de forma segura (maneja múltiples formatos)
  let urlStr = null;
  
  if (typeof url === 'string') {
    urlStr = url.trim();
  } else if (typeof url === 'object' && url) {
    // Formato antiguo: {url: '...', phone: '...', valid: true}
    if (url?.url) {
      urlStr = typeof url.url === 'string' ? url.url.trim() : null;
    }
    // Formato con url_imagen: {url_imagen: '...'}
    else if (url?.url_imagen) {
      urlStr = typeof url.url_imagen === 'string' ? url.url_imagen.trim() : null;
    }
  }
  
  if (!urlStr || !urlStr.includes('wa.me/')) return null;
  
  try {
    // Extraer la parte después de wa.me/
    const match = urlStr.match(/wa\.me\/([^?&#]+)/);
    if (match && match[1]) {
      let phone = match[1];
      
      // LIMPIAR ESPACIOS Y CARACTERES NO VÁLIDOS
      phone = phone.replace(/\s/g, ''); // Eliminar espacios
      phone = phone.replace(/[^\d+]/g, ''); // Eliminar caracteres excepto dígitos y +
      
      // Asegurar que tenga + al inicio (verificar tipo primero)
      if (typeof phone === 'string' && !phone.startsWith('+') && phone) {
        phone = '+' + phone;
      }
      return phone;
    }
  } catch (error) {
    console.error('Error extrayendo número de URL:', error);
  }
  
  return null;
}

/**
 * Valida y formatea un número/URL de WhatsApp
 * @param {string|Object} input - Número de teléfono, URL de WhatsApp, o objeto con formato antiguo
 * @returns {object} - { valid: boolean, phone: string|null, url: string|null, error: string|null }
 */
export function validateAndFormatWhatsApp(input) {
  // Caso especial: Si ya es un objeto con validación completa (formato antiguo)
  if (typeof input === 'object' && input !== null) {
    // Formato antiguo: {url: '...', phone: '...', valid: true, error: null}
    if (input?.valid === true && input?.url) {
      return {
        valid: true,
        phone: input.phone || null,
        url: input.url,
        error: null
      };
    }
    // Si valid === false, retornar error
    if (input?.valid === false) {
      return {
        valid: false,
        phone: null,
        url: null,
        error: input.error || 'Número de WhatsApp inválido'
      };
    }
  }

  // Extraer string de forma segura (maneja strings y objetos)
  let inputStr = null;
  if (typeof input === 'string') {
    inputStr = input.trim();
  } else if (typeof input === 'object' && input) {
    // Formato con url: {url: '...', ...}
    if (input?.url && typeof input.url === 'string') {
      inputStr = input.url.trim();
    }
    // Formato con url_imagen: {url_imagen: '...'}
    else if (input?.url_imagen && typeof input.url_imagen === 'string') {
      inputStr = input.url_imagen.trim();
    }
  }
  
  if (!inputStr) {
    return {
      valid: false,
      phone: null,
      url: null,
      error: 'El número de WhatsApp es obligatorio'
    };
  }
  
  let phone = null;
  
  // Caso 1: Es una URL de wa.me
  if (inputStr.includes('wa.me/')) {
    phone = extractPhoneFromURL(inputStr);
    if (!phone) {
      return {
        valid: false,
        phone: null,
        url: null,
        error: 'URL de WhatsApp inválida'
      };
    }
  } else {
    // Caso 2: Es un número de teléfono
    phone = cleanPhoneNumber(inputStr);
    
    // Asegurar que tenga + al inicio si no lo tiene
    if (typeof phone === 'string' && phone && !phone.startsWith('+')) {
      // Si no empieza con +, agregarlo
      phone = '+' + phone;
    }
  }
  
  // Validar que tenga al menos 10 dígitos (sin contar el +)
  const digitsOnly = phone.replace(/\D/g, '');
  if (digitsOnly.length < 10 || digitsOnly.length > 15) {
    return {
      valid: false,
      phone: null,
      url: null,
      error: 'El número debe tener entre 10 y 15 dígitos'
    };
  }
  
  // Validar código de país - Si no tiene código válido, NO es un error fatal
  // El código de país viene del select, así que confiar en eso
  if (!isValidCountryCode(phone)) {
    // Si el usuario está usando el select, el código vendrá incorporado correctamente
    // Solo mostrar error si realmente es un código inválido
    // Permitir continuar si tiene el formato básico correcto
    console.warn('⚠️ WhatsApp: Código de país no es estándar, pero continuando...', phone);
  }
  
  // Generar URL de WhatsApp (sin el símbolo + para evitar problemas de encoding)
  const phoneForURL = (typeof phone === 'string' && phone.startsWith('+')) ? phone.slice(1) : String(phone || '').replace(/[^\d]/g, '');
  const url = `https://wa.me/${phoneForURL}`;
  
  return {
    valid: true,
    phone: phone,
    url: url,
    error: null
  };
}

/**
 * Formatea un número/URL de WhatsApp a URL wa.me (versión simple)
 * @param {string} input - Número de teléfono o URL
 * @returns {string|null} - URL formateada o null si es inválido
 */
export function formatToWhatsAppURL(input) {
  const result = validateAndFormatWhatsApp(input);
  return result.valid ? result.url : null;
}

/**
 * Obtiene el nombre del país a partir de un número
 * @param {string} phone - Número de teléfono
 * @returns {string|null} - Nombre del país o null
 */
export function getCountryName(phone) {
  const code = extractCountryCode(phone);
  return code ? VALID_COUNTRY_CODES[code] : null;
}
