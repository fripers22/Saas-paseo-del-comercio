import { parseBoundedInteger, isValidOrganizationType, getValidOrganizationTypes } from '../services/organization-api-validation.service.js';
import { listOrganizations } from '../../infrastructure/repositories/organization-api-read.repository.js';

export async function listOrganizationsApiUseCase(query = {}) {
  const { tipo, anfitrion_id: hostId } = query;

  const limit = parseBoundedInteger(query.limit, {
    min: 1,
    max: 100,
    fallback: 20
  });

  if (limit === null) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Parametro invalido',
        message: 'El parametro limit debe ser un numero entre 1 y 100'
      }
    };
  }

  if (tipo && !isValidOrganizationType(tipo)) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Tipo invalido',
        message: `El tipo debe ser uno de: ${getValidOrganizationTypes().join(', ')}`
      }
    };
  }

  const options = { limit };
  if (tipo) options.tipo = tipo;
  if (hostId) options.anfitrion_id = hostId;

  const organizations = await listOrganizations(options);

  return {
    status: 200,
    body: {
      success: true,
      count: organizations.length,
      data: organizations,
      message: 'Organizaciones obtenidas exitosamente',
      metadata: {
        total: organizations.length,
        filteredByTipo: Boolean(tipo),
        limit,
        timestamp: new Date().toISOString()
      }
    }
  };
}
