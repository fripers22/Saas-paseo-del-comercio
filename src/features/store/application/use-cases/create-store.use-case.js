/**
 * Create Store Use Case
 * Orquesta la creación de una tienda nueva
 * - Validar datos de entrada
 * - Crear entidad de dominio
 * - Delegar persistencia a repositorio
 */

import { Store } from '../../domain/Store';

export async function createStoreUseCase(storeData, storeRepository) {
  try {
    // Validar datos de entrada
    if (!storeData.name || !storeData.name.trim()) {
      return {
        success: false,
        error: 'El nombre de la tienda es obligatorio'
      };
    }

    if (storeData.name.trim().length < 3) {
      return {
        success: false,
        error: 'El nombre debe tener al menos 3 caracteres'
      };
    }

    if (!storeData.userId) {
      return {
        success: false,
        error: 'El usuario es obligatorio'
      };
    }

    // Crear entidad de dominio
    const store = new Store({
      name: storeData.name.trim(),
      description: storeData.description || '',
      userId: storeData.userId,
      logo: storeData.logo || null,
      banner: storeData.banner || null,
      country: storeData.country || 'CO',
      status: 'active'
    });

    // Validar entidad
    if (!store.isValid()) {
      return {
        success: false,
        error: 'Datos de tienda inválidos'
      };
    }

    // Persistir usando repositorio
    const createdStore = await storeRepository.create(store);

    return {
      success: true,
      store: createdStore,
      message: 'Tienda creada exitosamente'
    };
  } catch (error) {
    console.error('❌ Error en createStoreUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al crear la tienda'
    };
  }
}

export default createStoreUseCase;
