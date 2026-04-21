/**
 * Get User Stores Use Case
 * Obtiene las tiendas del usuario autenticado desde el API
 * 
 * Este use-case encapsula el acceso al API de tiendas por usuario.
 */

export async function getUserStoresUseCase(clerkUserId) {
  try {
    if (!clerkUserId) {
      return {
        success: false,
        data: [],
        error: 'Usuario no autenticado'
      };
    }

    const response = await fetch(`/api/tiendas/by-user?clerkUserId=${clerkUserId}`);
    const result = await response.json();
    
    if (!response.ok || !result.success) {
      throw new Error(result.error || 'Error al obtener tiendas');
    }

    return {
      success: true,
      data: result.data || [],
      message: 'Tiendas obtenidas exitosamente'
    };
  } catch (error) {
    console.error('❌ Error en getUserStoresUseCase:', error);
    return {
      success: false,
      data: [],
      error: error.message || 'Error al obtener tiendas'
    };
  }
}

export default getUserStoresUseCase;
