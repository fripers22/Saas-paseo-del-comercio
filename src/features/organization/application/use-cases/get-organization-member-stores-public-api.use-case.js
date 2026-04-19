import { parsePositiveInteger } from '../services/organization-api-validation.service.js';
import {
  buildStoreFallback,
  mapStoreForOrganizationView
} from '../services/organization-store-mapper.service.js';
import {
  getOrganizationHostSummary,
  getStoreImages,
  listActiveOrganizationMembers,
  listStoresByOwner
} from '../../infrastructure/repositories/organization-store-api.repository.js';

async function mapOwnerStoresToPublicView(ownerUserId) {
  const ownerStores = await listStoresByOwner(ownerUserId);

  return Promise.all(
    ownerStores.map(async (store) => {
      try {
        const images = await getStoreImages(store.id);
        return mapStoreForOrganizationView(store, images);
      } catch {
        return buildStoreFallback(store);
      }
    })
  );
}

export async function getOrganizationMemberStoresPublicApiUseCase(method, query = {}) {
  if (method !== 'GET') {
    return {
      status: 405,
      body: {
        success: false,
        error: 'Metodo no permitido'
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
    const memberStores = await mapOwnerStoresToPublicView(member.usuario_id);
    stores.push(...memberStores);
  }

  if (organization.anfitrion_id) {
    const hostStores = await mapOwnerStoresToPublicView(organization.anfitrion_id);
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
