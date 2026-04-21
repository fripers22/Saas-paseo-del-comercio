/**
 * useStoreVerification - Hook de viewmodel para verificar si usuario tiene tienda
 * 
 * Responsabilidades:
 * - Verificar si el usuario actual tiene una tienda registrada
 * - Exponer estado de verificación y resultado
 * 
 * NO hace:
 * - Lógica de negocio (solo llama a /api/tiendas/by-user)
 * - Acceso directo a Supabase
 * 
 * @created Activity #11 - TAREA-02 Sprint 2
 */

import { useEffect, useState } from 'react';
import { useUser } from '@clerk/nextjs';
import {
  STORE_OWNERSHIP_STATUS,
  hasStoreFromStatus,
  resolveStoreOwnershipStatus
} from '@/features/store/application/contracts/store-ownership-status.contract';

export function useStoreVerification() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [storeOwnershipStatus, setStoreOwnershipStatus] = useState(STORE_OWNERSHIP_STATUS.SYNC_PENDING);
  const [checkingStore, setCheckingStore] = useState(true);

  useEffect(() => {
    const checkUserStore = async () => {
      // Esperar a que Clerk cargue
      if (!isLoaded) {
        return;
      }

      // Si no está autenticado, no tiene tienda
      if (!isSignedIn || !user) {
        setStoreOwnershipStatus(STORE_OWNERSHIP_STATUS.NO_STORE);
        setCheckingStore(false);
        return;
      }

      try {
        const response = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        const result = await response.json();

        // Evita clasificar errores tecnicos como NO_STORE.
        const status = resolveStoreOwnershipStatus({
          responseOk: response.ok,
          result
        });
        setStoreOwnershipStatus(status);
      } catch (error) {
        console.error('Error al verificar tienda del usuario:', error);
        setStoreOwnershipStatus(STORE_OWNERSHIP_STATUS.TRANSIENT_ERROR);
      } finally {
        setCheckingStore(false);
      }
    };

    checkUserStore();
  }, [isLoaded, isSignedIn, user]);

  const hasStore = hasStoreFromStatus(storeOwnershipStatus);

  return {
    hasStore,
    checkingStore,
    storeOwnershipStatus
  };
}
