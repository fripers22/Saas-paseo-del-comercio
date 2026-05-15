import {
  parseBooleanQuery,
} from '../services/plazoleta-api-validation.service.js';
import {
  getPlazoletasSummary,
  getPlazoletasWithImages,
} from '../../infrastructure/repositories/plazoletas-api.repository.js';
import {
  getCachedPlazoletasData,
} from '../../infrastructure/repositories/plazoletas-cache-api.repository.js';

function fail(status, error, message) {
  return {
    status,
    body: {
      success: false,
      error,
      message,
    },
  };
}

export async function getPlazoletasApiUseCase(method, query = {}) {
  if (method !== 'GET') {
    return fail(405, 'METHOD_NOT_ALLOWED', 'Solo se permite GET');
  }

  try {
    if (parseBooleanQuery(query.summary, false)) {
      const summary = await getPlazoletasSummary();
      return {
        status: 200,
        body: {
          success: true,
          count: summary.length,
          data: summary,
          message: 'Resumen de plazoletas obtenido exitosamente',
        },
      };
    }

    const options = {
      includeImages: parseBooleanQuery(query.include_images, true),
      onlyActive: parseBooleanQuery(query.only_active, true),
      tipoUbicacion: query.tipo_ubicacion || null,
    };

    const { data, cacheStatus } = await getCachedPlazoletasData(
      () => getPlazoletasWithImages(options),
    );

    return {
      status: 200,
      body: {
        success: true,
        count: data.length,
        data,
        message: 'Plazoletas obtenidas exitosamente',
        metadata: {
          includeImages: options.includeImages,
          onlyActive: options.onlyActive,
          filteredByTipo: Boolean(options.tipoUbicacion),
          cache: cacheStatus,
        },
      },
    };
  } catch (error) {
    // Log detallado para depuración
    console.error('❌ [API] Error en getPlazoletasApiUseCase:', error);
    if (error instanceof Error) {
      return fail(500, 'GET_PLAZOLETAS_ERROR', `Error interno del servidor: ${error.message}`);
    }
    return fail(500, 'GET_PLAZOLETAS_ERROR', 'Error interno del servidor');
  }
}
