/**
 * =========================================
 * SERVICIO DE TIENDA
 * =========================================
 * 
 * Funciones para interactuar con las APIs de tienda,
 * etiquetas, horarios e imágenes.
 * 
 * @module shared/data/Tienda/storeService
 */

// =========================================
// FUNCIONES DE API: TIENDA
// =========================================

/**
 * Obtener tiendas del usuario autenticado
 * @param {string} clerkUserId - ID del usuario en Clerk
 * @returns {Promise<Object>}
 */
export async function getStoresByUser(clerkUserId) {
  console.log('🔵 [storeService.getStoresByUser] Iniciando solicitud');
  console.log('📤 [storeService] Parámetros:', { clerkUserId });
  
  try {
    const url = `/api/tiendas/by-user?clerkUserId=${clerkUserId}`;
    console.log('🌐 [storeService] URL:', url);
    
    console.log('⏳ [storeService] Ejecutando fetch...');
    const response = await fetch(url);
    console.log('📡 [storeService] Response status:', response.status, response.statusText);
    
    const result = await response.json();
    console.log('📦 [storeService] Response body:', result);
    
    if (!response.ok) {
      console.error('❌ [storeService] Error en respuesta:', result.error);
      throw new Error(result.error || 'Error al obtener tiendas');
    }
    
    console.log('✅ [storeService.getStoresByUser] Éxito:', result.count, 'tiendas encontradas');
    return result;
  } catch (error) {
    console.error('❌ [storeService] Error en getStoresByUser:', error);
    console.error('❌ [storeService] Error stack:', error.stack);
    throw error;
  }
}

/**
 * Obtener una tienda por ID
 * @param {number} storeId - ID de la tienda
 * @returns {Promise<Object>}
 */
export async function getStoreById(storeId) {
  try {
    const response = await fetch(`/api/tiendas/${storeId}`);
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Error al obtener tienda');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error en getStoreById:', error);
    throw error;
  }
}

/**
 * Crear una nueva tienda
 * @param {Object} storeData - Datos de la tienda
 * @returns {Promise<Object>}
 */
export async function createStore(storeData) {
  try {
    const response = await fetch('/api/tiendas/crear', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(storeData),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Error al crear tienda');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error en createStore:', error);
    throw error;
  }
}

/**
 * Actualizar una tienda
 * @param {number} storeId - ID de la tienda
 * @param {Object} updates - Datos a actualizar
 * @returns {Promise<Object>}
 */
export async function updateStore(storeId, updates) {
  try {
    const response = await fetch(`/api/tiendas/${storeId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Error al actualizar tienda');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error en updateStore:', error);
    throw error;
  }
}

// =========================================
// FUNCIONES DE API: ETIQUETAS
// =========================================

/**
 * Obtener etiquetas de una tienda
 * @param {number} tiendaId - ID de la tienda
 * @returns {Promise<Array>}
 */
export async function getEtiquetas(tiendaId) {
  console.log('🏷️  [storeService.getEtiquetas] Iniciando solicitud');
  console.log('📤 [storeService] Parámetros:', { tiendaId });
  
  try {
    const url = `/api/etiquetas?tiendaId=${tiendaId}`;
    console.log('🌐 [storeService] URL:', url);
    
    const response = await fetch(url);
    console.log('📡 [storeService] Response status:', response.status);
    
    const result = await response.json();
    console.log('📦 [storeService] Response body:', result);
    
    if (!response.ok) {
      console.error('❌ [storeService] Error en respuesta:', result.error);
      throw new Error(result.error || 'Error al obtener etiquetas');
    }
    
    console.log('✅ [storeService.getEtiquetas] Éxito:', result.etiquetas?.length || 0, 'etiquetas encontradas');
    return result.etiquetas || [];
  } catch (error) {
    console.error('❌ [storeService] Error en getEtiquetas:', error);
    return [];
  }
}

/**
 * Crear una etiqueta
 * @param {Object} etiquetaData - Datos de la etiqueta
 * @returns {Promise<Object>}
 */
export async function createEtiqueta(etiquetaData) {
  try {
    const response = await fetch('/api/etiquetas', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(etiquetaData),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Error al crear etiqueta');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error en createEtiqueta:', error);
    throw error;
  }
}

// =========================================
// FUNCIONES DE API: HORARIOS
// =========================================

/**
 * Obtener horarios de una tienda
 * @param {number} tiendaId - ID de la tienda
 * @returns {Promise<Array>}
 */
export async function getHorarios(tiendaId) {
  console.log('🕒 [storeService.getHorarios] Iniciando solicitud');
  console.log('📤 [storeService] Parámetros:', { tiendaId });
  
  try {
    const url = `/api/horarios?tiendaId=${tiendaId}`;
    console.log('🌐 [storeService] URL:', url);
    
    const response = await fetch(url);
    console.log('📡 [storeService] Response status:', response.status);
    
    const result = await response.json();
    console.log('📦 [storeService] Response body:', result);
    
    if (!response.ok) {
      console.error('❌ [storeService] Error en respuesta:', result.error);
      throw new Error(result.error || 'Error al obtener horarios');
    }
    
    console.log('✅ [storeService.getHorarios] Éxito:', result.horarios?.length || 0, 'horarios encontrados');
    return result.horarios || [];
  } catch (error) {
    console.error('❌ [storeService] Error en getHorarios:', error);
    return [];
  }
}

/**
 * Crear un horario
 * @param {Object} horarioData - Datos del horario
 * @returns {Promise<Object>}
 */
export async function createHorario(horarioData) {
  try {
    const response = await fetch('/api/horarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(horarioData),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Error al crear horario');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error en createHorario:', error);
    throw error;
  }
}

// =========================================
// FUNCIONES DE API: IMÁGENES
// =========================================

/**
 * Obtener imágenes de una tienda
 * @param {number} tiendaId - ID de la tienda
 * @returns {Promise<Array>}
 */
export async function getImagenes(tiendaId) {
  console.log('🖼️  [storeService.getImagenes] Iniciando solicitud');
  console.log('📤 [storeService] Parámetros:', { tiendaId });
  
  try {
    const url = `/api/imagenes?tiendaId=${tiendaId}`;
    console.log('🌐 [storeService] URL:', url);
    
    const response = await fetch(url);
    console.log('📡 [storeService] Response status:', response.status);
    
    const result = await response.json();
    console.log('📦 [storeService] Response body:', result);
    
    if (!response.ok) {
      console.error('❌ [storeService] Error en respuesta:', result.error);
      throw new Error(result.error || 'Error al obtener imágenes');
    }
    
    console.log('✅ [storeService.getImagenes] Éxito:', result.imagenes?.length || 0, 'imágenes encontradas');
    return result.imagenes || [];
  } catch (error) {
    console.error('❌ [storeService] Error en getImagenes:', error);
    return [];
  }
}

/**
 * Crear una imagen
 * @param {Object} imagenData - Datos de la imagen
 * @returns {Promise<Object>}
 */
export async function createImagen(imagenData) {
  try {
    const response = await fetch('/api/imagenes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(imagenData),
    });
    
    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || 'Error al crear imagen');
    }
    
    return result;
  } catch (error) {
    console.error('❌ Error en createImagen:', error);
    throw error;
  }
}

export default {
  // Tienda
  getStoresByUser,
  getStoreById,
  createStore,
  updateStore,
  // Etiquetas
  getEtiquetas,
  createEtiqueta,
  // Horarios
  getHorarios,
  createHorario,
  // Imágenes
  getImagenes,
  createImagen
};
