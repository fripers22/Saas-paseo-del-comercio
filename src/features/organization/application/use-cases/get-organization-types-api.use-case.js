import { ORGANIZATION_TYPE_LABELS } from '../services/organization-api-validation.service.js';
import { getOrganizationTypeEntries } from '../../infrastructure/repositories/organization-api-read.repository.js';

export async function getOrganizationTypesApiUseCase(method) {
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

  const organizationTypes = getOrganizationTypeEntries().map(([key, value]) => ({
    value,
    label: ORGANIZATION_TYPE_LABELS[value] || value,
    key
  }));

  return {
    status: 200,
    body: {
      success: true,
      data: organizationTypes,
      count: organizationTypes.length,
      message: 'Tipos de organizacion obtenidos exitosamente'
    }
  };
}
