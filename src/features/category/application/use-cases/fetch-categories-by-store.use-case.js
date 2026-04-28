/**
 * Fetch Categories by Store Use Case
 */

export async function fetchCategoriesByStoreUseCase(storeId, categoryRepository) {
  try {
    if (!storeId) {
      return { success: false, error: 'Store ID requerido', categories: [] };
    }

    const categories = await categoryRepository.getByStoreId(storeId);
    return { success: true, categories: categories || [], message: 'Categorías obtenidas' };
  } catch (error) {
    console.error('❌ Error en fetchCategoriesByStoreUseCase:', error);
    return { success: false, error: error.message || 'Error', categories: [] };
  }
}

export default fetchCategoriesByStoreUseCase;
