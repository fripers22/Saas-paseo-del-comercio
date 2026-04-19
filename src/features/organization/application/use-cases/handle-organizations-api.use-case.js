import { createOrganizationApiUseCase } from './create-organization-api.use-case.js';
import { listOrganizationsApiUseCase } from './list-organizations-api.use-case.js';

export async function handleOrganizationsApiUseCase(method, query = {}, body = {}) {
  if (method === 'GET') {
    return listOrganizationsApiUseCase(query);
  }

  if (method === 'POST') {
    return createOrganizationApiUseCase(body);
  }

  return {
    status: 405,
    body: {
      success: false,
      error: 'Metodo no permitido',
      message: 'Solo se permiten GET y POST'
    }
  };
}
