/**
 * Products Data - Re-exports
 * 
 * Re-exporta datos de productos desde el módulo compartido.
 * Los productos del modal se encuentran en ModalProductos.js
 */

// Exportar productos del modal desde shared data
export { modalProducts } from '../../../shared/data/ModalProductos';

// Re-export de datos existentes
export { products } from '../../../shared/data/products';
export { default } from '../../../shared/data/products';

// FASE 2: Se agregará import de ModalProductos.js
// export { modalProducts } from '../../../shared/data/ModalProductos';
