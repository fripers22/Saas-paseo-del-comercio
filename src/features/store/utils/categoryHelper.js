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

  const rawValue = String(categoryName).trim();
  if (!rawValue) return null;

  const asNumber = Number(rawValue);
  if (!Number.isNaN(asNumber)) {
    const byId = cachedCategories.find((cat) => Number(cat.id) === asNumber);
    if (byId) return byId.id;
  }

  const normalized = rawValue.toLowerCase();
  const category = cachedCategories.find((cat) => {
    const name = String(cat.nombre ?? cat.name ?? '').trim().toLowerCase();
    return name === normalized;
  });

  return category ? category.id : null;
};

/**
 * Obtiene el nombre de una categoría por su ID
 * @param {number} categoryId - ID de la categoría
 * @returns {string|null} Nombre de la categoría o null si no se encuentra
 */
export const getCategoryNameById = (categoryId) => {
  if (!categoryId) return null;
  
  const normalizedId = Number(categoryId);
  const category = cachedCategories.find(cat => Number(cat.id) === normalizedId);
  
  return category ? (category.nombre || category.name || null) : null;
};

/**
 * Verifica si existe una categoría con el nombre dado
 * @param {string} categoryName - Nombre de la categoría
 * @returns {boolean} true si existe, false si no
 */
export const categoryExists = (categoryName) => {
  if (!categoryName) return false;

  const normalized = String(categoryName).trim().toLowerCase();
  if (!normalized) return false;
  
  return cachedCategories.some(
    cat => String(cat.nombre ?? cat.name ?? '').trim().toLowerCase() === normalized
  );
};

/**
 * Obtiene el objeto completo de una categoría por su nombre
 * @param {string} categoryName - Nombre de la categoría
 * @returns {Object|null} Objeto de categoría { id, nombre } o null
 */
export const getCategoryByName = (categoryName) => {
  if (!categoryName) return null;

  const normalized = String(categoryName).trim().toLowerCase();
  if (!normalized) return null;
  
  return cachedCategories.find(
    cat => String(cat.nombre ?? cat.name ?? '').trim().toLowerCase() === normalized
  ) || null;
};

export default {
  setCachedCategories,
  getCategoryIdByName,
  getCategoryNameById,
  categoryExists,
  getCategoryByName
};
