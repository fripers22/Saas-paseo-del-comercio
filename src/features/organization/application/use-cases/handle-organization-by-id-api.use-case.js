import { deleteOrganizationApiUseCase } from './delete-organization-api.use-case.js';
import { getOrganizationByIdApiUseCase } from './get-organization-by-id-api.use-case.js';
import { updateOrganizationApiUseCase } from './update-organization-api.use-case.js';

export async function handleOrganizationByIdApiUseCase(method, query = {}, body = {}) {
  if (method === 'GET') {
    return getOrganizationByIdApiUseCase(query);
  }

  if (method === 'PUT') {
    return updateOrganizationApiUseCase(query, body);
  }

  if (method === 'DELETE') {
    return deleteOrganizationApiUseCase(query);
  }

  return {
    status: 405,
    body: {
      success: false,
      error: 'Metodo no permitido',
      message: 'Solo se permiten GET, PUT y DELETE'
    }
  };
}
