/**
 * Constantes de Dimensiones para Modal de Productos en Vista Móvil
 * 
 * Este archivo define todas las dimensiones fijas en píxeles para el modal de productos
 * en dispositivos móviles (≤480px), siguiendo el sistema de diseño GTK del proyecto.
 * 
 * Las constantes garantizan:
 * - Consistencia visual entre diferentes dispositivos
 * - Mantenibilidad centralizada de valores
 * - Sincronización entre estilos CSS y lógica JavaScript
 * - Estandarización de densidad de píxeles
 * 
 * @module mobileDimensions
 * @see styles/theme-variables.css - Variables CSS globales del tema
 * @see docker-compose.density.yml - Configuración de densidad DPI/PPI
 */

/**
 * Dimensiones del Modal Principal
 */
export const MODAL = {
  /** Altura total del modal en móvil (pantalla completa) */
  HEIGHT: '100vh',
  
  /** Ancho del modal en móvil (pantalla completa) */
  WIDTH: '100%',
  
  /** Radio de borde (0 para pantalla completa sin bordes redondeados) */
  BORDER_RADIUS: '0',
  
  /** Z-index del overlay */
  Z_INDEX_OVERLAY: 9999,
  
  /** Z-index del contenedor */
  Z_INDEX_CONTAINER: 10000,
  
  /** Z-index del botón de cerrar */
  Z_INDEX_CLOSE_BUTTON: 10002,
};

/**
 * Botón de Cerrar
 */
export const CLOSE_BUTTON = {
  /** Ancho del botón (cuadrado) */
  WIDTH: 36,
  
  /** Altura del botón (cuadrado) */
  HEIGHT: 36,
  
  /** Distancia desde el borde superior */
  TOP: 140,
  
  /** Distancia desde el borde derecho */
  RIGHT: 15,
  
  /** Tamaño del icono (×) dentro del botón */
  ICON_SIZE: 24,
  
  /** Radio de borde (circular) */
  BORDER_RADIUS: '50%',
  
  /** Opacidad del fondo */
  BACKGROUND_OPACITY: 0.6,
};

/**
 * Galería de Imágenes
 */
export const GALLERY = {
  /** Altura fija de la galería de imágenes */
  HEIGHT: 320,
  
  /** Ancho (ocupa todo el ancho disponible) */
  WIDTH: '100%',
  
  /** Padding interno */
  PADDING: 0,
  
  /** Factor de zoom al activar (2.5x) */
  ZOOM_SCALE: 2.5,
  
  /** Tamaño de los thumbnails */
  THUMBNAIL_SIZE: 60,
  
  /** Gap entre thumbnails */
  THUMBNAIL_GAP: 8,
  
  /** Tamaño de los botones de navegación (◀ ▶) */
  NAV_BUTTON_SIZE: 32,
  
  /** Tamaño del indicador de posición (1/3, 2/3, etc.) */
  INDICATOR_FONT_SIZE: 14,
};

/**
 * Sección de Información Básica
 */
export const INFO_SECTION = {
  /** Padding horizontal */
  PADDING_X: 16,
  
  /** Padding vertical */
  PADDING_Y: 20,
  
  /** Gap entre elementos (título, precio, stock, etc.) */
  ELEMENT_GAP: 12,
  
  /** Ancho del botón de WhatsApp */
  WHATSAPP_BUTTON_WIDTH: '100%',
  
  /** Altura del botón de WhatsApp */
  WHATSAPP_BUTTON_HEIGHT: 48,
  
  /** Tamaño de iconos de redes sociales */
  SOCIAL_ICON_SIZE: 36,
  
  /** Gap entre iconos de redes sociales */
  SOCIAL_ICON_GAP: 8,
};

/**
 * Sección de Tabs (Información y Reseñas)
 */
export const TABS_SECTION = {
  /** Padding horizontal de la sección de tabs */
  PADDING_X: 16,
  
  /** Padding vertical de la sección de tabs */
  PADDING_Y: 20,
  
  /** Altura mínima del contenido de tabs */
  MIN_HEIGHT: 280,
  
  /** Altura de la barra de tabs */
  TAB_BAR_HEIGHT: 48,
  
  /** Padding horizontal de cada tab */
  TAB_PADDING_X: 16,
  
  /** Padding vertical de cada tab */
  TAB_PADDING_Y: 12,
  
  /** Grosor del indicador de tab activa */
  ACTIVE_INDICATOR_HEIGHT: 3,
};

