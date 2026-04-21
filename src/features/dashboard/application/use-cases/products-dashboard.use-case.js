import {
  STORE_OWNERSHIP_STATUS,
  resolveStoreOwnershipStatus
} from '@/features/store/application/contracts/store-ownership-status.contract';

const NO_CACHE_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-cache, no-store, must-revalidate',
  Pragma: 'no-cache',
  Expires: '0'
};

export const getStoreIdByClerkUserId = async (clerkUserId) => {
  if (!clerkUserId) {
    return null;
  }

  const response = await fetch(`/api/tiendas/by-user?clerkUserId=${clerkUserId}`);
  const storeData = await response.json().catch(() => ({}));

  const ownershipStatus = resolveStoreOwnershipStatus({
    responseOk: response.ok,
    result: storeData
  });

  if (ownershipStatus === STORE_OWNERSHIP_STATUS.HAS_STORE) {
    return storeData.data[0].id;
  }

  if (ownershipStatus === STORE_OWNERSHIP_STATUS.NO_STORE) {
    return null;
  }

  throw new Error(storeData.error || `Error al obtener tienda: ${response.status}`);
};

export const getDashboardProductsByStoreId = async (storeId) => {
  if (!storeId) {
    return [];
  }

  const response = await fetch('/api/cardsproductos', {
    method: 'POST',
    headers: NO_CACHE_HEADERS,
    cache: 'no-store',
    body: JSON.stringify({
      storeId,
      limit: 100,
      status: null
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || 'Error al cargar productos');
  }

  const data = await response.json();
  return data.products || [];
};

export const getDashboardProductsByUserId = async (clerkUserId) => {
  const storeId = await getStoreIdByClerkUserId(clerkUserId);
  if (!storeId) {
    return { storeId: null, products: [] };
  }

  const products = await getDashboardProductsByStoreId(storeId);
  return { storeId, products };
};

export const invalidateDashboardProductsCache = async (storeId) => {
  if (!storeId) {
    return;
  }

  await fetch(`/api/cardsproductos?invalidateStore=${storeId}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
};

export const getProductDetailsById = async (productId) => {
  if (!productId || productId === 'undefined' || productId === 'null') {
    return null;
  }

  const response = await fetch(`/api/products/${productId}`);
  if (!response.ok) {
    return null;
  }

  const data = await response.json();
  return data.product || null;
};

export const deleteProductById = async (productId) => {
  const response = await fetch(`/api/products/${productId}`, {
    method: 'DELETE'
  });

  const result = await response.json();
  if (!response.ok || !result.success) {
    throw new Error(result.error || 'Error al eliminar el producto');
  }

  return result;
};
