/**
 * Products Data - Re-exports
 * 
 * Re-exporta datos de productos desde el módulo compartido.
 * Los productos del modal se encuentran en ModalProductos/fallbackData.js
 */

// Exportar productos del modal desde shared data (fallback estático)
export { modalProducts } from '../../../shared/data/ModalProductos/fallbackData';

// Re-export de datos existentes
export { products } from '../../../shared/data/products';
export { default } from '../../../shared/data/products';
