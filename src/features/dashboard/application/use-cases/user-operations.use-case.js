/**
 * Use Case: Sincronizar sesión de usuario con el servidor
 * 
 * @returns {Promise<{success: boolean, authenticated?: boolean, error?: string}>}
 */
export async function syncUserSessionUseCase() {
  const intentosMaximos = 4;

  for (let intento = 1; intento <= intentosMaximos; intento++) {
    try {
      const response = await fetch('/api/usuarios/sync', {
        method: 'GET',
        credentials: 'include',
        cache: 'no-store'
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && (data?.authenticated === true || data?.success === true)) {
        return {
          success: true,
          authenticated: true
        };
      }
    } catch (error) {
      console.warn(`[syncUserSessionUseCase] Intento ${intento}/${intentosMaximos} falló:`, error.message);
    }

    // Esperar antes del siguiente intento (excepto el último)
    if (intento < intentosMaximos) {
      await new Promise((resolve) => setTimeout(resolve, 300));
    }
  }

  return {
    success: false,
    authenticated: false,
    error: 'No se pudo sincronizar la sesión después de múltiples intentos'
  };
}

/**
 * Use Case: Obtener tiendas de un usuario por Clerk ID
 * 
 * @param {string} clerkUserId - ID del usuario en Clerk
 * @returns {Promise<{success: boolean, stores?: Array, error?: string}>}
 */
export async function getUserStoresByClerkIdUseCase(clerkUserId) {
  if (!clerkUserId) {
    return {
      success: false,
      stores: [],
      error: 'ID de usuario es requerido'
    };
  }

  try {
    const response = await fetch(`/api/tiendas/by-user?clerkUserId=${clerkUserId}`);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error(`❌ Error al obtener tiendas: ${response.status}`, errorData);
      
      return {
        success: false,
        stores: [],
        error: errorData.message || `Error HTTP ${response.status}`,
        status: response.status
      };
    }
    
    const data = await response.json();
    
    if (data.success && data.data) {
      return {
        success: true,
        stores: data.data
      };
    }

    return {
      success: false,
      stores: [],
      error: 'No se encontraron tiendas para este usuario'
    };
  } catch (error) {
    console.error('❌ Error en getUserStoresByClerkIdUseCase:', error);
    return {
      success: false,
      stores: [],
      error: error.message || 'Error al conectar con el servidor'
    };
  }
}

/**
 * Use Case: Obtener usuario por ID
 * 
 * @param {string} userId - ID del usuario
 * @returns {Promise<{success: boolean, user?: Object, error?: string}>}
 */
export async function getUserByIdUseCase(userId) {
  if (!userId) {
    return {
      success: false,
      error: 'ID de usuario es requerido'
    };
  }

  try {
    const response = await fetch(`/api/usuarios/${userId}`);
    const result = await response.json();
    
    if (result.success && result.data) {
      return {
        success: true,
        user: result.data
      };
    }

    return {
      success: false,
      error: 'Usuario no encontrado'
    };
  } catch (error) {
    console.error('❌ Error en getUserByIdUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al obtener usuario'
    };
  }
}

/**
 * Use Case: Buscar usuarios por email
 * 
 * @param {string} email - Email a buscar
 * @returns {Promise<{success: boolean, users?: Array, error?: string}>}
 */
export async function searchUsersByEmailUseCase(email) {
  if (!email) {
    return {
      success: false,
      users: [],
      error: 'Email es requerido'
    };
  }

  try {
    const response = await fetch(`/api/usuarios/buscar?query=${encodeURIComponent(email)}`);
    const result = await response.json();
    
    if (result.success && result.data) {
      return {
        success: true,
        users: result.data
      };
    }

    return {
      success: false,
      users: [],
      error: 'No se encontraron usuarios'
    };
  } catch (error) {
    console.error('❌ Error en searchUsersByEmailUseCase:', error);
    return {
      success: false,
      users: [],
      error: error.message || 'Error al buscar usuarios'
    };
  }
}
