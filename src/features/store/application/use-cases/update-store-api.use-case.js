import {
  createStoreLogoRecord,
  getCurrentStoreLogoRecord,
  replaceStoreScheduleRecords,
  replaceStoreTagRecords,
  updateStoreLogoRecord,
  updateStoreRecord
} from '../../infrastructure/repositories/store-update-api.repository.js';
import {
  invalidateStoreDataCaches,
  invalidateStoreImageCaches
} from '../../infrastructure/repositories/store-cache-api.repository.js';
import { deleteImageByUrlFromStorage } from '../../infrastructure/repositories/store-storage-api.repository.js';
import { normalizeSocialLinksInput } from '../services/store-social-links.service.js';
import {
  buildLogoInsertPayload,
  buildLogoUpdatePayload,
  collectImageUrlsFromRecord,
  extractLogoUrl
} from '../services/store-logo-api.service.js';

function buildNoCacheHeaders() {
  return {
    'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
    Pragma: 'no-cache',
    Expires: '0'
  };
}

export async function updateStoreApiUseCase(storeId, payload = {}) {
  if (!storeId) {
    return { status: 400, body: { success: false, error: 'ID de tienda requerido' } };
  }

  const { tiendaData, tags, businessDays, logo } = payload;
  if (!tiendaData) {
    return { status: 400, body: { success: false, error: 'Datos de tienda requeridos' } };
  }

  const safeStoreData = {
    ...tiendaData,
    redes_sociales: normalizeSocialLinksInput(tiendaData.redes_sociales)
  };

  try {
    const updatedStore = await updateStoreRecord(storeId, safeStoreData);
    await replaceStoreTagRecords(storeId, tags);
    await replaceStoreScheduleRecords(storeId, businessDays);

    const imageUrlsToInvalidate = [];
    if (logo) {
      const currentLogo = await getCurrentStoreLogoRecord(storeId);
      const nextLogoUrl = extractLogoUrl(logo);
      const currentLogoUrl = currentLogo?.url_imagen || null;

      if (currentLogo && currentLogoUrl !== nextLogoUrl) {
        const oldUrls = collectImageUrlsFromRecord(currentLogo);
        for (const imageUrl of oldUrls) {
          await deleteImageByUrlFromStorage(imageUrl);
          imageUrlsToInvalidate.push(imageUrl);
        }

        const updatePayload = buildLogoUpdatePayload(logo);
        if (updatePayload) {
          await updateStoreLogoRecord(currentLogo.id_imagen, updatePayload);
          imageUrlsToInvalidate.push(...collectImageUrlsFromRecord(updatePayload));
        }
      }

      if (!currentLogo) {
        const insertPayload = buildLogoInsertPayload(logo);
        if (insertPayload) {
          await createStoreLogoRecord(storeId, insertPayload);
          imageUrlsToInvalidate.push(...collectImageUrlsFromRecord(insertPayload));
        }
      }
    }

    invalidateStoreDataCaches(storeId);
    invalidateStoreImageCaches(imageUrlsToInvalidate);

    return {
      status: 200,
      body: {
        success: true,
        message: 'Tienda actualizada exitosamente',
        data: updatedStore
      },
      headers: buildNoCacheHeaders()
    };
  } catch (error) {
    console.error('[update-store-api.use-case] Error actualizando tienda', error);
    return {
      status: 500,
      body: {
        success: false,
        error: 'Error al actualizar la tienda'
      }
    };
  }
}
