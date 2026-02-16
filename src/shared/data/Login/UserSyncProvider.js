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
        console.warn('⚠️ User ID no disponible aún');
        return;
      }

      try {
        setIsSyncing(true);
        setSyncError(null);
        
        await syncUserWithDatabase(user);
        
      } catch (error) {
        // Solo mostrar error si no es 401 (401 es esperado en algunos casos)
        if (error.status !== 401) {
          setSyncError(error.message);
        }
      } finally {
        setIsSyncing(false);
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
