/**
 * Use Case: Eliminar organización
 * 
 * @param {string} organizationId - ID de la organización
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function deleteOrganizationUseCase(organizationId) {
  if (!organizationId) {
    throw new Error('ID de organización es requerido');
  }

  try {
    const response = await fetch(`/api/organizaciones/${organizationId}`, {
      method: 'DELETE'
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || result.message || 'Error al eliminar organización',
        status: response.status
      };
    }

    return {
      success: true,
      message: result.message || 'Organización eliminada correctamente',
      data: result.data || result
    };
  } catch (error) {
    console.error('❌ Error en deleteOrganizationUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al eliminar organización',
      status: 500
    };
  }
}

/**
 * Use Case: Obtener tipos de organizaciones disponibles
 * 
 * @returns {Promise<{success: boolean, types?: Array, error?: string}>}
 */
export async function getOrganizationTypesUseCase() {
  try {
    const response = await fetch('/api/organizaciones/tipos');
    
    if (!response.ok) {
      return {
        success: false,
        types: [],
        error: `Error HTTP: ${response.status}`,
        status: response.status
      };
    }

    const data = await response.json();
    
    if (data.success && data.tipos) {
      return {
        success: true,
        types: data.tipos
      };
    }

    return {
      success: false,
      types: [],
      error: 'No se pudieron obtener los tipos de organización'
    };
  } catch (error) {
    console.error('❌ Error en getOrganizationTypesUseCase:', error);
    return {
      success: false,
      types: [],
      error: error.message || 'Error al conectar con el servidor'
    };
  }
}

/**
 * Use Case: Actualizar organización
 * 
 * @param {string} organizationId - ID de la organización
 * @param {Object} data - Datos a actualizar
 * @returns {Promise<{success: boolean, organization?: Object, error?: string}>}
 */
export async function updateOrganizationUseCase(organizationId, data) {
  if (!organizationId) {
    throw new Error('ID de organización es requerido');
  }

  if (!data || Object.keys(data).length === 0) {
    throw new Error('Datos de actualización son requeridos');
  }

  try {
    const response = await fetch(`/api/organizaciones/${organizationId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(data)
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || result.message || 'Error al actualizar organización',
        status: response.status
      };
    }

    return {
      success: true,
      organization: result.data || result
    };
  } catch (error) {
    console.error('❌ Error en updateOrganizationUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al actualizar organización',
      status: 500
    };
  }
}

/**
 * Use Case: Actualizar imágenes de organización (logo)
 * 
 * @param {string} organizationId - ID de la organización
 * @param {FormData} formData - FormData con las imágenes
 * @returns {Promise<{success: boolean, images?: Object, error?: string}>}
 */
export async function updateOrganizationImagesUseCase(organizationId, formData) {
  if (!organizationId) {
    throw new Error('ID de organización es requerido');
  }

  if (!formData || !(formData instanceof FormData)) {
    throw new Error('FormData es requerido');
  }

  try {
    const response = await fetch(`/api/organizaciones/${organizationId}/imagenes`, {
      method: 'POST',
      body: formData
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || result.message || 'Error al subir imágenes',
        status: response.status
      };
    }

    return {
      success: true,
      images: result.data || result
    };
  } catch (error) {
    console.error('❌ Error en updateOrganizationImagesUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al subir imágenes',
      status: 500
    };
  }
}

/**
 * Use Case: Eliminar miembro de organización
 * 
 * @param {string} organizationId - ID de la organización
 * @param {string} memberId - ID del miembro a eliminar
 * @returns {Promise<{success: boolean, message?: string, error?: string}>}
 */
export async function removeMemberFromOrganizationUseCase(organizationId, memberId, apiEndpoint) {
  if (!organizationId) {
    throw new Error('ID de organización es requerido');
  }

  if (!memberId) {
    throw new Error('ID de miembro es requerido');
  }

  try {
    const response = await fetch(apiEndpoint || `/api/organizaciones/${organizationId}/members/${memberId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || result.message || 'Error al eliminar miembro',
        status: response.status
      };
    }

    return {
      success: true,
      message: result.message || 'Miembro eliminado correctamente'
    };
  } catch (error) {
    console.error('❌ Error en removeMemberFromOrganizationUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al eliminar miembro',
      status: 500
    };
  }
}

