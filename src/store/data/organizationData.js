/**
 * organizationData.js
 * Sistema de gestión de organizaciones con API real de Supabase
 * Conectado a endpoints en /api/organizaciones
 * 
 * Estructura de tablas:
 * - organizacion: { id, created_at, anfitrion_id, nombre, descripcion, email_anfitrion, tipo }
 * - imagen_organizacion: { id, created_at, url_imagen, tipo_imagen, alt, organizacion_id }
 * - miembros_organizacion: { id, organizacion_id, usuario_id, email, nombre, rol_id, estado, fecha_invitacion }
 * - notificacion: { id, created_at, remitente_id, destination_id, asunto, mensaje }
 */

// ========================================
// CONFIGURACIÓN DE API
// ========================================

const API_BASE_URL = '/api/organizaciones';

// ========================================
// CONSTANTES (mantenidas para compatibilidad con MOCK)

const STORAGE_KEYS = {
  ORGANIZATION: 'mock_organization',
  MEMBERS: 'mock_organization_members',
  NOTIFICATIONS: 'mock_notifications',
  ORGANIZATION_IMAGES: 'mock_organization_images',
  CURRENT_USER: 'mock_current_user'
};

const ROLES = {
  CLIENTE: 1,
  EMPRENDEDOR: 5
};

const MEMBER_STATUS = {
  ACTIVO: 'Activo',
  PENDIENTE: 'Pendiente'
};

const MAX_MEMBERS = 5;

// ========================================
// UTILIDADES
// ========================================

/**
 * Genera UUID v4 simple para IDs mock
 */
const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

/**
 * Obtiene timestamp actual en formato ISO
 */
const getCurrentTimestamp = () => {
  return new Date().toISOString();
};

// ========================================
// USUARIO ACTUAL (MOCK)
// ========================================

/**
 * Obtiene el usuario actual mock
 * @returns {Object} Usuario con estructura de BD
 */
export const getCurrentUser = () => {
  const storedUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  
  if (storedUser) {
    return JSON.parse(storedUser);
  }
  
  // Usuario mock por defecto (emprendedor)
  const mockUser = {
    id: generateUUID(),
    clerk_user_id: 'clerk_mock_' + Date.now(),
    nombre_completo: 'Usuario Emprendedor',
    email: 'emprendedor@paseocomercio.com',
    telefono: '+57 300 123 4567',
    fecha_registro: getCurrentTimestamp(),
    ultimo_login: getCurrentTimestamp(),
    perfil_publico: true,
    estado_usuario: 'activo',
    rols_id: ROLES.EMPRENDEDOR // Emprendedor por defecto
  };
  
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(mockUser));
  return mockUser;
};

/**
 * Actualiza el usuario actual (útil para testing)
 */
export const setCurrentUser = (userData) => {
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(userData));
};

// ========================================
// ORGANIZACIÓN
// ========================================

/**
 * Obtiene la organización del usuario actual desde localStorage
 * @returns {Object|null} Organización o null si no existe
 */
export const getOrganization = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATION);
  return stored ? JSON.parse(stored) : null;
};

/**
 * Obtiene y valida la organización del usuario desde la API
 * Primero verifica si las tiendas del usuario tienen organizacion_id
 * Solo si la tienda tiene organizacion_id, busca la organización
 * @param {string} anfitrionId - ID del anfitrión (usuario_id en Supabase)
 * @param {string} clerkUserId - Clerk User ID del usuario
 * @returns {Promise<Object|null>} Organización validada o null
 */
