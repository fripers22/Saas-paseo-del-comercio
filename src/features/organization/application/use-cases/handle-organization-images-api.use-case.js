import { getOrganizationImagesApiUseCase } from './get-organization-images-api.use-case.js';
import { uploadOrganizationImageApiUseCase } from './upload-organization-image-api.use-case.js';

export async function handleOrganizationImagesApiUseCase(method, query = {}, req) {
  if (method === 'GET') {
    return getOrganizationImagesApiUseCase(query);
  }

  if (method === 'POST') {
    return uploadOrganizationImageApiUseCase(query, req);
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
