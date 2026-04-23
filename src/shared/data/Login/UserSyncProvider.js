/**
 * =========================================
 * EJEMPLO: SINCRONIZACIÓN AUTOMÁTICA DE USUARIOS
 * =========================================
 * 
 * Este archivo muestra cómo implementar la sincronización automática
 * de usuarios de Clerk con Supabase en tu aplicación.
 * 
 * Puedes copiar el componente UserSyncProvider a tu _app.jsx
 * 
 * @created 2026-01-17
 */

import { useUser } from '@clerk/nextjs';
import { useEffect, useState } from 'react';
import { syncUserWithDatabase } from './index';

/**
 * Componente que sincroniza automáticamente usuarios de Clerk con Supabase
 * Debe ser usado dentro del ClerkProvider
 */
export function UserSyncProvider({ children }) {
  const { user, isLoaded, isSignedIn } = useUser();
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState(null);

  useEffect(() => {
    async function syncUser() {
      // Validar que todo esté listo antes de sincronizar
      if (!isLoaded || !isSignedIn || !user || isSyncing) {
        return;
      }

      // Validar que el usuario tenga ID (evita 401 durante hidratación)
      if (!user.id) {
        console.warn('⚠️ [UserSyncProvider] User ID no disponible aún');
        return;
      }

      // Reintentar hasta 3 veces con backoff exponencial
      const MAX_RETRIES = 3;
      let lastError = null;

      setIsSyncing(true);

      for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
        try {
          setSyncError(null);
          
          console.log(`🔄 [UserSyncProvider] Sincronizando usuario (intento ${attempt}/${MAX_RETRIES})...`);
          
          await syncUserWithDatabase(user);
          
          // ✅ Éxito: salir del loop
          console.log(`✅ [UserSyncProvider] Usuario sincronizado exitosamente (intento ${attempt})`);
          setIsSyncing(false);
          return;
          
        } catch (error) {
          lastError = error;
          
          // No reintentar en errores 401 (no autenticado) o 403 (forbidden)
          if (error.status === 401 || error.status === 403) {
            console.warn(`⚠️ [UserSyncProvider] Error de autenticación (${error.status}), no se reintentará`);
            break;
          }
          
          console.warn(`⚠️ [UserSyncProvider] Error en intento ${attempt}/${MAX_RETRIES}:`, {
            message: error.message,
            status: error.status
          });
          
          // Esperar antes de reintentar (backoff exponencial: 1s, 2s, 4s)
          if (attempt < MAX_RETRIES) {
            const delay = Math.pow(2, attempt - 1) * 1000;
            console.log(`⏳ [UserSyncProvider] Esperando ${delay}ms antes del siguiente intento...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }

      // Si llegamos aquí, todos los intentos fallaron
      setIsSyncing(false);
      
      if (lastError && lastError.status !== 401 && lastError.status !== 403) {
        setSyncError(lastError.message);
        console.error(`❌ [UserSyncProvider] Usuario NO sincronizado después de ${MAX_RETRIES} intentos`);
        console.error(`❌ [UserSyncProvider] Error final:`, lastError);
      }
    }

    syncUser();
  }, [user?.id, isLoaded, isSignedIn]);

  // Opcional: Mostrar error si la sincronización falla (silencioso)
  // syncError está disponible si necesitas mostrarlo al usuario

  return children;
}

/**
 * EJEMPLO DE USO EN _app.jsx:
 * 
 * import { ClerkProvider } from "@clerk/nextjs";
 * import { UserSyncProvider } from "@/shared/data/Login/UserSyncProvider";
 * import { esES } from "@clerk/localizations";
 * 
 * function MyApp({ Component, pageProps }) {
 *   return (
 *     <ClerkProvider localization={esES}>
 *       <UserSyncProvider>
 *         <Component {...pageProps} />
 *       </UserSyncProvider>
 *     </ClerkProvider>
 *   );
 * }
 * 
 * export default MyApp;
 */

export default UserSyncProvider;
