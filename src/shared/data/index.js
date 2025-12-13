/**
 * ÍNDICE CENTRALIZADO DE DATOS
 * 
 * Punto único de acceso para importar datos en toda la aplicación.
 * Cuando se conecte a Supabase, solo se necesitará modificar
 * las implementaciones en este archivo.
 */

// Exportar todo desde categories (Diccionario y Helpers)
export {
  CATEGORIES_DICT,
  CATEGORIES_ARRAY,
  getCategoryById,
  getCategoryStores,
  getCategoryProducts,
  getAllCategories,
  getFeaturedCategories,
  getCategoriesByFloor,
  searchCategories,
  getCategoryIds,
  categoryExists,
  getCategoryMetadata
} from './categories';

// Re-exportar el diccionario completo como default
export { default as CATEGORIES } from './categories';

// TODO: Exportar datos de productos y tiendas cuando estén listos
// export * from './products';
// export * from './stores';
// export * from './users';

export default {
  // Placeholder para datos adicionales
};
