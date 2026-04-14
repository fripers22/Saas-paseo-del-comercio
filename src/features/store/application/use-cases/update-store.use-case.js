/**
 * Update Store Use Case
 * Actualiza datos de una tienda existente
 */

import { Store } from '../../domain/Store';

export async function updateStoreUseCase(storeId, updateData, storeRepository) {
  try {
    if (!storeId) {
      return {
        success: false,
        error: 'ID de tienda requerido'
      };
    }

    // Obtener tienda actual
    const currentStore = await storeRepository.getById(storeId);
    if (!currentStore) {
      return {
        success: false,
        error: 'Tienda no encontrada'
      };
    }

    // Crear entidad actualizada
    const updatedStore = new Store({
      ...currentStore,
      ...updateData,
      id: storeId,
      createdAt: currentStore.createdAt // No cambiar fecha de creación
    });

    // Validar
    if (!updatedStore.isValid()) {
      return {
        success: false,
        error: 'Datos de tienda inválidos'
      };
    }

    // Persistir
    const result = await storeRepository.update(storeId, updatedStore);

    return {
      success: true,
      store: result,
      message: 'Tienda actualizada exitosamente'
    };
  } catch (error) {
    console.error('❌ Error en updateStoreUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al actualizar tienda'
    };
  }
}

export default updateStoreUseCase;
