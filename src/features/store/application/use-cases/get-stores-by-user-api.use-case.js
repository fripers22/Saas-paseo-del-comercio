import {
  getUserByAuthIdentity,
  getStoresByOwnerId
} from '../../infrastructure/repositories/store-read-api.repository.js';

const EMPTY_STORES_RESPONSE = {
  success: true,
  data: [],
  count: 0,
  message: 'No se encontraron tiendas para este usuario'
};

export async function getStoresByUserApiUseCase(payload = {}) {
  const userRecord = await getUserByAuthIdentity(payload);

  if (!userRecord || !userRecord.id) {
    return EMPTY_STORES_RESPONSE;
  }

  const stores = await getStoresByOwnerId(userRecord.id);

  return {
    success: true,
    data: stores,
    count: stores.length
  };
}
