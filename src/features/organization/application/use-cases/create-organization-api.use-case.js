import {
  getValidOrganizationTypes,
  isValidOrganizationType,
  normalizeOptionalString
} from '../services/organization-api-validation.service.js';
import {
  createOrganization,
  getOrganizationsByHost,
  hasOrganizationForHost,
  normalizeOrganizationSocialNetworks
} from '../../infrastructure/repositories/organization-api-write.repository.js';
import {
  invalidateOrganizationImageCache,
  invalidateOrganizationsDataCache
} from '../../infrastructure/repositories/organization-cache-api.repository.js';

export async function createOrganizationApiUseCase(payload = {}) {
  const { nombre, tipo, descripcion, email_anfitrion: hostEmail, anfitrion_id: hostId } = payload;

  if (!nombre || !tipo || !descripcion) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Datos incompletos',
        message: 'Los campos nombre, tipo y descripcion son obligatorios'
      }
    };
  }

  if (!hostId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Anfitrion requerido',
        message: 'Se requiere el ID del anfitrion para crear la organizacion'
      }
    };
  }

  if (!isValidOrganizationType(tipo)) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Tipo invalido',
        message: `El tipo debe ser uno de: ${getValidOrganizationTypes().join(', ')}`
      }
    };
  }

  if (String(nombre).length > 100 || String(tipo).length > 50 || String(descripcion).length > 500) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'Datos invalidos',
        message: 'Revisa los limites de nombre, tipo y descripcion'
      }
    };
  }

  const alreadyHasOrganization = await hasOrganizationForHost(hostId);
  if (alreadyHasOrganization) {
    const existing = await getOrganizationsByHost(hostId);

    return {
      status: 409,
      body: {
        success: false,
        error: 'Organizacion ya existe',
        message: 'Ya tienes una organizacion creada. Solo puedes tener una organizacion por usuario.',
        data: {
          organizacion_existente: existing?.[0] || null
        }
      }
    };
  }

  const newOrganization = await createOrganization({
    nombre: String(nombre).trim(),
    tipo: String(tipo).trim(),
    descripcion: String(descripcion).trim(),
    email_anfitrion: normalizeOptionalString(hostEmail),
    anfitrion_id: hostId,
    organizacion_redes_sociales: normalizeOrganizationSocialNetworks(payload.organizacion_redes_sociales)
  });

  invalidateOrganizationsDataCache();

  invalidateOrganizationImageCache([
    newOrganization?.logo_url,
    newOrganization?.banner_url,
    newOrganization?.logoData?.url_imagen,
    newOrganization?.bannerData?.url_imagen
  ]);

  return {
    status: 201,
    body: {
      success: true,
      data: newOrganization,
      message: 'Organizacion creada exitosamente',
      metadata: {
        id: newOrganization?.id,
        timestamp: new Date().toISOString()
      }
    }
  };
}
