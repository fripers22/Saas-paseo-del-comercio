import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { getOrganizationImagesById } from '../../infrastructure/repositories/organization-image-api.repository.js';

export async function getOrganizationImagesApiUseCase(query = {}) {
  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'ID de organizacion invalido'
      }
    };
  }

  const images = await getOrganizationImagesById(organizationId);

  return {
    status: 200,
    body: {
      success: true,
      data: images || []
    }
  };
}
