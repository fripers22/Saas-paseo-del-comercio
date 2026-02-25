/**
 * ProductInfo - Barrel export
 * Re-exporta el componente principal y sub-módulos
 */
export { ProductInfo, default } from './ProductInfo';

// Hooks
export { useReviews } from './hooks/useReviews';

// Utilidades
export { formatPrice, renderStars, getIconForType, calculateRatingStats } from './utils/formatters';

// Constantes
export { ICON_MAP } from './constants/iconMap';
