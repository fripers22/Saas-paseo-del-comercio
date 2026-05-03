/**
 * introConfig.js
 * 
 * Configuración centralizada para la vista de introducción
 * Mantiene todas las constantes y rutas en un solo lugar
 */

// Breakpoint para detectar dispositivo móvil (mismo que HomePage.jsx línea 244)
export const MOBILE_BREAKPOINT = 768; // px

// Base canónica de assets para la intro multimedia
const INTRO_BASE_PATH = 'assets/intro';
const FALLBACK_BASE_PATH = `${INTRO_BASE_PATH}/images-fallback`;

// Convención de nombres para clip principal por dispositivo
export const INTRO_NAMING_CONVENTION = {
  source: 'intro-main-{desktop|mobile}-source.mp4',
  ultra: 'intro-main-{desktop|mobile}-ultra.mp4',
  high: 'intro-main-{desktop|mobile}-high.mp4',
  low: 'intro-main-{desktop|mobile}-low.mp4',
  poster: 'intro-main-{desktop|mobile}-poster.jpg',
  desktopFallback: 'intro-scene-XX-desktop.webp',
  mobileFallback: 'intro-scene-XX-mobile.webp',
};

// Version de los assets de video. Incrementar este numero cada vez que se
// reemplacen los archivos de video en un deploy, para forzar cache busting
// en los navegadores que ya tengan la version anterior cacheada.
export const INTRO_ASSETS_VERSION = 1;

const v = `?v=${INTRO_ASSETS_VERSION}`;

// Rutas canónicas para video y pósters (se usarán desde Sprint 2+)
export const INTRO_VIDEO_ASSETS = {
  source: {
    desktop: `/assets/intro/videos/source/intro-main-desktop-source.mp4${v}`,
    mobile: `/assets/intro/videos/source/intro-main-mobile-source.mp4${v}`,
  },
  ultra: {
    desktop: `/assets/intro/videos/ultra/intro-main-desktop-ultra.mp4${v}`,
    mobile: `/assets/intro/videos/ultra/intro-main-mobile-ultra.mp4${v}`,
  },
  high: {
    desktop: `/assets/intro/videos/high/intro-main-desktop-high.mp4${v}`,
    mobile: `/assets/intro/videos/high/intro-main-mobile-high.mp4${v}`,
  },
  low: {
    desktop: `/assets/intro/videos/low/intro-main-desktop-low.mp4${v}`,
    mobile: `/assets/intro/videos/low/intro-main-mobile-low.mp4${v}`,
  },
  posters: {
    desktop: `/assets/intro/posters/intro-main-desktop-poster.jpg${v}`,
    mobile: `/assets/intro/posters/intro-main-mobile-poster.jpg${v}`,
  },
};

export const INTRO_VIDEO_LOADING_CONFIG = {
  timeouts: {
    ultra: 9000,
    high: 7000,
    low: 5000,
  },
};

export const CALENDAR_GIF_PATH = '/assets/intro/animations/calendar.gif';

/**
 * Construye URL pública para assets estáticos de Next.js
 * @param {string} relativePath - Ruta relativa de la imagen
 * @returns {string} URL pública del asset
 */
const getPublicAssetUrl = (relativePath) => {
  return `/${relativePath}`;
};

// Rutas específicas para imágenes móviles (portrait 2:3)
export const MOBILE_IMAGES = {
  dron: getPublicAssetUrl(`${FALLBACK_BASE_PATH}/mobile/intro-scene-01-mobile.webp`),
  transeunte: getPublicAssetUrl(`${FALLBACK_BASE_PATH}/mobile/intro-scene-02-mobile.webp`),
};

// Rutas específicas para imágenes desktop (landscape 16:9)
export const DESKTOP_IMAGES = {
  dron: getPublicAssetUrl(`${FALLBACK_BASE_PATH}/desktop/intro-scene-01-desktop.webp`),
  transeunte: getPublicAssetUrl(`${FALLBACK_BASE_PATH}/desktop/intro-scene-02-desktop.webp`),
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
export const IMAGE_SEQUENCE = ['dron', 'transeunte'];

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
