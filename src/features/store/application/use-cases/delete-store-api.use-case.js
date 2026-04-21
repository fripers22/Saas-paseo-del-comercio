import { resolveUserIdentityUseCase } from '../../../auth/application/use-cases/resolve-user-identity.use-case.js';
import {
  deleteStoreImageRecords,
  deleteStoreRecord,
  deleteStoreRelatedRecords,
  getStoreImageRecords,
  getStoreOwnershipRecord
} from '../../infrastructure/repositories/store-delete-api.repository.js';
import {
  invalidateStoreDataCaches,
  invalidateStoreImageCaches
} from '../../infrastructure/repositories/store-cache-api.repository.js';
import { deleteImageByUrlFromStorage } from '../../infrastructure/repositories/store-storage-api.repository.js';
import { collectImageUrlsFromRecord } from '../services/store-logo-api.service.js';

async function resolveOwnerId(userId) {
  if (typeof userId === 'number') return userId;

  if (typeof userId === 'string') {
    const parsed = Number.parseInt(userId, 10);
    if (!Number.isNaN(parsed)) return parsed;

    const { user: userRecord } = await resolveUserIdentityUseCase({
      authUserId: userId,
      clerkUserId: userId,
      firebaseUserId: userId
    });

    return userRecord?.id || null;
  }

  return null;
}

export async function deleteStoreApiUseCase(storeId, userId) {
  if (!storeId) {
    return { status: 400, body: { success: false, error: 'ID de tienda requerido' } };
  }

  if (!userId) {
    return { status: 400, body: { success: false, error: 'ID de usuario requerido' } };
  }

  const ownerId = await resolveOwnerId(userId);
  if (!ownerId) {
    return { status: 403, body: { success: false, error: 'Usuario no encontrado' } };
  }

  try {
    const store = await getStoreOwnershipRecord(storeId);
    if (!store) {
      return { status: 404, body: { success: false, error: 'Tienda no encontrada' } };
    }

    if (Number(store.id_propietario) !== Number(ownerId)) {
      return {
        status: 403,
        body: {
          success: false,
          error: 'No tienes permisos para eliminar esta tienda'
        }
      };
    }

    const imageRecords = await getStoreImageRecords(storeId);
    const imageUrls = imageRecords.flatMap((image) => collectImageUrlsFromRecord(image));

    for (const imageUrl of imageUrls) {
      await deleteImageByUrlFromStorage(imageUrl).catch(() => null);
    }

    await deleteStoreImageRecords(storeId);
    await deleteStoreRelatedRecords(storeId);
    await deleteStoreRecord(storeId);

    invalidateStoreDataCaches(storeId);
    invalidateStoreImageCaches(imageUrls);

    return {
      status: 200,
      body: {
        success: true,
        message: 'Tienda eliminada exitosamente'
      }
    };
  } catch (error) {
    console.error('[delete-store-api.use-case] Error eliminando tienda', error);
    return {
      status: 500,
      body: {
        success: false,
        error: 'Error interno del servidor'
      }
    };
  }
}