/**
 * Use Case: Actualizar rol de miembro en organización
 * 
 * @param {string} organizationId - ID de la organización
 * @param {string} memberId - ID del miembro
 * @param {string} newRole - Nuevo rol del miembro
 * @returns {Promise<{success: boolean, member?: Object, error?: string}>}
 */
export async function updateMemberRoleUseCase(organizationId, memberId, newRole, apiEndpoint) {
  if (!organizationId) {
    throw new Error('ID de organización es requerido');
  }

  if (!memberId) {
    throw new Error('ID de miembro es requerido');
  }

  if (!newRole) {
    throw new Error('Nuevo rol es requerido');
  }

  try {
    const response = await fetch(
      apiEndpoint || `/api/organizaciones/${organizationId}/members/${memberId}/role`,
      {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: newRole })
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        error: result.error || result.message || 'Error al actualizar rol',
        status: response.status
      };
    }

    return {
      success: true,
      member: result.data || result
    };
  } catch (error) {
    console.error('❌ Error en updateMemberRoleUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al actualizar rol',
      status: 500
    };
  }
}

/**
 * Use Case: Buscar usuarios para invitar
 * 
 * @param {string} searchQuery - Query de búsqueda
 * @param {string} organizationId - ID de la organización
 * @returns {Promise<{success: boolean, users?: Array, error?: string}>}
 */
export async function searchUsersForInviteUseCase(searchQuery, organizationId, apiEndpoint) {
  if (!searchQuery) {
    return {
      success: false,
      users: [],
      error: 'Query de búsqueda es requerido'
    };
  }

  if (!organizationId) {
    return {
      success: false,
      users: [],
      error: 'ID de organización es requerido'
    };
  }

  try {
    const response = await fetch(apiEndpoint || `/api/usuarios/buscar?query=${encodeURIComponent(searchQuery)}&organizacionId=${organizationId}`);
    
    const result = await response.json();

    if (!response.ok) {
      return {
        success: false,
        users: [],
        error: result.error || 'Error al buscar usuarios',
        status: response.status
      };
    }

    return {
      success: true,
      users: result.users || result.data || []
    };
  } catch (error) {
    console.error('❌ Error en searchUsersForInviteUseCase:', error);
    return {
      success: false,
      users: [],
      error: error.message || 'Error al buscar usuarios'
    };
  }
}

/**
 * Use Case: Invitar miembros a organización
 * Hace un POST individual por cada miembro (no array)
 * 
 * @param {string} organizationId - ID de la organización
 * @param {Array} members - Array de miembros a invitar
 * @returns {Promise<{success: boolean, invitations?: Array, error?: string}>}
 */
export async function inviteMembersUseCase(organizationId, members, apiEndpoint) {
  if (!organizationId) {
    throw new Error('ID de organización es requerido');
  }

  if (!members || !Array.isArray(members) || members.length === 0) {
    throw new Error('Miembros a invitar son requeridos');
  }

  try {
    const results = [];
    const baseEndpoint = apiEndpoint || `/api/organizaciones/${organizationId}/miembros`;

    // ✅ Procesar cada miembro de forma INDIVIDUAL
    for (const member of members) {
      try {
        const response = await fetch(baseEndpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email: member.email,
            nombre: member.nombre,
            usuario_id: member.usuario_id,
            rol_id: member.rol_id,
            invitado_por: member.invitado_por || null
          })
        });

        const result = await response.json();

        if (response.ok) {
          results.push({
            success: true,
            nombre: member.nombre,
            email: member.email,
            usuario_id: member.usuario_id,
            data: result.data || result
          });
        } else {
          results.push({
            success: false,
            nombre: member.nombre,
            email: member.email,
            usuario_id: member.usuario_id,
            error: result.error || result.message || 'Error al invitar',
            errorType: result.errorType,
            errorData: result.data
          });
        }
      } catch (memberError) {
        results.push({
          success: false,
          nombre: member.nombre,
          email: member.email,
          usuario_id: member.usuario_id,
          error: memberError.message
        });
      }
    }

    return {
      success: true,
      invitations: results
    };
  } catch (error) {
    console.error('❌ Error en inviteMembersUseCase:', error);
    return {
      success: false,
      error: error.message || 'Error al invitar miembros',
      status: 500
    };
  }
}
