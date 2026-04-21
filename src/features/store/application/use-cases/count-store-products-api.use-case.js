import { countPublishedProductsByStoreId } from '../../infrastructure/repositories/store-read-api.repository.js';

export async function countStoreProductsApiUseCase(storeId) {
  if (!storeId) {
    return {
      success: false,
      status: 400,
      error: 'storeId is required'
    };
  }

  const count = await countPublishedProductsByStoreId(storeId);

  return {
    success: true,
    status: 200,
    storeId,
    count
  };
}
