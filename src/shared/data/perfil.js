/**
 * PERFIL - Datos de perfil del usuario con persistencia JSON
 * Simula tabla "perfil" con atributo "foto_perfil"
 */

// 📦 DATOS JSON DEL PERFIL
const PERFIL_DATA = {
  "table": "perfil",
  "attributes": {
    "id": "text",
    "user_id": "text", 
    "foto_perfil": "text",
    "nombre": "text",
    "email": "text",
    "telefono": "text",
    "tienda_nombre": "text",
    "tienda_tagline": "text",
    "updated_at": "timestamp"
  },
  "data": {
    "id": "profile-1",
    "user_id": "user-1", 
    "foto_perfil": null,
    "nombre": "Juan Pérez",
    "email": "juan@example.com",
    "telefono": "+57 123 456 7890",
    "tienda_nombre": "Tienda de Ejemplo",
    "tienda_tagline": "Tecnología • Plaza Tecnología",
    "updated_at": "2025-12-16T00:00:00.000Z"
  }
};

/**
 * 💾 Simula guardar la foto de perfil en la tabla "perfil"
 * @param {string} fotoPerfilUrl - URL de la imagen de perfil
 * @returns {Promise<Object>} Resultado de la operación
 */
export const saveProfileImage = async (fotoPerfilUrl) => {
  try {
    // Simular delay de red
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Actualizar datos JSON
    PERFIL_DATA.data.foto_perfil = fotoPerfilUrl;
    PERFIL_DATA.data.updated_at = new Date().toISOString();

    console.log('✅ Imagen de perfil guardada en DB JSON:', {
      table: PERFIL_DATA.table,
      attribute: "foto_perfil",
      value: fotoPerfilUrl,
      timestamp: PERFIL_DATA.data.updated_at
    });

    return {
      success: true,
      data: { ...PERFIL_DATA.data },
      message: 'Imagen de perfil actualizada correctamente en JSON'
    };
  } catch (error) {
    console.error('❌ Error al guardar imagen de perfil:', error);
    return {
      success: false,
      error: error.message,
      message: 'Error al actualizar la imagen de perfil'
    };
  }
};

/**
 * 📖 Obtener datos del perfil desde JSON
 * @returns {Object} Datos actuales del perfil
 */
export const getProfileData = () => {
  return { ...PERFIL_DATA.data };
};

/**
 * ✏️ Actualizar datos del perfil en JSON  
 * @param {Object} updates - Campos a actualizar
 * @returns {Promise<Object>} Resultado de la operación
 */
export const updateProfileData = async (updates) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Actualizar datos JSON
    Object.keys(updates).forEach(key => {
      if (PERFIL_DATA.attributes[key]) {
        PERFIL_DATA.data[key] = updates[key];
      }
    });
    PERFIL_DATA.data.updated_at = new Date().toISOString();

    return {
      success: true,
      data: { ...PERFIL_DATA.data },
      message: 'Perfil actualizado correctamente en JSON'
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      message: 'Error al actualizar el perfil'
    };
  }
};

/**
 * 🔍 Obtener estructura completa de la tabla JSON
 * @returns {Object} Estructura completa con metadatos
 */
export const getProfileStructure = () => {
  return { ...PERFIL_DATA };
};

export default {
  saveProfileImage,
  getProfileData, 
  updateProfileData,
  getProfileStructure,
  PERFIL_DATA
};