import { parsePlazoletaId } from '../services/plazoleta-api-validation.service.js';
import {
  collectImageUrls,
} from '../services/plazoleta-api-image.service.js';
import {
  updatePlazoletaRecord,
  upsertPlazoletaImage,
} from '../../infrastructure/repositories/plazoletas-api.repository.js';
import {
  invalidatePlazoletasDataCache,
  invalidatePlazoletasImageCache,
} from '../../infrastructure/repositories/plazoletas-cache-api.repository.js';

function fail(status, error, message) {
  return { status, body: { success: false, error, message } };
}

function buildUpdates(payload) {
  const updates = {};
  ['nombre', 'descripcion', 'slug', 'tipo_ubicacion', 'categoria_principal_id'].forEach(
    (key) => {
      if (payload[key] === undefined) return;
      updates[key] = typeof payload[key] === 'string' ? payload[key].trim() : payload[key];
    },
  );
  return updates;
}

function pickImagePayload(imageData, orden, altText) {
  const source = typeof imageData === 'string' ? { url_imagen: imageData } : imageData;
  if (!source?.url_imagen) return null;

  return {
    url_imagen: source.url_imagen,
    url_thumb: source.url_thumb || source.url_imagen,
    url_medium: source.url_medium || source.url_imagen,
    url_large: source.url_large || source.url_imagen,
    variantes: source.variantes || null,
    orden,
    alt_text: source.alt_text || altText || '',
    activa: true,
  };
}

async function syncImage(id, imageData, tipoImagen, orden, altText) {
  const payload = pickImagePayload(imageData, orden, altText);
  if (!payload) return null;
  await upsertPlazoletaImage(id, tipoImagen, payload);
  return payload;
}

export async function updatePlazoletaApiUseCase(method, query = {}, body = {}) {
  if (method !== 'PUT') {
    return fail(405, 'METHOD_NOT_ALLOWED', 'Metodo no permitido');
  }

  const id = parsePlazoletaId(query.id);
  if (!id) {
    return fail(400, 'INVALID_ID', 'ID invalido');
  }

  try {
    const updates = buildUpdates(body);
    const touchedImages = [];
    const altName = updates.nombre || 'plazoleta';

    const iconPayload = body.iconoData || body.iconoUrl || body.icono_url;
    const backgroundPayload = body.fondoData || body.fondoUrl || body.fondo_url;
    const productsPayload =
      body.productosFondoData ||
      body.productosFondoUrl ||
      body.products_background_url;

    if (Object.keys(updates).length > 0) {
      await updatePlazoletaRecord(id, updates);
    }

    const iconImage = await syncImage(
      id,
      iconPayload,
      'principal',
      1,
      `Icono de ${altName}`,
    );
    const backgroundImage = await syncImage(
      id,
      backgroundPayload,
      'detalle',
      2,
      `Fondo de ${altName}`,
    );
    const productsBackgroundImage = await syncImage(
      id,
      productsPayload,
      'plazoleta_productos_fondo',
      3,
      `Fondo de productos - ${altName}`,
    );

    if (iconImage) touchedImages.push(iconImage);
    if (backgroundImage) touchedImages.push(backgroundImage);
    if (productsBackgroundImage) touchedImages.push(productsBackgroundImage);

    if (Object.keys(updates).length === 0 && touchedImages.length === 0) {
      return fail(400, 'NO_CHANGES', 'Sin cambios para actualizar');
    }

    await invalidatePlazoletasDataCache();
    await invalidatePlazoletasImageCache(collectImageUrls(touchedImages));

    return {
      status: 200,
      body: {
        success: true,
        message: 'Plazoleta actualizada exitosamente',
      },
    };
  } catch {
    return fail(500, 'UPDATE_ERROR', 'Error interno del servidor');
  }
}
