/**
 * =========================================
 * HELPER: GESTIÓN DE CATEGORÍAS
 * =========================================
 * 
 * Funciones auxiliares para convertir entre nombre de categoría e ID
 * y viceversa para mantener compatibilidad entre frontend y backend
 */

// Las categorías se cargan dinámicamente desde Supabase
let cachedCategories = [];

/**
 * Establece las categorías en caché
 */
export const setCachedCategories = (categories) => {
  cachedCategories = categories;
};

/**
 * Obtiene el ID de una categoría por su nombre
 * @param {string} categoryName - Nombre de la categoría (ej: "Ropa")
 * @returns {number|null} ID de la categoría o null si no se encuentra
 */
export const getCategoryIdByName = (categoryName) => {
  if (!categoryName) return null;
  
  const category = cachedCategories.find(
    cat => cat.nombre.toLowerCase() === categoryName.toLowerCase()
  );
  
  return category ? category.id : null;
};

/**
 * Obtiene el nombre de una categoría por su ID
 * @param {number} categoryId - ID de la categoría
 * @returns {string|null} Nombre de la categoría o null si no se encuentra
 */
export const getCategoryNameById = (categoryId) => {
  if (!categoryId) return null;
  
  const category = cachedCategories.find(cat => cat.id === categoryId);
  
  return category ? category.nombre : null;
};

/**
 * Verifica si existe una categoría con el nombre dado
 * @param {string} categoryName - Nombre de la categoría
 * @returns {boolean} true si existe, false si no
 */
export const categoryExists = (categoryName) => {
  if (!categoryName) return false;
  
  return cachedCategories.some(
    cat => cat.nombre.toLowerCase() === categoryName.toLowerCase()
  );
};

/**
 * Obtiene el objeto completo de una categoría por su nombre
 * @param {string} categoryName - Nombre de la categoría
 * @returns {Object|null} Objeto de categoría { id, nombre } o null
 */
export const getCategoryByName = (categoryName) => {
  if (!categoryName) return null;
  
  return cachedCategories.find(
    cat => cat.nombre.toLowerCase() === categoryName.toLowerCase()
  ) || null;
};

export default {
  setCachedCategories,
  getCategoryIdByName,
  getCategoryNameById,
  categoryExists,
  getCategoryByName
};
