/**
 * organizationData.js
 * Sistema de gestión de organizaciones (MOCK)
 * Preparado para integración con Supabase
 * 
 * Estructura de tablas:
 * - organizacion: { id, created_at, anfitrion_id, nombre, descripcion, email_anfitrion, tipo }
 * - imagen_organizacion: { id, created_at, url_imagen, tipo_imagen, alt, organizacion_id }
 * - miembros_organizacion: { id, organizacion_id, usuario_id, email, nombre, rol_id, estado, fecha_invitacion }
 * - notificacion: { id, created_at, remitente_id, destination_id, asunto, mensaje }
 */

// ========================================
// CONSTANTES
// ========================================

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
 * Obtiene la organización del usuario actual
 * @returns {Object|null} Organización o null si no existe
 */
export const getOrganization = () => {
  const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATION);
  return stored ? JSON.parse(stored) : null;
};

/**
 * Crea una nueva organización
 * @param {Object} data - Datos de la organización
 * @returns {Object} Organización creada
 */
export const createOrganization = (data) => {
  const currentUser = getCurrentUser();
  
  const organization = {
    id: generateUUID(),
    created_at: getCurrentTimestamp(),
    anfitrion_id: currentUser.id,
    nombre: data.nombre,
    descripcion: data.descripcion,
    email_anfitrion: data.email_anfitrion || currentUser.email,
    tipo: data.tipo
  };
  
  localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(organization));
  
  // Crear miembro inicial (el anfitrión)
  const initialMember = {
    id: generateUUID(),
    organizacion_id: organization.id,
    usuario_id: currentUser.id,
    email: currentUser.email,
    nombre: currentUser.nombre_completo,
    rol_id: ROLES.EMPRENDEDOR,
    estado: MEMBER_STATUS.ACTIVO,
    fecha_invitacion: getCurrentTimestamp()
  };
  
  localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify([initialMember]));
  
  return organization;
};

/**
 * Actualiza una organización existente
 * @param {Object} data - Datos actualizados
 * @returns {Object} Organización actualizada
 */
export const updateOrganization = (data) => {
  const organization = getOrganization();
  
  if (!organization) {
    throw new Error('No hay organización para actualizar');
  }
  
  const updated = {
    ...organization,
    nombre: data.nombre || organization.nombre,
    descripcion: data.descripcion || organization.descripcion,
    email_anfitrion: data.email_anfitrion || organization.email_anfitrion,
    tipo: data.tipo || organization.tipo
  };
  
  localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(updated));
  return updated;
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
 * Sube/actualiza el logo de la organización
 * @param {string} url - URL de la imagen
 * @param {string} alt - Texto alternativo
 * @returns {Object} Imagen guardada
 */
export const uploadOrganizationLogo = (url, alt = 'Logo de organización') => {
  const organization = getOrganization();
  if (!organization) {
    throw new Error('No hay organización para agregar logo');
  }
  
  const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATION_IMAGES);
  let images = stored ? JSON.parse(stored) : [];
  
  // Eliminar logo anterior si existe
  images = images.filter(img => 
    !(img.organizacion_id === organization.id && img.tipo_imagen === 'logo')
  );
  
  const newImage = {
    id: generateUUID(),
    created_at: getCurrentTimestamp(),
    url_imagen: url,
    tipo_imagen: 'logo',
    alt: alt,
    organizacion_id: organization.id
  };
  
  images.push(newImage);
  localStorage.setItem(STORAGE_KEYS.ORGANIZATION_IMAGES, JSON.stringify(images));
  
  return newImage;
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
