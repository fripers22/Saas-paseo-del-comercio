// Función para formatear precios en pesos colombianos
export const formatearPrecio = (precio: number): string => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0
  }).format(precio);
};

// Función para truncar texto
export const truncarTexto = (texto: string, longitudMaxima: number): string => {
  if (!texto) return "";
  if (texto.length <= longitudMaxima) return texto;
  return texto.slice(0, longitudMaxima).trim() + '...';
};

// Función para generar nombre de clase CSS concatenada
export const combinarClases = (...clases: (string | undefined | false)[]): string => {
  return clases.filter(Boolean).join(' ');
};

// ============================================
// UTILIDADES DE WHATSAPP
// ============================================

/**
 * Limpia un número de teléfono eliminando todos los caracteres que no sean dígitos
 * @param numero - Número de teléfono con cualquier formato
 * @returns Número limpio solo con dígitos
 * @example
 * limpiarNumeroWhatsApp("+57 300 123 4567") // "573001234567"
 * limpiarNumeroWhatsApp("(57) 300-123-4567") // "573001234567"
 */
export const limpiarNumeroWhatsApp = (numero: string): string => {
  if (!numero) return '';
  return numero.replace(/\D/g, '');
};

/**
 * Valida si un número de WhatsApp es válido (formato internacional)
 * @param numero - Número de teléfono
 * @returns true si el número es válido
 */
export const validarNumeroWhatsApp = (numero: string): boolean => {
  const numeroLimpio = limpiarNumeroWhatsApp(numero);
  // Debe tener entre 10 y 15 dígitos (formato internacional)
  return numeroLimpio.length >= 10 && numeroLimpio.length <= 15;
};

/**
 * Genera un enlace de WhatsApp Web a partir de un número
 * @param numero - Número de teléfono en cualquier formato
 * @param mensaje - Mensaje predefinido opcional
 * @returns URL de WhatsApp Web
 * @example
 * generarEnlaceWhatsApp("+57 300 123 4567", "Hola, me interesa tu producto")
 * // "https://wa.me/573001234567?text=Hola,%20me%20interesa%20tu%20producto"
 */
export const generarEnlaceWhatsApp = (numero: string, mensaje?: string): string => {
  const numeroLimpio = limpiarNumeroWhatsApp(numero);
  
  if (!validarNumeroWhatsApp(numero)) {
    console.warn('Número de WhatsApp inválido:', numero);
    return '';
  }
  
  const urlBase = `https://wa.me/${numeroLimpio}`;
  
  if (mensaje) {
    const mensajeCodificado = encodeURIComponent(mensaje);
    return `${urlBase}?text=${mensajeCodificado}`;
  }
  
  return urlBase;
};

/**
 * Formatea un número para mostrar de forma legible
 * @param numero - Número en cualquier formato
 * @returns Número formateado con guiones
 * @example
 * formatearNumeroWhatsApp("573001234567") // "+57 300-123-4567"
 */
export const formatearNumeroWhatsApp = (numero: string): string => {
  const numeroLimpio = limpiarNumeroWhatsApp(numero);
  
  if (!numeroLimpio) return '';
  
  // Formato para Colombia: +57 300-123-4567
  if (numeroLimpio.startsWith('57') && numeroLimpio.length === 12) {
    return `+${numeroLimpio.slice(0, 2)} ${numeroLimpio.slice(2, 5)}-${numeroLimpio.slice(5, 8)}-${numeroLimpio.slice(8)}`;
  }
  
  // Formato genérico
  return `+${numeroLimpio}`;
};

// ============================================
// UTILIDADES DE FORMATO DE PRECIO PARA INPUTS
// ============================================

/**
 * Formatea un valor numérico como precio con separadores de miles (sin símbolo de moneda)
 * Útil para inputs donde el usuario escribe precios
 * @param valor - Número a formatear (puede ser number o string)
 * @returns String con formato de precio (ej: "1.000", "15.500", "1.250.000")
 * @example
 * formatearPrecioInput(1000) // "1.000"
 * formatearPrecioInput("15500") // "15.500"
 */
export function formatearPrecioInput(valor: number | string): string {
  // Convertir a string y limpiar todo excepto dígitos
  const soloDigitos = String(valor).replace(/\D/g, '');
  
  // Si está vacío, devolver string vacío
  if (!soloDigitos) return '';
  
  // Convertir a número y formatear con puntos como separadores de miles
  const numero = parseInt(soloDigitos, 10);
  return numero.toLocaleString('es-CO', { 
    minimumFractionDigits: 0,
    maximumFractionDigits: 0 
  });
}

