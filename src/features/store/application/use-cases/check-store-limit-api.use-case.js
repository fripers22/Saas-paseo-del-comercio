import {
  countStoresByOwnerId,
  getUserByAuthIdentity
} from '../../infrastructure/repositories/store-read-api.repository.js';

const MAX_STORES_PER_OWNER = 1;

export async function checkStoreLimitApiUseCase(input = {}) {
  const userRecord = await getUserByAuthIdentity(input);

  if (!userRecord || !userRecord.id) {
    return {
      canCreateStore: false,
      storesCount: 0,
      maxStores: MAX_STORES_PER_OWNER,
      message: 'Usuario no encontrado',
      usuario: null,
      userData: null
    };
  }

  const storesCount = await countStoresByOwnerId(userRecord.id);

  return {
    canCreateStore: storesCount < MAX_STORES_PER_OWNER,
    storesCount,
    maxStores: MAX_STORES_PER_OWNER,
    usuario: userRecord,
    userData: userRecord
  };
}
