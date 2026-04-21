/**
 * Fetch Catalog Use Case
 */

export async function fetchCatalogUseCase(storeId, catalogRepository) {
  try {
    if (!storeId) {
      return { success: false, error: 'Store ID requerido', catalog: null };
    }

    const catalog = await catalogRepository.getByStoreId(storeId);
    return { success: true, catalog, message: 'Catálogo obtenido' };
  } catch (error) {
    console.error('❌ Error en fetchCatalogUseCase:', error);
    return { success: false, error: error.message || 'Error', catalog: null };
  }
}

export default fetchCatalogUseCase;
