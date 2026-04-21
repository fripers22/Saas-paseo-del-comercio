import { getOrganizationByHostId } from '../../infrastructure/repositories/organization-api-read.repository.js';

export async function getOrganizationByHostApiUseCase(method, query = {}) {
  if (method !== 'GET') {
    return {
      status: 405,
      body: {
        success: false,
        message: 'Metodo no permitido. Solo GET esta soportado.'
      }
    };
  }

  const hostId = query.anfitrion_id;

  if (!hostId) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'El parametro anfitrion_id es requerido'
      }
    };
  }

  const organization = await getOrganizationByHostId(hostId);

  if (!organization) {
    return {
      status: 200,
      body: {
        success: false,
        data: null,
        message: 'No se encontro organizacion para este usuario'
      }
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      data: organization,
      message: 'Organizacion encontrada'
    }
  };
}
