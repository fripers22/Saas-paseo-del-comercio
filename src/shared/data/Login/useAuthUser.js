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

import { useUser } from '@clerk/nextjs';
import { useState, useEffect } from 'react';
import { syncUserWithDatabase, getAuthenticatedUserData, getAuthProvider, getExternalAccountInfo } from './index';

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

  // Función para cargar/refrescar datos del usuario
  const loadUserData = async () => {
    if (!clerkLoaded || !isSignedIn || !clerkUser) {
      setIsLoading(false);
      setDbUser(null);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Sincronizar con base de datos (crear o actualizar)
      await syncUserWithDatabase(clerkUser);

      // Obtener datos completos de Supabase
      const userData = await getAuthenticatedUserData(clerkUser.id);
      setDbUser(userData);

    } catch (err) {
      console.error('❌ Error cargando datos de usuario:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Cargar datos cuando el usuario de Clerk esté disponible
  useEffect(() => {
    loadUserData();
  }, [clerkUser?.id, clerkLoaded, isSignedIn]);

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
    isAdmin: dbUser?.rol === 'admin',
    isPropietario: dbUser?.rol === 'propietario',
    isCliente: dbUser?.rol === 'cliente',
  };
}

export default useAuthUser;
