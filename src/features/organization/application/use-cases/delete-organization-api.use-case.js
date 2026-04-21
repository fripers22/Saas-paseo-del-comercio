import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import {
  getActiveOrganizationMembers,
  getOrganizationByIdRaw,
  getUserSummaryById
} from '../../infrastructure/repositories/organization-api-read.repository.js';
import {
  clearStoresOrganizationReference,
  deleteOrganizationImages,
  deleteOrganizationMembers,
  deleteOrganizationNotifications,
  deleteOrganizationRecord
} from '../../infrastructure/repositories/organization-api-write.repository.js';
import {
  invalidateOrganizationImageCache,
  invalidateOrganizationsDataCache
} from '../../infrastructure/repositories/organization-cache-api.repository.js';
import { createOrganizationDeletionNotifications } from '../../infrastructure/repositories/organization-notification-api.repository.js';

async function executeWithoutBlocking(operation) {
  try {
    await operation();
  } catch {
    // Se prioriza continuidad del proceso de eliminacion.
  }
}

export async function deleteOrganizationApiUseCase(query = {}) {
  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID invalido',
        message: 'El ID debe ser un numero valido'
      }
    };
  }

  const organization = await getOrganizationByIdRaw(organizationId);
  if (!organization) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Organizacion no encontrada',
        message: `No existe una organizacion con ID ${organizationId}`
      }
    };
  }

  const members = await getActiveOrganizationMembers(organizationId);
  const hostUser = await getUserSummaryById(organization.anfitrion_id);

  if (members.length > 0) {
    await executeWithoutBlocking(() =>
      createOrganizationDeletionNotifications({
        anfitrionId: organization.anfitrion_id,
        anfitrionNombre: hostUser?.nombre_completo || hostUser?.email || 'el Administrador',
        organizacionId: organizationId,
        organizacionNombre: organization.nombre,
        miembrosActivos: members
      })
    );
  }

  await executeWithoutBlocking(() => deleteOrganizationImages(organizationId));
  await executeWithoutBlocking(() => deleteOrganizationMembers(organizationId));
  await executeWithoutBlocking(() => deleteOrganizationNotifications(organizationId));
  await executeWithoutBlocking(() => clearStoresOrganizationReference(organizationId));

  const deletedRows = await deleteOrganizationRecord(organizationId);

  if (deletedRows.length === 0) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Organizacion no encontrada',
        message: `No existe una organizacion con ID ${organizationId}`
      }
    };
  }

  invalidateOrganizationsDataCache();
  invalidateOrganizationImageCache([organization.logo_url, organization.banner_url]);

  return {
    status: 200,
    body: {
      success: true,
      message: 'Organizacion eliminada exitosamente',
      data: {
        id: organizationId,
        nombre: deletedRows[0]?.nombre || organization.nombre
      },
      metadata: {
        timestamp: new Date().toISOString()
      }
    }
  };
}
