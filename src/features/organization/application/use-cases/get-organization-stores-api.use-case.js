import {
  parseBoundedInteger,
  parsePositiveInteger
} from '../services/organization-api-validation.service.js';
import {
  buildStoreFallback,
  mapStoreForOrganizationView
} from '../services/organization-store-mapper.service.js';
import {
  getStoreImages,
  listStoresByOrganizationPaginated
} from '../../infrastructure/repositories/organization-store-api.repository.js';

async function mapStoreWithImages(store) {
  try {
    const images = await getStoreImages(store.id);
    return mapStoreForOrganizationView(store, images, true);
  } catch {
    return buildStoreFallback(store);
  }
}

export async function getOrganizationStoresApiUseCase(method, query = {}) {
  if (method !== 'GET') {
    return {
      status: 405,
      body: {
        success: false,
        error: 'Metodo no permitido',
        message: 'Solo se permite GET'
      }
    };
  }

  const organizationId = parsePositiveInteger(query.id);
  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID invalido',
        message: 'El ID de organizacion debe ser un numero'
      }
    };
  }

  const page = parseBoundedInteger(query.page, { min: 1, max: 9999, fallback: 1 });
  const limit = parseBoundedInteger(query.limit, { min: 1, max: 100, fallback: 12 });

  if (page === null || limit === null) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Parametros invalidos',
        message: 'Los parametros page/limit estan fuera de rango'
      }
    };
  }

  const offset = (page - 1) * limit;
  const { stores, total } = await listStoresByOrganizationPaginated(organizationId, offset, limit);

  const mappedStores = await Promise.all((stores || []).map(mapStoreWithImages));

  const totalPages = Math.ceil(total / limit);

  return {
    status: 200,
    body: {
      success: true,
      data: mappedStores,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasMore: page < totalPages
      },
      message: 'Tiendas obtenidas exitosamente',
      metadata: {
        organizacionId: organizationId,
        timestamp: new Date().toISOString()
      }
    }
  };
}