export const fetchOrganizationFromAPI = async (anfitrionId, clerkUserId) => {
  try {
    // Siempre limpiar cache primero para evitar datos obsoletos
    localStorage.removeItem(STORAGE_KEYS.ORGANIZATION);
    
    // Validar que venga clerkUserId para buscar tiendas
    if (!clerkUserId) {
      console.info('ℹ️ No hay clerkUserId, no se pueden consultar tiendas');
      return null;
    }
    
    // PASO 1: Obtener las tiendas del usuario
    const tiendasResponse = await fetch(`/api/tiendas/by-user?clerkUserId=${clerkUserId}`);
    
    if (!tiendasResponse.ok) {
      console.warn('⚠️ Error al consultar tiendas del usuario:', tiendasResponse.status);
      return null;
    }
    
    // Validar Content-Type
    const tiendasContentType = tiendasResponse.headers.get('content-type');
    if (!tiendasContentType || !tiendasContentType.includes('application/json')) {
      console.error('❌ El endpoint de tiendas no devolvió JSON');
      return null;
    }
    
    const tiendasResult = await tiendasResponse.json();
    
    if (!tiendasResult.success || !tiendasResult.data || tiendasResult.data.length === 0) {
      console.info('ℹ️ Usuario sin tiendas registradas');
      return null;
    }
    
    // PASO 2: Buscar si alguna tienda tiene organizacion_id
    const tiendaConOrganizacion = tiendasResult.data.find(tienda => tienda.organizacion_id != null);
    
    if (!tiendaConOrganizacion) {
      console.info('ℹ️ Las tiendas del usuario no tienen organización asignada');
      return null;
    }
    
    // PASO 3: Obtener la organización asociada a la tienda
    const organizacionId = tiendaConOrganizacion.organizacion_id;
    console.log('🔍 Tienda con organización encontrada, ID:', organizacionId);
    
    const orgResponse = await fetch(`${API_BASE_URL}/${organizacionId}`);
    
    if (!orgResponse.ok) {
      console.warn('⚠️ Organización no encontrada en BD (ID:', organizacionId, ')');
      return null;
    }
    
    // Validar Content-Type
    const orgContentType = orgResponse.headers.get('content-type');
    if (!orgContentType || !orgContentType.includes('application/json')) {
      console.error('❌ El endpoint de organización no devolvió JSON');
      return null;
    }
    
    const orgResult = await orgResponse.json();
    
    if (orgResult.success && orgResult.data) {
      // Organización válida, guardar en cache
      localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(orgResult.data));
      console.log('✅ Organización encontrada y validada:', orgResult.data.nombre);
      return orgResult.data;
    }
    
    return null;
  } catch (error) {
    console.error('❌ Error al obtener organización desde API:', error);
    // Asegurar que el cache esté limpio en caso de error
    localStorage.removeItem(STORAGE_KEYS.ORGANIZATION);
    return null;
  }
};

/**
 * Crea una nueva organización en la base de datos
 * @param {Object} data - Datos de la organización (debe incluir anfitrion_id)
 * @returns {Promise<Object>} Organización creada
 */
export const createOrganization = async (data) => {
  try {
    // Validar que vengan todos los datos requeridos
    if (!data.anfitrion_id) {
      throw new Error('Se requiere el ID del anfitrión para crear la organización');
    }

    const organizationData = {
      nombre: data.nombre,
      tipo: data.tipo,
      descripcion: data.descripcion,
      email_anfitrion: data.email_anfitrion,
      anfitrion_id: data.anfitrion_id
    };

    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(organizationData)
    });

    // Verificar que la respuesta sea JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('El servidor no respondió con JSON. Verifica que la API esté funcionando correctamente.');
    }

    if (!response.ok) {
      let errorMessage = 'Error al crear organización';
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    
    // Guardar localmente para acceso rápido
    localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(result.data));
    
    return result.data;
  } catch (error) {
    console.error('❌ Error al crear organización:', error);
    throw error;
  }
};

/**
 * Actualiza una organización existente en la base de datos
 * @param {Object} data - Datos actualizados
 * @returns {Promise<Object>} Organización actualizada
 */
