import {
  getValidOrganizationTypes,
  isValidOrganizationType,
  parseBoundedInteger
} from '../services/organization-api-validation.service.js';
import { searchOrganizations } from '../../infrastructure/repositories/organization-api-read.repository.js';

export async function searchOrganizationsApiUseCase(method, query = {}) {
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

  const searchTerm = String(query.q || '').trim();
  if (searchTerm.length < 2) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Termino de busqueda invalido',
        message: 'El termino de busqueda (q) debe tener al menos 2 caracteres'
      }
    };
  }

  const limit = parseBoundedInteger(query.limit, {
    min: 1,
    max: 50,
    fallback: 10
  });

  if (limit === null) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Parametro invalido',
        message: 'El parametro limit debe ser un numero entre 1 y 50'
      }
    };
  }

  if (query.tipo && !isValidOrganizationType(query.tipo)) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Tipo invalido',
        message: `El tipo debe ser uno de: ${getValidOrganizationTypes().join(', ')}`
      }
    };
  }

  const results = await searchOrganizations(searchTerm);
  const filtered = query.tipo
    ? results.filter((organization) => organization?.metadata?.tipo === query.tipo)
    : results;

  const limitedResults = filtered.slice(0, limit);

  return {
    status: 200,
    body: {
      success: true,
      count: limitedResults.length,
      totalMatches: filtered.length,
      data: limitedResults,
      message: 'Busqueda completada exitosamente',
      metadata: {
        searchTerm,
        tipoFiltrado: query.tipo || null,
        limit,
        hasMore: filtered.length > limit,
        timestamp: new Date().toISOString()
      }
    }
  };
}