/**
 * Productos Sugeridos
 */
export const SUGGESTIONS = {
  /** Padding horizontal de la sección */
  PADDING_X: 16,
  
  /** Padding vertical de la sección */
  PADDING_Y: 24,
  
  /** Número de columnas en el grid (2 para móvil) */
  GRID_COLUMNS: 2,
  
  /** Gap entre productos en el grid */
  GRID_GAP: 10,
  
  /** Margen lateral del grid */
  GRID_MARGIN_X: 12,
  
  /** Altura de la imagen del producto sugerido */
  IMAGE_HEIGHT: 110,
  
  /** Padding interno de cada card de producto */
  CARD_PADDING: 10,
  
  /** Altura del título del producto */
  TITLE_HEIGHT: 44,
  
  /** Radio de borde de las cards */
  CARD_BORDER_RADIUS: 8,
};

/**
 * Tipografía Móvil (tamaños en píxeles)
 * Basados en el sistema de diseño GTK
 */
export const TYPOGRAPHY = {
  /** Fuentes extra pequeñas (badges, etiquetas) - 12px */
  XS: 12,
  
  /** Fuentes pequeñas (descripciones secundarias) - 14px */
  SM: 14,
  
  /** Fuente base (texto principal) - 16px */
  BASE: 16,
  
  /** Fuentes grandes (subtítulos) - 18px */
  LG: 18,
  
  /** Fuentes extra grandes (títulos de sección) - 20px */
  XL: 20,
  
  /** Fuentes doble extra grandes (título del producto) - 24px */
  XXL: 24,
  
  /** Precio principal del producto - 28px */
  PRICE_MAIN: 28,
  
  /** Precio de productos sugeridos - 24px */
  PRICE_SUGGESTED: 24,
  
  /** Precio original tachado - 13px */
  PRICE_ORIGINAL: 13,
  
  /** Badge de descuento - 11px */
  DISCOUNT_BADGE: 11,
};

/**
 * Espaciado (basado en escala de 8px del sistema GTK)
 */
export const SPACING = {
  /** 0px */
  NONE: 0,
  
  /** 2px */
  XXS: 2,
  
  /** 4px */
  XS: 4,
  
  /** 8px (--space-3) */
  SM: 8,
  
  /** 12px - Spacing personalizado para modal móvil */
  MD: 12,
  
  /** 16px (--space-4) */
  LG: 16,
  
  /** 20px */
  XL: 20,
  
  /** 24px (--space-5) */
  XXL: 24,
  
  /** 32px (--space-6) */
  XXXL: 32,
};

/**
 * Scrollbar
 */
export const SCROLLBAR = {
  /** Ancho del scrollbar en móvil (ultra delgado) */
  WIDTH: 3,
  
  /** Radio de borde del thumb */
  THUMB_RADIUS: 10,
  
  /** Color del track (tema claro) */
  TRACK_LIGHT: 'rgba(0, 0, 0, 0.05)',
  
  /** Color del track (tema oscuro) */
  TRACK_DARK: 'rgba(255, 255, 255, 0.05)',
  
  /** Color del thumb (tema claro) */
  THUMB_LIGHT: 'rgba(0, 0, 0, 0.2)',
  
  /** Color del thumb (tema oscuro) */
  THUMB_DARK: 'rgba(255, 255, 255, 0.2)',
};

/**
 * Breakpoints (max-width en píxeles)
 */
export const BREAKPOINTS = {
  /** Dispositivos móviles */
  MOBILE: 480,
  
  /** Tablets */
  TABLET: 768,
  
  /** Desktop */
  DESKTOP: 1024,
};

/**
 * Performance
 */
export const PERFORMANCE = {
  /** Deshabilitar animaciones en móvil */
  DISABLE_ANIMATIONS: true,
  
  /** Duración de transiciones (0ms en móvil) */
  TRANSITION_DURATION: 0,
  
  /** Duración de animaciones (0ms en móvil) */
  ANIMATION_DURATION: 0,
};

/**
 * Colores y Opacidades
 */
