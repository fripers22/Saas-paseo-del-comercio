import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import { mapStoreForMemberOwnerView } from '../services/organization-store-mapper.service.js';
import {
  getOrganizationHostSummary,
  getUserNameAndEmail,
  listActiveOrganizationMembers,
  listStoresByOwnerWithEmbeddedImages
} from '../../infrastructure/repositories/organization-store-api.repository.js';

function getStoreImagesFromEmbeddedStore(store) {
  return Array.isArray(store.imagen_tienda) ? store.imagen_tienda : [];
}

async function mapOwnerStoresForPrivateView(ownerUserId, ownerPayload) {
  const ownerStores = await listStoresByOwnerWithEmbeddedImages(ownerUserId);

  return ownerStores.map((store) =>
    mapStoreForMemberOwnerView(store, ownerPayload, getStoreImagesFromEmbeddedStore(store))
  );
}

export async function getOrganizationMemberStoresPrivateApiUseCase(method, query = {}, clerkUserId = null) {
  if (method !== 'GET') {
    return {
      status: 405,
      body: {
        success: false,
        error: 'Metodo no permitido'
      }
    };
  }

  if (!clerkUserId) {
    return {
      status: 401,
      body: {
        success: false,
        error: 'No autenticado'
      }
    };
  }

  const organizationId = parsePositiveInteger(query.id);

  if (!organizationId) {
    return {
      status: 400,
      body: {
        success: false,
        error: 'ID de organizacion requerido'
      }
    };
  }

  const organization = await getOrganizationHostSummary(organizationId);

  if (!organization) {
    return {
      status: 404,
      body: {
        success: false,
        error: 'Organizacion no encontrada'
      }
    };
  }

  const stores = [];
  const activeMembers = await listActiveOrganizationMembers(organizationId);

  for (const member of activeMembers) {
    if (!member.usuario_id) continue;

    const memberStores = await mapOwnerStoresForPrivateView(member.usuario_id, {
      nombre: member.nombre,
      email: member.email,
      usuario_id: member.usuario_id
    });

    stores.push(...memberStores);
  }

  if (organization.anfitrion_id) {
    const hostUser = await getUserNameAndEmail(organization.anfitrion_id);

    const hostStores = await mapOwnerStoresForPrivateView(organization.anfitrion_id, {
      nombre: hostUser?.nombre_completo || organization.email_anfitrion,
      email: hostUser?.email || organization.email_anfitrion,
      usuario_id: organization.anfitrion_id,
      es_anfitrion: true
    });

    stores.push(...hostStores);
  }

  return {
    status: 200,
    body: {
      success: true,
      data: stores,
      count: stores.length
    }
  };
}
