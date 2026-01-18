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
      if (!isLoaded || !isSignedIn || !user || isSyncing) {
        return;
      }

      try {
        setIsSyncing(true);
        setSyncError(null);
        
        console.log('🔄 Sincronizando usuario con base de datos...');
        await syncUserWithDatabase(user);
        console.log('✅ Usuario sincronizado correctamente');
        
      } catch (error) {
        console.error('❌ Error sincronizando usuario:', error);
        setSyncError(error.message);
      } finally {
        setIsSyncing(false);
      }
    }

    syncUser();
  }, [user?.id, isLoaded, isSignedIn]);

  // Opcional: Mostrar error si la sincronización falla
  if (syncError) {
    console.warn('⚠️ Error de sincronización:', syncError);
    // Puedes mostrar un mensaje al usuario si lo deseas
  }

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