export const COLORS = {
  /** Opacidad del overlay en tema claro */
  OVERLAY_LIGHT: 'rgba(0, 0, 0, 0.65)',
  
  /** Opacidad del overlay en tema oscuro */
  OVERLAY_DARK: 'rgba(0, 0, 0, 0.75)',
  
  /** Borde de cards en tema claro */
  CARD_BORDER_LIGHT: 'rgba(0, 0, 0, 0.05)',
  
  /** Borde de cards en tema oscuro */
  CARD_BORDER_DARK: 'rgba(255, 255, 255, 0.05)',
  
  /** Sombra de cards en tema claro */
  CARD_SHADOW_LIGHT: '0 1px 3px rgba(0, 0, 0, 0.05)',
  
  /** Sombra de cards en tema oscuro */
  CARD_SHADOW_DARK: '0 1px 3px rgba(0, 0, 0, 0.2)',
};

/**
 * Configuración de Densidad de Píxeles
 * (valores DPI/PPI de docker-compose.density.yml)
 */
export const PIXEL_DENSITY = {
  /** Densidad media (160 DPI) */
  MDPI: 160,
  
  /** Densidad alta (240 DPI) */
  HDPI: 240,
  
  /** Densidad extra alta (320 DPI) */
  XHDPI: 320,
  
  /** Densidad extra extra alta (480 DPI) */
  XXHDPI: 480,
  
  /** Densidad extra extra extra alta (640 DPI) */
  XXXHDPI: 640,
};

/**
 * Viewport Meta Tag Configuration
 */
export const VIEWPORT = {
  WIDTH: 'device-width',
  INITIAL_SCALE: 1.0,
  MAXIMUM_SCALE: 1.0,
  MINIMUM_SCALE: 1.0,
  USER_SCALABLE: 'no',
};

/**
 * Helper: Obtener viewport meta tag como string
 * @returns {string} Contenido del meta tag viewport
 */
export const getViewportMetaContent = () => {
  return `width=${VIEWPORT.WIDTH}, initial-scale=${VIEWPORT.INITIAL_SCALE}, maximum-scale=${VIEWPORT.MAXIMUM_SCALE}, minimum-scale=${VIEWPORT.MINIMUM_SCALE}, user-scalable=${VIEWPORT.USER_SCALABLE}`;
};

/**
 * Helper: Convertir píxeles a rem (base 16px)
 * @param {number} pixels - Valor en píxeles
 * @returns {string} Valor en rem
 */
export const pxToRem = (pixels) => {
  return `${pixels / 16}rem`;
};

/**
 * Helper: Generar media query para móvil
 * @returns {string} Media query string
 */
export const getMobileMediaQuery = () => {
  return `@media (max-width: ${BREAKPOINTS.MOBILE}px)`;
};

/**
 * Helper: Verificar si el dispositivo actual es móvil
 * @returns {boolean} True si es móvil
 */
export const isMobileDevice = () => {
  if (typeof window === 'undefined') return false;
  return window.innerWidth <= BREAKPOINTS.MOBILE;
};

/**
 * Helper: Obtener factor de escala según densidad de píxeles
 * @param {number} deviceDensity - Densidad del dispositivo (DPI)
 * @returns {number} Factor de escala (1.0, 1.5, 2.0, 3.0, 4.0)
 */
export const getScaleFactor = (deviceDensity) => {
  if (deviceDensity >= PIXEL_DENSITY.XXXHDPI) return 4.0;
  if (deviceDensity >= PIXEL_DENSITY.XXHDPI) return 3.0;
  if (deviceDensity >= PIXEL_DENSITY.XHDPI) return 2.0;
  if (deviceDensity >= PIXEL_DENSITY.HDPI) return 1.5;
  return 1.0;
};

/**
 * Exportación por defecto: Objeto con todas las constantes
 */
export default {
  MODAL,
  CLOSE_BUTTON,
  GALLERY,
  INFO_SECTION,
  TABS_SECTION,
  SUGGESTIONS,
  TYPOGRAPHY,
  SPACING,
  SCROLLBAR,
  BREAKPOINTS,
  PERFORMANCE,
  COLORS,
  PIXEL_DENSITY,
  VIEWPORT,
  
  // Helpers
  getViewportMetaContent,
  pxToRem,
  getMobileMediaQuery,
  isMobileDevice,
  getScaleFactor,
};
