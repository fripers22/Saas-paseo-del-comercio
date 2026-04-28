export const STORE_OWNERSHIP_STATUS = {
  HAS_STORE: 'HAS_STORE',
  NO_STORE: 'NO_STORE',
  IDENTITY_ERROR: 'IDENTITY_ERROR',
  TRANSIENT_ERROR: 'TRANSIENT_ERROR',
  SYNC_PENDING: 'SYNC_PENDING'
};

export function resolveStoreOwnershipStatus({ responseOk, result }) {
  if (!responseOk) {
    if (result?.errorType === STORE_OWNERSHIP_STATUS.IDENTITY_ERROR) {
      return STORE_OWNERSHIP_STATUS.IDENTITY_ERROR;
    }

    if (result?.errorType === STORE_OWNERSHIP_STATUS.SYNC_PENDING) {
      return STORE_OWNERSHIP_STATUS.SYNC_PENDING;
    }

    return STORE_OWNERSHIP_STATUS.TRANSIENT_ERROR;
  }

  const hasStore = Boolean(result?.success && Array.isArray(result?.data) && result.data.length > 0);
  return hasStore ? STORE_OWNERSHIP_STATUS.HAS_STORE : STORE_OWNERSHIP_STATUS.NO_STORE;
}

export function hasStoreFromStatus(status) {
  if (status === STORE_OWNERSHIP_STATUS.HAS_STORE) return true;
  if (status === STORE_OWNERSHIP_STATUS.NO_STORE) return false;
  return null;
}
