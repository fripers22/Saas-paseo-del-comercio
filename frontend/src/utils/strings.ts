/**
 * Strings con caracteres especiales (tildes y ñ)
 * Se usan directamente sin problemas de encoding
 */

export const VALIDATION_MESSAGES = {
  MIN_CHARS: (n: number) => `Mínimo ${n} caracteres`,
  MAX_CHARS: (n: number) => `Máximo ${n} caracteres`,
  MIN_DIGITS: (n: number) => `Mínimo ${n} dígitos`,
  INVALID_PHONE: 'Teléfono inválido',
  INVALID_EMAIL: 'Correo electrónico inválido',
  REQUIRED_FIELD: 'Este campo es obligatorio',
  WHATSAPP_NO_COUNTRY_CODE: 'Ingresa solo el número sin código de país. Ejemplo: 3001234567',
};

export const FORM_LABELS = {
  BASIC_INFO: 'Información Básica',
  DESCRIPTION: 'Descripción',
  PHONE: 'Teléfono',
  LOCATION_HOURS: 'Ubicación y Horarios',
  CATEGORY: 'Categoría',
  IMAGES: 'Imágenes',
  PHYSICAL_ADDRESS: 'Dirección física',
};

export const CATEGORIES = {
  TECHNOLOGY: 'Tecnología',
  FOOD: 'Alimentación',
  FASHION: 'Moda y ropa',
  HEALTH: 'Salud y belleza',
  HOME: 'Hogar y decoración',
  SPORTS: 'Deportes',
  EDUCATION: 'Educación',
  ENTERTAINMENT: 'Entretenimiento',
  AUTOMOTIVE: 'Automotriz',
  SERVICES: 'Servicios',
  ELECTRONICS: 'Electrónica',
  STATIONERY: 'Papelería',
  PETS: 'Mascotas',
  BEAUTY: 'Estética',
};

export const DAYS = {
  MONDAY: 'Lunes',
  TUESDAY: 'Martes',
  WEDNESDAY: 'Miércoles',
  THURSDAY: 'Jueves',
  FRIDAY: 'Viernes',
  SATURDAY: 'Sábado',
  SUNDAY: 'Domingo',
};