export const updateOrganization = async (data) => {
  try {
    const organization = getOrganization();
    
    if (!organization) {
      throw new Error('No hay organización para actualizar');
    }

    const updateData = {
      nombre: data.nombre,
      tipo: data.tipo,
      descripcion: data.descripcion,
      email_anfitrion: data.email_anfitrion
    };

    const response = await fetch(`${API_BASE_URL}/${organization.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updateData)
    });

    // Verificar que la respuesta sea JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('El servidor no respondió con JSON. Verifica que la API esté funcionando correctamente.');
    }

    if (!response.ok) {
      let errorMessage = 'Error al actualizar organización';
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    
    // Actualizar localStorage
    localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(result.data));
    
    return result.data;
  } catch (error) {
    console.error('❌ Error al actualizar organización:', error);
    throw error;
  }
};

/**
 * Elimina la organización (para testing)
 */
export const deleteOrganization = () => {
  localStorage.removeItem(STORAGE_KEYS.ORGANIZATION);
  localStorage.removeItem(STORAGE_KEYS.MEMBERS);
  localStorage.removeItem(STORAGE_KEYS.ORGANIZATION_IMAGES);
};

// ========================================
// LOGO DE ORGANIZACIÓN
// ========================================

/**
 * Obtiene el logo de la organización
 * @returns {Object|null} Imagen o null
 */
export const getOrganizationLogo = () => {
  const organization = getOrganization();
  if (!organization) return null;
  
  const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATION_IMAGES);
  const images = stored ? JSON.parse(stored) : [];
  
  return images.find(img => 
    img.organizacion_id === organization.id && 
    img.tipo_imagen === 'logo'
  ) || null;
};

/**
 * Sube/actualiza el logo de la organización a Contabo S3
 * @param {File|string} file - Archivo de imagen o URL base64
 * @param {string} alt - Texto alternativo
 * @returns {Promise<Object>} Imagen guardada con URL de Contabo
 */
export const uploadOrganizationLogo = async (file, alt = 'Logo de organización') => {
  try {
    const organization = getOrganization();
    if (!organization) {
      throw new Error('No hay organización para agregar logo');
    }

    // Crear FormData para enviar el archivo
    const formData = new FormData();
    
    // Si es base64, convertir a Blob
    if (typeof file === 'string' && file.startsWith('data:image')) {
      const blob = await fetch(file).then(r => r.blob());
      formData.append('imagen', blob, 'logo.png');
    } else {
      formData.append('imagen', file);
    }
    
    formData.append('tipo_imagen', 'logo');
    formData.append('alt', alt);

    const response = await fetch(`${API_BASE_URL}/${organization.id}/imagenes`, {
      method: 'POST',
      body: formData
    });

    // Verificar que la respuesta sea JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('El servidor no respondió con JSON al subir la imagen. Verifica que la API esté funcionando correctamente.');
    }

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Error al subir logo');
    }

    const result = await response.json();
    
    // Actualizar cache local
    const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATION_IMAGES);
    let images = stored ? JSON.parse(stored) : [];
    
    // Eliminar logo anterior
    images = images.filter(img => 
      !(img.organizacion_id === organization.id && img.tipo_imagen === 'logo')
    );
    
    images.push(result.data);
    localStorage.setItem(STORAGE_KEYS.ORGANIZATION_IMAGES, JSON.stringify(images));
    
    return result.data;
  } catch (error) {
    console.error('❌ Error al subir logo:', error);
    throw error;
  }
};

// ========================================
// MIEMBROS
// ========================================

/**
 * Obtiene todos los miembros de la organización
 * @returns {Array} Lista de miembros
 */
export const getMembers = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.MEMBERS);
  return stored ? JSON.parse(stored) : [];
};

/**
 * Alias para compatibilidad con componentes: getOrganizationMembers
 */
export const getOrganizationMembers = getMembers;

/**
 * Valida si un email ya existe en la organización
 * @param {string} email - Email a validar
 * @returns {boolean} true si existe
 */
export const isEmailDuplicate = (email) => {
  const members = getMembers();
  return members.some(member => 
    member.email.toLowerCase() === email.toLowerCase()
  );
};

/**
 * Invita un nuevo miembro a la organización
 * @param {Object} data - Datos del miembro
 * @returns {Object} Resultado de la invitación
 */
export const inviteMember = (data) => {
  const organization = getOrganization();
  if (!organization) {
    return { success: false, error: 'No hay organización activa' };
  }
  
  const members = getMembers();
  
  // Validar límite de miembros
  if (members.length >= MAX_MEMBERS) {
    return { success: false, error: `Límite de ${MAX_MEMBERS} miembros alcanzado` };
  }
  
  // Validar email duplicado
  if (isEmailDuplicate(data.email)) {
    return { success: false, error: 'Este email ya pertenece a la organización' };
  }
  
  const newMember = {
    id: generateUUID(),
    organizacion_id: organization.id,
    usuario_id: generateUUID(), // Mock - en producción vendría de BD
    email: data.email,
    nombre: data.nombre || data.email.split('@')[0],
    rol_id: data.rol_id || ROLES.CLIENTE,
    estado: MEMBER_STATUS.PENDIENTE,
    fecha_invitacion: getCurrentTimestamp()
  };
  
  members.push(newMember);
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  
  // Crear notificación
  const rolName = data.rol_id === ROLES.EMPRENDEDOR ? 'Emprendedor' : 'Cliente';
  createNotification({
    destination_id: newMember.usuario_id,
    asunto: 'Invitación a organización',
    mensaje: `Has sido invitado a unirte a la organización "${organization.nombre}" como ${rolName}`
  });
  
  return { success: true, member: newMember };
};

/**
 * Elimina un miembro de la organización
 * @param {string} memberId - ID del miembro
 * @returns {Object} Resultado de la eliminación
 */
export const removeMember = (memberId) => {
  const organization = getOrganization();
  const currentUser = getCurrentUser();
  
  if (!organization) {
    return { success: false, error: 'No hay organización activa' };
  }
  
  const members = getMembers();
  const member = members.find(m => m.id === memberId);
  
  if (!member) {
    return { success: false, error: 'Miembro no encontrado' };
  }
  
  // Validar que no sea el anfitrión
  if (member.usuario_id === organization.anfitrion_id) {
    return { success: false, error: 'No puedes expulsar al anfitrión de la organización' };
  }
  
  const updatedMembers = members.filter(m => m.id !== memberId);
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(updatedMembers));
  
  // Crear notificación
  createNotification({
    destination_id: member.usuario_id,
    asunto: 'Removido de organización',
    mensaje: `Has sido removido de la organización "${organization.nombre}"`
  });
  
  return { success: true, member };
};

/**
 * Cambia el rol de un miembro
 * @param {string} memberId - ID del miembro
 * @param {number} newRolId - Nuevo rol (1 o 5)
 * @returns {Object} Resultado del cambio
 */
export const updateMemberRole = (memberId, newRolId) => {
  const organization = getOrganization();
  
  if (!organization) {
    return { success: false, error: 'No hay organización activa' };
  }
  
  const members = getMembers();
  const memberIndex = members.findIndex(m => m.id === memberId);
  
  if (memberIndex === -1) {
    return { success: false, error: 'Miembro no encontrado' };
  }
  
  const oldRolId = members[memberIndex].rol_id;
  members[memberIndex].rol_id = newRolId;
  
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
  
  // Crear notificación
  const newRolName = newRolId === ROLES.EMPRENDEDOR ? 'Emprendedor' : 'Cliente';
  createNotification({
    destination_id: members[memberIndex].usuario_id,
    asunto: 'Cambio de rol',
    mensaje: `Tu rol en la organización "${organization.nombre}" ha cambiado a ${newRolName}`
  });
  
  return { success: true, member: members[memberIndex], oldRolId };
};

// ========================================
// TIENDAS ASOCIADAS
// ========================================

/**
 * Obtiene las tiendas asociadas a la organización
 * @returns {Array} Lista de tiendas mock
 */
export const getOrganizationStores = () => {
  const organization = getOrganization();
  
  if (!organization) {
    return [];
  }
  
  // Mock de tiendas - en producción vendría de BD filtrando por organizacion_id
  return [
    {
      id: generateUUID(),
      nombre_tienda: 'Tienda Principal',
      descripcion: 'Nuestra tienda principal con productos destacados',
      organizacion_id: organization.id,
      imagen_url: '/assets/StoreLogos/store1.jpg'
    },
    {
      id: generateUUID(),
      nombre_tienda: 'Tienda Secundaria',
      descripcion: 'Productos especializados y accesorios',
      organizacion_id: organization.id,
      imagen_url: '/assets/StoreLogos/store2.jpg'
    }
  ];
};

// ========================================
// NOTIFICACIONES
// ========================================

/**
 * Crea una notificación
 * @param {Object} data - Datos de la notificación
 * @returns {Object} Notificación creada
 */
export const createNotification = (data) => {
  const currentUser = getCurrentUser();
  const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
  const notifications = stored ? JSON.parse(stored) : [];
  
  const notification = {
    id: generateUUID(),
    created_at: getCurrentTimestamp(),
    remitente_id: currentUser.id,
    destination_id: data.destination_id,
    asunto: data.asunto,
    mensaje: data.mensaje
  };
  
  notifications.push(notification);
  localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
  
  // TODO: Integrar con sistema de campanita cuando se identifique
  // dispatchNotificationEvent(notification);
  
  return notification;
};

/**
 * Obtiene las notificaciones del usuario actual
 * @returns {Array} Lista de notificaciones
 */
export const getNotifications = () => {
  const currentUser = getCurrentUser();
  const stored = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
  const notifications = stored ? JSON.parse(stored) : [];
  
  return notifications.filter(n => n.destination_id === currentUser.id);
};

// ========================================
// EXPORTACIONES DE UTILIDADES
// ========================================

export {
  ROLES,
  MEMBER_STATUS,
  MAX_MEMBERS,
  generateUUID,
  getCurrentTimestamp
};

// Exportación por defecto con todas las funciones
export default {
  // Usuario
  getCurrentUser,
  setCurrentUser,
  
  // Organización
  getOrganization,
  fetchOrganizationFromAPI,
  createOrganization,
  updateOrganization,
  deleteOrganization,
  
  // Logo
  getOrganizationLogo,
  uploadOrganizationLogo,
  
  // Miembros
  getMembers,
  isEmailDuplicate,
  inviteMember,
  removeMember,
  updateMemberRole,
  
  // Tiendas
  getOrganizationStores,
  
  // Notificaciones
  createNotification,
  getNotifications,
  
  // Constantes
  ROLES,
  MEMBER_STATUS,
  MAX_MEMBERS
};
