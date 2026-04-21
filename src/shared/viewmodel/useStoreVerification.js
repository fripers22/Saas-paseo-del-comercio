/**
 * useStoreVerification - Hook de viewmodel para verificar si usuario tiene tienda
 *
 * Responsabilidades:
 * - Verificar si el usuario actual tiene una tienda registrada
 * - Exponer estado de verificación y resultado
 * - Proporcionar múltiples intentos y diagnosticos
 *
 * NO hace:
 * - Lógica de negocio (solo llama a /api/tiendas/by-user)
 * - Acceso directo a Supabase
 *
 * @created Activity #11 - TAREA-02 Sprint 2
 * @updated 2026-04-21 - Agregar reintentos y mejor diagnostico
 */

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import {
  STORE_OWNERSHIP_STATUS,
  resolveStoreOwnershipStatus,
} from "../../features/store/application/contracts/store-ownership-status.contract.js";

export function useStoreVerification() {
  const { isLoaded, isSignedIn, user } = useUser();
  const [hasStore, setHasStore] = useState(null); // null = no verificado
  const [checkingStore, setCheckingStore] = useState(true);
  const [attemptCount, setAttemptCount] = useState(0);
  const [lastError, setLastError] = useState(null);
  const [storeOwnershipStatus, setStoreOwnershipStatus] = useState(null);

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

      // Estrategia de reintentos (máximo 3 intentos)
      const MAX_ATTEMPTS = 3;
      let finalStatus = STORE_OWNERSHIP_STATUS.TRANSIENT_ERROR;
      let finalError = null;

      for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
          setAttemptCount(attempt);
          const response = await fetch(
            `/api/tiendas/by-user?clerkUserId=${user.id}`,
            {
              method: "GET",
              cache: "no-store", // Asegurar que no hay caché
              headers: {
                "Cache-Control": "no-store",
              },
            },
          );

          const result = await response.json();

          // Resolver estado desde la respuesta
          const status = resolveStoreOwnershipStatus({
            responseOk: response.ok,
            result,
          });

          // Si fue exitoso, terminar
          if (status !== STORE_OWNERSHIP_STATUS.TRANSIENT_ERROR) {
            finalStatus = status;
            setStoreOwnershipStatus(status);
            setCheckingStore(false);
            setLastError(null);
            return;
          }

          // Si fue error transitorio, registrar y reintentar
          finalError = `Error HTTP ${response.status}`;

          if (attempt < MAX_ATTEMPTS) {
            // Esperar antes de reintentar (con backoff exponencial)
            await new Promise((resolve) =>
              setTimeout(resolve, Math.pow(2, attempt - 1) * 500),
            );
          }
        } catch (error) {
          console.error(
            `[useStoreVerification] Intento ${attempt}/${MAX_ATTEMPTS} fallido:`,
            error.message,
          );
          finalError = error.message;

          if (attempt < MAX_ATTEMPTS) {
            // Esperar antes de reintentar
            await new Promise((resolve) =>
              setTimeout(resolve, Math.pow(2, attempt - 1) * 500),
            );
          }
        }
      }

      // Si llegamos aquí, todos los intentos fallaron
      setStoreOwnershipStatus(finalStatus);
      setLastError(finalError);

      // Log de diagnostico
      console.warn(
        "[useStoreVerification] Verificación de tienda falló después de reintentos:",
        {
          userId: user.id?.substring(0, 10),
          attempts: MAX_ATTEMPTS,
          lastError: finalError,
          finalStatus,
        },
      );
    };

    checkUserStore();
  }, [isLoaded, isSignedIn, user]);

  return {
    hasStore,
    checkingStore,
    storeOwnershipStatus,
    // Información de diagnostico (para debug)
    attemptCount,
    lastError,
    isDebugMode: process.env.NODE_ENV === "development",
  };
}
