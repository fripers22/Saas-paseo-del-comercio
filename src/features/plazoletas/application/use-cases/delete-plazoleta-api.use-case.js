import { parsePlazoletaId } from '../services/plazoleta-api-validation.service.js';
import {
  deletePlazoletaImages,
  deletePlazoletaRecord,
  deleteStoredImageByUrl,
  getPlazoletaImages,
} from '../../infrastructure/repositories/plazoletas-api.repository.js';
import {
  invalidatePlazoletasDataCache,
  invalidatePlazoletasImageCache,
} from '../../infrastructure/repositories/plazoletas-cache-api.repository.js';

function fail(status, error, message) {
  return { status, body: { success: false, error, message } };
}

function collectUrls(images) {
  const urls = new Set();
  (images || []).forEach((img) => {
    [img.url_imagen, img.url_thumb, img.url_medium, img.url_large]
      .filter(Boolean)
      .forEach((url) => urls.add(url));
  });
  return Array.from(urls);
}

export async function deletePlazoletaApiUseCase(method, query = {}) {
  if (method !== 'DELETE') {
    return fail(405, 'METHOD_NOT_ALLOWED', 'Metodo no permitido');
  }

  const id = parsePlazoletaId(query.id);
  if (!id) {
    return fail(400, 'INVALID_ID', 'ID invalido');
  }

  try {
    const images = await getPlazoletaImages(id);
    const urls = collectUrls(images);

    await Promise.all(urls.map((url) => deleteStoredImageByUrl(url)));
    await deletePlazoletaImages(id);
    await deletePlazoletaRecord(id);

    await invalidatePlazoletasDataCache();
    await invalidatePlazoletasImageCache(urls);

    return {
      status: 200,
      body: {
        success: true,
        message: 'Plazoleta eliminada exitosamente',
      },
    };
  } catch {
    return fail(500, 'DELETE_ERROR', 'Error interno del servidor');
  }
}
