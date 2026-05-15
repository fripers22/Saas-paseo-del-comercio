/**
 * =========================================
 * HOOK: useAuthUser
 * =========================================
 *
 * Hook personalizado que combina los datos de Clerk con Supabase
 * y proporciona una interfaz unificada para acceder a los datos del usuario
 *
 * @module shared/data/Login
 * @author Comercio en Santander
 * @created 2026-01-17
 */

import { useUser } from "@clerk/nextjs";
import { useState, useEffect, useRef } from "react";
import {
  syncUserWithDatabase,
  getAuthenticatedUserData,
  getAuthProvider,
  getExternalAccountInfo,
} from "./index";

/**
 * Hook personalizado para obtener datos completos del usuario autenticado
 *
 * @returns {Object} Datos del usuario y funciones auxiliares
 *
 * @example
 * function MiComponente() {
 *   const {
 *     clerkUser,      // Usuario de Clerk
 *     dbUser,         // Usuario de Supabase con rol
 *     isLoading,      // Estado de carga
 *     isAuthenticated,// Si está autenticado
 *     provider,       // Proveedor de autenticación (google, facebook, email)
 *     refresh         // Función para refrescar datos
 *   } = useAuthUser();
 *
 *   if (isLoading) return <div>Cargando...</div>;
 *   if (!isAuthenticated) return <div>No autenticado</div>;
 *
 *   return (
 *     <div>
 *       <p>Hola, {dbUser.nombre_completo}</p>
 *       <p>Rol: {dbUser.rol}</p>
 *       <p>Autenticado con: {provider}</p>
 *     </div>
 *   );
 * }
 */
export function useAuthUser() {
  const { user: clerkUser, isLoaded: clerkLoaded, isSignedIn } = useUser();
  const [dbUser, setDbUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Refs para evitar sincronizaciones concurrentes o innecesarias
  const isSyncingRef = useRef(false);
  const lastSyncedUserIdRef = useRef(null);

  // Función para cargar/refrescar datos del usuario
  const loadUserData = async () => {
    // Esperar a que Clerk cargue completamente
    if (!clerkLoaded || !isSignedIn || !clerkUser?.id) {
      setIsLoading(false);
      setDbUser(null);
      return;
    }

    // Evitar sincronizaciones concurrentes
    if (isSyncingRef.current) {
      return;
    }

    // Evitar re-sincronizar si ya lo hicimos para este usuario
    if (lastSyncedUserIdRef.current === clerkUser.id && dbUser) {
      setIsLoading(false);
      return;
    }

    try {
      isSyncingRef.current = true;
      setError(null);

      // Sincronizar con base de datos (crear o actualizar)
      try {
        const syncResult = await syncUserWithDatabase(clerkUser);
        lastSyncedUserIdRef.current = clerkUser.id;

        // Obtener datos completos de Supabase (si la sincronización funcionó)
        if (syncResult) {
          try {
            const userData = await getAuthenticatedUserData(clerkUser.id);
            setDbUser(userData);
          } catch (err) {
            // Si falla obtener de Supabase, usar datos de Clerk
            setDbUser(syncResult);
          }
        }
      } catch (syncErr) {
        // Si falla sync (ej: 429 rate limit), no lanzar para evitar reintentos automáticos
        if (syncErr.status === 429) {
          console.warn("⚠️ Rate limit alcanzado en sync, omitiendo error");
          setError("Demasiados intentos, intenta más tarde");
          setIsLoading(false);
          return;
        }
        throw syncErr;
      }
    } catch (err) {
      console.warn("⚠️ Error de sincronización:", err.message);
      setError(err.message);
      // La app continúa funcionando aunque falle
    } finally {
      isSyncingRef.current = false;
      setIsLoading(false);
    }
  };

  // Cargar datos solo cuando el ID del usuario de Clerk esté disponible y cambie
  useEffect(() => {
    // Resetear si cambia de usuario
    if (clerkUser?.id && lastSyncedUserIdRef.current !== clerkUser.id) {
      lastSyncedUserIdRef.current = null;
      dbUser && setDbUser(null);
    }
    loadUserData();
  }, [clerkUser?.id]);

  return {
    // Datos de Clerk
    clerkUser,

    // Datos de Supabase
    dbUser,

    // Estados
    isLoading: !clerkLoaded || isLoading,
    isAuthenticated: isSignedIn && !!dbUser,
    error,

    // Información adicional
    provider: clerkUser ? getAuthProvider(clerkUser) : null,
    externalAccount: clerkUser ? getExternalAccountInfo(clerkUser) : null,

    // Funciones
    refresh: loadUserData,

    // Verificaciones de rol
    isAdmin: dbUser?.rol === "admin",
    isPropietario: dbUser?.rol === "propietario",
    isCliente: dbUser?.rol === "cliente",
  };
}

export default useAuthUser;
