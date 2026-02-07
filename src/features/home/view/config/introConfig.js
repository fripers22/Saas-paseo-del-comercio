/**
 * introConfig.js
 * 
 * Configuración centralizada para la vista de introducción
 * Mantiene todas las constantes y rutas en un solo lugar
 */

// Breakpoint para detectar dispositivo móvil (mismo que HomePage.jsx línea 244)
export const MOBILE_BREAKPOINT = 768; // px

// Rutas base para las imágenes de introducción
// NOTA: No incluir "public/" porque Next.js sirve esa carpeta desde la raíz
// El API endpoint añadirá "public/" internamente al buscar en filesystem
const IMAGE_BASE_PATH = 'assets/ImagesBackgroundHome/intro';

/**
 * Construye la URL del API endpoint para servir imágenes con cache
 * @param {string} relativePath - Ruta relativa de la imagen
 * @returns {string} URL del API endpoint
 */
const getAPIImageUrl = (relativePath) => {
  return `/api/intro-images?path=${encodeURIComponent(relativePath)}`;
};

// Rutas específicas para imágenes móviles (portrait 2:3)
// Se sirven a través del API para aprovechar Node-cache
export const MOBILE_IMAGES = {
  dron: getAPIImageUrl(`${IMAGE_BASE_PATH}/mobile/dron.jpg`),
  intermedia: getAPIImageUrl(`${IMAGE_BASE_PATH}/mobile/intermedia.jpg`),
  transeunte: getAPIImageUrl(`${IMAGE_BASE_PATH}/mobile/transeunte.jpg`),
};

// Rutas específicas para imágenes desktop (landscape 16:9)
export const DESKTOP_IMAGES = {
  dron: getAPIImageUrl(`${IMAGE_BASE_PATH}/desktop/dron.jpg`),
  intermedia: getAPIImageUrl(`${IMAGE_BASE_PATH}/desktop/intermedia.jpg`),
  transeunte: getAPIImageUrl(`${IMAGE_BASE_PATH}/desktop/transeunte.jpg`),
};

// Duraciones de animación (en milisegundos)
export const ANIMATION_CONFIG = {
  FADE_OUT_DURATION: 2000,      // Duración del fade-out lento (2 segundos)
  FADE_IN_DURATION: 500,        // Duración del fade-in rápido (0.5 segundos)
  PAUSE_DURATION: 500,          // Pausa antes de iniciar transición (0.5 segundos)
  TRANSITION_DURATION: 3000,    // Duración total por imagen (3 segundos)
  TOTAL_DURATION: 8000,         // Duración total aproximada (3000 * 2 + 500)
};

// Configuración de precarga de imágenes
export const PRELOAD_CONFIG = {
  timeout: 8000,                // Timeout máximo por imagen (8 segundos)
  maxRetries: 3,                // Número de reintentos si falla
  parallelLoad: true,           // Cargar las 3 imágenes en paralelo
  cacheBuster: false,           // Desactivado para validar cache del navegador
};

// Secuencia de imágenes (orden de aparición)
export const IMAGE_SEQUENCE = ['dron', 'intermedia', 'transeunte'];

// Configuración de accesibilidad
export const ACCESSIBILITY = {
  respectReducedMotion: true,   // Respetar preferencia de usuario
  keyboardNavigation: true,     // Permitir navegación por teclado
};

// Textos de la interfaz (fácil de internacionalizar después)
export const UI_TEXTS = {
  LOADING: 'Preparando experiencia...',
  ERROR: 'No se pudieron cargar las imágenes',
  RETRY: 'Reintentar',
  EXPLORE_BUTTON: 'Ingresar',
  BUTTON_HINT: 'Toca para explorar',
};

// Z-index para la introducción (debe estar por encima de todo)
export const INTRO_Z_INDEX = 9999;

/**
 * Obtiene las rutas de imágenes según el tipo de dispositivo
 * @param {boolean} isMobile - Si es dispositivo móvil
 * @returns {Object} - Objeto con las 3 rutas de imágenes
 */
export const getImagePaths = (isMobile) => {
  return isMobile ? MOBILE_IMAGES : DESKTOP_IMAGES;
};

/**
 * Obtiene el array de rutas como lista
 * @param {boolean} isMobile - Si es dispositivo móvil
 * @returns {Array<string>} - Array de rutas de imágenes
 */
export const getImagePathsArray = (isMobile) => {
  const images = getImagePaths(isMobile);
  return Object.values(images);
};
