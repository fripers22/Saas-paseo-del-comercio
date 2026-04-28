/**
 * Fetch Store by User Use Case
 * Obtiene la tienda del usuario actual
 * - Validar que el usuario existe
 * - Delegar búsqueda a repositorio
 */

import { storeRepository } from '../../infrastructure/repositories/store.repository';

export async function fetchStoreByUserUseCase(userId, repo = storeRepository) {
  try {
    if (!userId) {
      return {
        success: false,
        error: 'Usuario requerido',
        store: null
      };
    }

    const store = await repo.getByUserId(userId);

    if (!store) {
      return {
        success: false,
        error: 'No tienes tienda creada',
        store: null
      };
    }

    return {
      success: true,
      store,
      message: 'Tienda obtenida exitosamente'
    };
  } catch (error) {
    console.error('❌ Error en fetchStoreByUserUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al obtener tienda',
      store: null
    };
  }
}

export default fetchStoreByUserUseCase;
