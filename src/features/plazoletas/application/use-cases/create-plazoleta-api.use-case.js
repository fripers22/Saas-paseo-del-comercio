import {
  buildPlazoletaImageRows,
  collectImageUrls,
} from '../services/plazoleta-api-image.service.js';
import {
  createPlazoletaRecord,
  insertPlazoletaImages,
} from '../../infrastructure/repositories/plazoletas-api.repository.js';
import {
  invalidatePlazoletasDataCache,
  invalidatePlazoletasImageCache,
} from '../../infrastructure/repositories/plazoletas-cache-api.repository.js';

function fail(status, message) {
  return { status, body: { success: false, error: message, message } };
}

export async function createPlazoletaApiUseCase(method, body = {}) {
  if (method !== 'POST') {
    return fail(405, 'Metodo no permitido');
  }

  const {
    nombre,
    descripcion,
    slug,
    tipo_ubicacion = 'plazoleta',
    categoria_principal_id = null,
    iconoData,
    fondoData,
    productosFondoData,
    iconoUrl,
    fondoUrl,
    productosFondoUrl,
  } = body;

  if (!nombre || !slug) {
    return fail(400, 'Nombre y slug son requeridos');
  }

  try {
    const created = await createPlazoletaRecord({
      nombre,
      descripcion,
      slug,
      tipo_ubicacion,
      categoria_principal_id,
    });

    const images = buildPlazoletaImageRows(
      created.id,
      nombre,
      iconoData || iconoUrl || body.icono_url,
      fondoData || fondoUrl || body.fondo_url,
      productosFondoData || productosFondoUrl || body.products_background_url,
    );

    try {
      await insertPlazoletaImages(images);
    } catch {
      // Si fallan imagenes, no se revierte la plazoleta para mantener compatibilidad.
    }

    const urls = collectImageUrls(images);
    await invalidatePlazoletasDataCache();
    await invalidatePlazoletasImageCache(urls);

    return {
      status: 201,
      body: {
        success: true,
        message: 'Plazoleta creada exitosamente',
        data: {
          plazoleta: created,
          imagenes: images.length,
        },
      },
    };
  } catch {
    return fail(500, 'Error interno del servidor');
  }
}
