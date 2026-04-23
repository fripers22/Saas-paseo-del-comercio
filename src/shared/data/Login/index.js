/**
 * =========================================
 * LOGIN - CENTRALIZACIÓN DE DATOS DE CLERK
 * =========================================
 * 
 * Este archivo centraliza los datos del usuario que devuelve Clerk
 * después de autenticarse con Google, Facebook, etc.
 * 
 * @module shared/data/Login
 * @description Manejo de datos de autenticación de Clerk
 * @author Comercio en Santander
 * @created 2026-01-17
 */

// =========================================
// ESTRUCTURA DE DATOS DE CLERK
// =========================================

/**
 * Estructura de datos que devuelve Clerk al autenticarse
 * 
 * user = {
 *   id: string,                          // clerk_user_id único
 *   fullName: string | null,             // Nombre completo del usuario
 *   firstName: string | null,            // Primer nombre
 *   lastName: string | null,             // Apellido
 *   imageUrl: string,                    // URL de la foto de perfil
 *   hasImage: boolean,                   // Si tiene foto de perfil
 *   primaryEmailAddress: {
 *     emailAddress: string,              // Email principal
 *     verification: {
 *       status: 'verified' | 'unverified'
 *     }
 *   },
 *   emailAddresses: Array,               // Todos los emails
 *   primaryPhoneNumber: {
 *     phoneNumber: string | null
 *   } | null,
 *   externalAccounts: [                  // Cuentas externas vinculadas
 *     {
 *       provider: 'google' | 'facebook' | 'github' | ...,
 *       emailAddress: string,
 *       firstName: string,
 *       lastName: string,
 *       imageUrl: string
 *     }
 *   ],
 *   createdAt: number,                   // Timestamp de creación
 *   updatedAt: number,                   // Timestamp de última actualización
 *   lastSignInAt: number | null,         // Último login
 *   publicMetadata: object,              // Metadata pública
 *   privateMetadata: object,             // Metadata privada
 *   unsafeMetadata: object               // Metadata no segura (editable por usuario)
 * }
 */

// =========================================
// FUNCIONES DE SINCRONIZACIÓN
// =========================================

/**
 * Transforma los datos de Clerk al formato de nuestra base de datos
 * @param {Object} clerkUser - Objeto de usuario de Clerk
 * @returns {Object} Datos formateados para Supabase
 */
export function transformClerkUserData(clerkUser) {
  if (!clerkUser) return null;

  return {
    clerk_user_id: clerkUser.id,
    nombre_completo: clerkUser.fullName || `${clerkUser.firstName || ''} ${clerkUser.lastName || ''}`.trim(),
    email: clerkUser.primaryEmailAddress?.emailAddress || '',
    telefono: clerkUser.primaryPhoneNumber?.phoneNumber || null,
    ultimo_login: new Date(clerkUser.lastSignInAt || Date.now()).toISOString(),
    perfil_publico: true,
    estado_usuario: 'activo',
  };
}

/**
 * Sincroniza el usuario de Clerk con la base de datos de Supabase
 * Crea el usuario si no existe, o actualiza el último login
 * 
 * @param {Object} clerkUser - Objeto de usuario de Clerk
 * @returns {Promise<Object>} Usuario de Supabase
 */
export async function syncUserWithDatabase(clerkUser) {
  if (!clerkUser || !clerkUser.id) {
    throw new Error('Usuario de Clerk inválido');
  }

  try {

    const userData = transformClerkUserData(clerkUser);

    // Llamar a la API para sincronizar
    const response = await fetch('/api/usuarios/sync', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(userData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      // Log detallado del error para debugging
      console.error('❌ [syncUserWithDatabase] Error sincronizando usuario:', {
        status: response.status,
        clerkUserId: clerkUser.id?.substring(0, 20),
        email: clerkUser.primaryEmailAddress?.emailAddress,
        error: errorData
      });
      
      // LANZAR ERROR para que UserSyncProvider pueda reintentar
      const error = new Error(`Error al sincronizar usuario: ${response.status}`);
      error.status = response.status;
      error.details = errorData;
      throw error;
    }

    const { usuario, isNewUser } = await response.json();

    return usuario;

  } catch (error) {
    throw error;
  }
}

/**
 * Obtiene los datos del usuario autenticado desde Supabase
 * usando el Clerk ID
 * 
 * @param {string} clerkUserId - ID de usuario de Clerk
 * @returns {Promise<Object>} Usuario de Supabase con rol incluido
 */
export async function getAuthenticatedUserData(clerkUserId) {
  if (!clerkUserId) return null;

  try {
    const response = await fetch('/api/usuarios/me');

    if (!response.ok) {
      if (response.status === 404) {
        console.warn('⚠️ Usuario no encontrado en Supabase:', clerkUserId);
        return null;
      }
      throw new Error('Error obteniendo datos de usuario');
    }

    const { usuario } = await response.json();
    return usuario;

  } catch (error) {
    return null;
  }
}

/**
 * Verifica si el usuario tiene un rol específico
 * 
 * @param {string} clerkUserId - ID de usuario de Clerk
 * @param {string} roleName - Nombre del rol ('cliente')
 * @returns {Promise<boolean>}
 */
export async function hasRole(clerkUserId, roleName) {
  try {
    const userData = await getAuthenticatedUserData(clerkUserId);
    if (!userData) return false;
    return userData.rol === roleName;
  } catch (error) {
    return false;
  }
}

/**
 * Obtiene el proveedor de autenticación usado (Google, Facebook, etc.)
 * 
 * @param {Object} clerkUser - Objeto de usuario de Clerk
 * @returns {string} Nombre del proveedor
 */
export function getAuthProvider(clerkUser) {
  if (!clerkUser?.externalAccounts || clerkUser.externalAccounts.length === 0) {
    return 'email'; // Autenticación con email/contraseña
  }

  // Retornar el primer proveedor externo
  return clerkUser.externalAccounts[0].provider;
}

/**
 * Extrae información de la cuenta externa (Google, Facebook, etc.)
 * 
 * @param {Object} clerkUser - Objeto de usuario de Clerk
 * @returns {Object|null} Información de la cuenta externa
 */
export function getExternalAccountInfo(clerkUser) {
  if (!clerkUser?.externalAccounts || clerkUser.externalAccounts.length === 0) {
    return null;
  }

  const account = clerkUser.externalAccounts[0];
  return {
    provider: account.provider,
    email: account.emailAddress,
    firstName: account.firstName,
    lastName: account.lastName,
    imageUrl: account.imageUrl,
  };
}

// =========================================
// EXPORTACIONES
// =========================================

export default {
  transformClerkUserData,
  syncUserWithDatabase,
  getAuthenticatedUserData,
  hasRole,
  getAuthProvider,
  getExternalAccountInfo,
};
