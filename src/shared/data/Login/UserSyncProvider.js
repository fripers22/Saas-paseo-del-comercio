/**
 * =========================================
 * SINCRONIZACIÓN AUTOMÁTICA DE USUARIOS
 * =========================================
 *
 * Este archivo sincroniza usuarios de Clerk con Supabase.
 * NO reintenta en errores 429 para evitar loop infinito.
 */

import { useUser } from "@clerk/nextjs";
import { useEffect, useState, useRef } from "react";
import { syncUserWithDatabase } from "./index";

/**
 * Componente que sincroniza automáticamente usuarios de Clerk con Supabase
 * Debe ser usado dentro del ClerkProvider
 */
export function UserSyncProvider({ children }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const [syncError, setSyncError] = useState(null);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    async function syncUser() {
      // Validar que todo esté listo antes de sincronizar
      if (!isLoaded || !isSignedIn || !user || !user.id) {
        return;
      }

      // Evitar sincronizaciones concurrentes
      if (isSyncingRef.current) {
        return;
      }

      isSyncingRef.current = true;
      setSyncError(null);

      try {
        await syncUserWithDatabase(user);
      } catch (error) {
        // NO reintentar en 429 - el rate limit ya fue alcanzado
        if (error.status === 429) {
          console.warn(
            "⚠️ [UserSyncProvider] Rate limit alcanzado, omitiendo sincronización",
          );
          isSyncingRef.current = false;
          return;
        }

        // Errores 401/403 son esperados para usuarios no autenticados
        if (error.status === 401 || error.status === 403) {
          isSyncingRef.current = false;
          return;
        }

        console.warn(
          "⚠️ [UserSyncProvider] Error sincronizando:",
          error.message,
        );
        setSyncError(error.message);
      } finally {
        isSyncingRef.current = false;
      }
    }

    syncUser();
  }, [user?.id, isLoaded, isSignedIn]);

  return children;
}
