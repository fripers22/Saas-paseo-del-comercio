import {
  countPublishedProductsByStoreId,
  getStoreByIdWithImages,
  getStoreSchedulesById,
  getStoreTagsById
} from '../../infrastructure/repositories/store-read-api.repository.js';
import {
  getCachedStoreData,
  invalidateStoreDataCaches
} from '../../infrastructure/repositories/store-cache-api.repository.js';
import { mapStoreDetail } from '../services/store-api-mapper.service.js';

export async function getStoreByIdApiUseCase(storeId) {
  if (!storeId) {
    return { success: false, status: 400, error: 'ID de tienda es requerido' };
  }

  const { data: store, cacheStatus } = await getCachedStoreData(storeId, async () => {
    const storeRecord = await getStoreByIdWithImages(storeId);
    if (!storeRecord) return null;

    const [productCount, schedules, tags] = await Promise.all([
      countPublishedProductsByStoreId(storeId),
      getStoreSchedulesById(storeId),
      getStoreTagsById(storeId)
    ]);

    return mapStoreDetail(storeRecord, productCount, schedules, tags);
  });

  if (!store) {
    return { success: false, status: 404, error: 'Tienda no encontrada' };
  }

  return { success: true, status: 200, store, _cacheStatus: cacheStatus };
}

export async function invalidateStoreByIdApiUseCase(storeId) {
  if (!storeId) {
    return {
      success: false,
      status: 400,
      error: 'ID de tienda es requerido para invalidar cache'
    };
  }

  invalidateStoreDataCaches(storeId);

  return {
    success: true,
    status: 200,
    message: 'Cache invalidada exitosamente'
  };
}
