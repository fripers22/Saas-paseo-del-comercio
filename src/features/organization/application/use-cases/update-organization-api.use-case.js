import {
  getValidOrganizationTypes,
  isValidOrganizationType,
  normalizeOptionalString,
  parsePositiveInteger
} from '../services/organization-api-validation.service.js';
import {
  normalizeOrganizationSocialNetworks,
  updateOrganization
} from '../../infrastructure/repositories/organization-api-write.repository.js';
import {
  invalidateOrganizationImageCache,
  invalidateOrganizationsDataCache
} from '../../infrastructure/repositories/organization-cache-api.repository.js';

export async function updateOrganizationApiUseCase(query = {}, payload = {}) {
  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID invalido',
        message: 'El ID debe ser un numero'
      }
    };
  }

  const updates = {};

  if (payload.nombre !== undefined) {
    const value = String(payload.nombre || '').trim();
    if (!value) {
      return {
        status: 400,
        body: { success: false, error: 'Nombre invalido', message: 'El nombre no puede estar vacio' }
      };
    }
    if (value.length > 100) {
      return {
        status: 400,
        body: { success: false, error: 'Nombre muy largo', message: 'El nombre no puede exceder 100 caracteres' }
      };
    }
    updates.nombre = value;
  }

  if (payload.tipo !== undefined) {
    const value = String(payload.tipo || '').trim();
    if (!isValidOrganizationType(value)) {
      return {
        status: 400,
        body: {
          success: false,
          error: 'Tipo invalido',
          message: `El tipo debe ser uno de: ${getValidOrganizationTypes().join(', ')}`
        }
      };
    }

    if (value.length > 50) {
      return {
        status: 400,
        body: { success: false, error: 'Tipo muy largo', message: 'El tipo no puede exceder 50 caracteres' }
      };
    }

    updates.tipo = value;
  }

  if (payload.descripcion !== undefined) {
    const value = String(payload.descripcion || '').trim();
    if (!value) {
      return {
        status: 400,
        body: { success: false, error: 'Descripcion invalida', message: 'La descripcion no puede estar vacia' }
      };
    }
    if (value.length > 500) {
      return {
        status: 400,
        body: { success: false, error: 'Descripcion muy larga', message: 'La descripcion no puede exceder 500 caracteres' }
      };
    }
    updates.descripcion = value;
  }

  if (payload.email_anfitrion !== undefined) {
    updates.email_anfitrion = normalizeOptionalString(payload.email_anfitrion);
  }

  if (payload.organizacion_redes_sociales !== undefined) {
    updates.organizacion_redes_sociales = normalizeOrganizationSocialNetworks(payload.organizacion_redes_sociales);
  }

  if (Object.keys(updates).length === 0) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Sin cambios',
        message: 'No se proporcionaron campos para actualizar'
      }
    };
  }

  const updatedOrganization = await updateOrganization(organizationId, updates);

  invalidateOrganizationsDataCache();

  invalidateOrganizationImageCache([
    updatedOrganization?.logoData?.url_imagen,
    updatedOrganization?.bannerData?.url_imagen,
    updatedOrganization?.logo_url,
    updatedOrganization?.banner_url
  ]);

  return {
    status: 200,
    body: {
      success: true,
      data: updatedOrganization,
      message: 'Organizacion actualizada exitosamente',
      metadata: {
        id: organizationId,
        updatedFields: Object.keys(updates),
        timestamp: new Date().toISOString()
      }
    }
  };
}