/**
 * Limpia un precio formateado y lo convierte a número
 * @param precioFormateado - String con formato de precio (ej: "1.000", "15.500")
 * @returns Número sin formato
 * @example
 * limpiarPrecioFormateado("1.000") // 1000
 * limpiarPrecioFormateado("15.500") // 15500
 */
export function limpiarPrecioFormateado(precioFormateado: string): number {
  // Remover todos los puntos (separadores de miles)
  const limpio = precioFormateado.replace(/\./g, '');
  
  // Convertir a número
  const numero = parseInt(limpio, 10);
  
  // Devolver 0 si no es un número válido
  return isNaN(numero) ? 0 : numero;
}

// ============================================
// UTILIDADES DE REDES SOCIALES
// ============================================

/**
 * Limpia un usuario de Instagram (remueve @ y espacios)
 * @param usuario - Usuario de Instagram con o sin @
 * @returns Usuario limpio sin @
 * @example
 * limpiarUsuarioInstagram("@mitienda") // "mitienda"
 * limpiarUsuarioInstagram("mitienda") // "mitienda"
 */
export function limpiarUsuarioInstagram(usuario: string): string {
  if (!usuario) return '';
  return usuario.replace(/[@\s]/g, '').toLowerCase();
}

/**
 * Genera URL completa de Instagram a partir de un usuario
 * @param usuario - Usuario de Instagram (con o sin @)
 * @returns URL completa de Instagram o string vacío si inválido
 * @example
 * generarUrlInstagram("@mitienda") // "https://instagram.com/mitienda"
 * generarUrlInstagram("mitienda") // "https://instagram.com/mitienda"
 */
export function generarUrlInstagram(usuario: string): string {
  const usuarioLimpio = limpiarUsuarioInstagram(usuario);
  
  if (!usuarioLimpio) return '';
  
  return `https://instagram.com/${usuarioLimpio}`;
}

/**
 * Limpia una URL o usuario de Facebook
 * @param input - URL completa o nombre de usuario de Facebook
 * @returns Usuario/página limpio
 * @example
 * limpiarUsuarioFacebook("facebook.com/mitienda") // "mitienda"
 * limpiarUsuarioFacebook("mitienda") // "mitienda"
 * limpiarUsuarioFacebook("https://www.facebook.com/mitienda") // "mitienda"
 */
export function limpiarUsuarioFacebook(input: string): string {
  if (!input) return '';
  
  // Si es una URL completa, extraer el usuario
  const match = input.match(/(?:facebook\.com\/|fb\.com\/)([^/?#]+)/i);
  if (match) {
    return match[1];
  }
  
  // Si no es URL, limpiar espacios
  return input.trim();
}

/**
 * Genera URL completa de Facebook a partir de usuario/URL
 * @param input - Usuario o URL parcial de Facebook
 * @returns URL completa de Facebook o string vacío si inválido
 * @example
 * generarUrlFacebook("mitienda") // "https://facebook.com/mitienda"
 * generarUrlFacebook("facebook.com/mitienda") // "https://facebook.com/mitienda"
 */
export function generarUrlFacebook(input: string): string {
  const usuarioLimpio = limpiarUsuarioFacebook(input);
  
  if (!usuarioLimpio) return '';
  
  return `https://facebook.com/${usuarioLimpio}`;
}

/**
 * Valida si un usuario de Instagram es válido
 * @param usuario - Usuario de Instagram
 * @returns true si es válido
 */
export function validarUsuarioInstagram(usuario: string): boolean {
  const limpio = limpiarUsuarioInstagram(usuario);
  // Instagram permite letras, números, puntos y guiones bajos
  // Entre 1 y 30 caracteres
  return /^[a-zA-Z0-9._]{1,30}$/.test(limpio);
}

/**
 * Valida si un usuario/página de Facebook es válido
 * @param input - Usuario o URL de Facebook
 * @returns true si es válido
 */
export function validarUsuarioFacebook(input: string): boolean {
  const limpio = limpiarUsuarioFacebook(input);
  // Facebook permite letras, números, puntos y guiones
  // Al menos 5 caracteres
  return limpio.length >= 5;
}