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

export function useStoreVerification() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [hasStore, setHasStore] = useState(null); // null = no verificado
  const [checkingStore, setCheckingStore] = useState(true);

  useEffect(() => {
    const checkUserStore = async () => {
      // Esperar a que Clerk cargue
      if (!isLoaded) {
        return;
      }

      // Si no está autenticado, no tiene tienda
      if (!isSignedIn || !user) {
        setHasStore(false);
        setCheckingStore(false);
        return;
      }

      try {
        const response = await fetch(`/api/tiendas/by-user?clerkUserId=${user.id}`);
        const result = await response.json();

        if (result.success && result.data && result.data.length > 0) {
          setHasStore(true);
        } else {
          setHasStore(false);
        }
      } catch (error) {
        console.error('Error al verificar tienda del usuario:', error);
        setHasStore(false);
      } finally {
        setCheckingStore(false);
      }
    };

    checkUserStore();
  }, [isLoaded, isSignedIn, user]);

  return {
    hasStore,
    checkingStore
  };
}
