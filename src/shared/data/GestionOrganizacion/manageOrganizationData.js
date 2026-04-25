/**
 * =========================================
 * DATOS CENTRALIZADOS - PANEL DE ADMINISTRACIÓN DE ORGANIZACIONES
 * =========================================
 * 
 * Ubicación: src/shared/data/GestionOrganizacion/manageOrganizationData.js
 * 
 * Propósito: Centralizar todos los textos, configuraciones y estructuras de datos
 * para el panel de gestión de organizaciones (ManageOrganizationPanel)
 * 
 * @author Comercio en Santander
 * @created 2026-01-22
 */

// ========================================
// CONSTANTES DE CONFIGURACIÓN
// ========================================

/**
 * Límites y configuraciones del sistema
 */
export const organizationLimits = {
  maxMembers: 5,
  maxStores: 100,
  maxLogoSize: 5 * 1024 * 1024, // 5MB
  allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
};

/**
 * Estados de miembros en la organización
 */
export const MEMBER_STATUS = {
  ACCEPTED: 'Activo',
  PENDING: 'Pendiente',
  REJECTED: 'Rechazado'
};

/**
 * Roles disponibles en la organización
 */
export const MEMBER_ROLES = {
  CLIENTE: 1,
  EMPRENDEDOR: 5
};

/**
 * Nombres legibles de roles
 */
export const roleNames = {
  [MEMBER_ROLES.CLIENTE]: 'Cliente',
  [MEMBER_ROLES.EMPRENDEDOR]: 'Emprendedor'
};

// ========================================
// CONFIGURACIÓN DE INVITACIONES
// ========================================

/**
 * Configuración del modal de invitar miembros
 */
export const invitationConfig = {
  // Tiempo de debounce para búsqueda en milisegundos
  searchDebounceTime: 300,
  
  // Número mínimo de caracteres para iniciar búsqueda
  minSearchLength: 2,
  
  // Rol por defecto para nuevos miembros invitados
  defaultRoleForInvitations: MEMBER_ROLES.EMPRENDEDOR,
  
  // Límite máximo de usuarios seleccionables
  maxSelectableUsers: organizationLimits.maxMembers,
  
  // Estado inicial de miembros invitados
  initialMemberStatus: MEMBER_STATUS.PENDING
};

/**
 * Textos del modal de invitaciones
 */
export const invitationTexts = {
  // Títulos
  modalTitle: 'Invitar Nuevo Miembro',
  
  // Labels
  searchLabel: '🔍 Buscar por nombre o email',
  selectedUsersHeader: '✓ Usuarios Seleccionados',
  
  // Placeholders
  searchPlaceholder: 'Escribe un nombre o email...',
  
  // Botones
  cancelButton: 'Cancelar',
  submitButton: (count) => `📧 Enviar ${count} Invitación${count !== 1 ? 'es' : ''}`,
  addUserButton: '➕ Añadir',
  removeUserButton: '✕',
  
  // Estados
  loadingState: 'Invitando...',
  searchingState: 'Buscando usuarios...',
  noResultsTitle: 'No se encontraron usuarios',
  noResultsMessage: (query) => `No se encontraron usuarios con "${query}"`,
  noResultsHint: 'Intenta buscar por nombre o email',
  
  // Badges y etiquetas
  selectedBadge: '✓',
  counterDisplay: (current, max) => `${current}/${max}`,
  
  // Mensajes de validación
  validation: {
    selectAtLeastOne: 'Debes seleccionar al menos un usuario',
    maxMembersReached: (max) => `Has alcanzado el límite máximo de ${max} miembros`,
    wouldExceedLimit: (max) => `Excederías el límite de ${max} miembros`,
    userAlreadySelected: 'Este usuario ya está en la lista de selección',
    noOrganizationId: 'No se ha proporcionado ID de organizacion',
    noStore: 'Esta persona no tiene tienda. Debe crear una tienda primero.',
    notEntrepreneur: 'Este usuario no es emprendedor y no puede ser invitado.',
    limitReached: (max) => `Se alcanzo el limite de ${max} miembros activos.`,
    emailDuplicate: 'Este usuario ya es miembro de la organizacion.'
  },
  
  // Mensajes de resultado
  result: {
    allSuccess: (count) => `${count} invitación${count !== 1 ? 'es' : ''} enviada${count !== 1 ? 's' : ''} exitosamente`,
    partialSuccess: (success, failed) => `${success} exitosas, ${failed} fallidas`,
    allFailed: 'No se pudo invitar a ningún usuario',
    someFailed: 'Algunas invitaciones fallaron:',
    unexpectedError: 'Error inesperado al procesar las invitaciones'
  }
};

/**
 * API endpoints para invitaciones
 */
export const invitationEndpoints = {
  searchUsers: (query, organizacionId = null) => {
    const baseUrl = `/api/usuarios/buscar?query=${encodeURIComponent(query)}`;
    return organizacionId ? `${baseUrl}&organizacionId=${organizacionId}` : baseUrl;
  },
  inviteMembers: (organizacionId) => `/api/organizaciones/${organizacionId}/miembros`,
  acceptInvitation: (miembroId) => `/api/miembros/${miembroId}/aceptar`,
  rejectInvitation: (miembroId) => `/api/miembros/${miembroId}/rechazar`
};

// ========================================
// TEXTOS Y ETIQUETAS DE LA UI
// ========================================

/**
 * Títulos de secciones
 */
export const sectionTitles = {
  members: 'Miembros',
  stores: 'Tiendas Asociadas',
  organizationInfo: 'Información de la Organización',
  settings: 'Configuración'
};

/**
 * Etiquetas de campos
 */
export const labels = {
  // Organización
  organizationName: 'Nombre de la Organización',
  organizationType: 'Tipo de Organización',
  description: 'Descripción',
  hostEmail: 'Email del Anfitrión',
  host: 'Anfitrión',
  logo: 'Logo',
  noType: 'Sin tipo',
  noDescription: 'Sin descripción',
  notSpecified: 'No especificado',
  logoAlt: (orgName) => `Logo de ${orgName}`,
  
  // Miembros
  members: 'Miembros',
  memberName: 'Nombre',
  memberEmail: 'Email',
  memberRole: 'Rol',
  memberStatus: 'Estado',
  invitationDate: 'Fecha de Invitación',
  actions: 'Acciones',
  
  // Tiendas
  storeName: 'Nombre de Tienda',
  storeCategory: 'Categoría',
  storeStatus: 'Estado',
  
  // Búsqueda y filtros
  searchPlaceholder: '🔍 Buscar por nombre o email...',
  filterByStatus: 'Filtrar por estado',
  allStatuses: 'Todos los estados'
};

/**
 * Textos de botones
 */
export const buttons = {
  // Acciones principales
  edit: 'Editar',
  save: 'Guardar',
  cancel: 'Cancelar',
  delete: 'Eliminar',
  confirm: 'Confirmar',
  editOrganization: 'Editar organización',
  
  // Miembros
  inviteMember: 'Invitar Miembro',
  changeRole: 'Cambiar Rol',
  removeMember: 'Expulsar',
  resendInvitation: 'Reenviar Invitación',
  cancelInvitation: 'Cancelar Invitación',
  
  // Tiendas
  addStore: 'Agregar Tienda',
  viewStore: 'Ver Tienda',
  
  // Otros
  close: 'Cerrar',
  back: 'Volver'
};

/**
 * Mensajes de estado y feedback
 */
export const messages = {
  // Loading
  loading: 'Cargando organización...',
  loadingOrganizationInfo: 'Cargando información de la organización...',
  loadingMembers: 'Cargando miembros...',
  loadingStores: 'Cargando tiendas...',
  
  // Success
  memberInvited: (email) => `Invitación enviada a ${email}`,
  memberRemoved: (name) => `${name} ha sido removido de la organización`,
  roleChanged: (name, newRole) => `Rol cambiado a ${newRole} para ${name}`,
  organizationUpdated: 'Organización actualizada correctamente',
  invitationCancelled: (name) => `Invitación cancelada para ${name}`,
  invitationResent: (name) => `Invitación reenviada a ${name}`,
  
  // Errors
  errorLoading: 'Error al cargar la organización',
  errorInviting: 'Error al enviar la invitación',
  errorRemoving: 'Error al expulsar al miembro',
  errorChangingRole: 'Error al cambiar el rol',
  errorUpdating: 'Error al actualizar la organización',
  errorCancellingInvitation: 'Error al cancelar la invitación',
  errorResendingInvitation: 'Error al reenviar la invitación',
  
  // Empty states
  noOrganization: 'No se encontró información de la organización.',
  noMembers: 'No se encontraron miembros con esos criterios.',
  noStores: 'Las tiendas asociadas se mostrarán aquí próximamente.',
  storesComingSoon: 'Esta funcionalidad estará disponible cuando se integre con el backend.',
  
  // Confirmaciones
  confirmRemoveMember: (name, email) => 
    `¿Estás seguro de expulsar a ${name} (${email}) de la organización? Esta acción no se puede deshacer.`,
  confirmChangeRole: (name, currentRole, newRole) => 
    `¿Estás seguro de cambiar el rol de ${name} de ${currentRole} a ${newRole}?`,
  confirmCancelInvitation: (name, email) => 
    `¿Estás seguro de cancelar la invitación de ${name} (${email})? Esta persona ya no podrá unirse a la organización.`,
  confirmResendInvitation: (name, email) => 
    `¿Reenviar invitación a ${name} (${email})? Se actualizará la fecha de invitación.`,
  
  // Límites
  memberLimitReached: 'Límite de 5 miembros alcanzado',
  cannotRemoveHost: 'No puedes expulsar al anfitrión de la organización',
  
  // Estados pendientes
  awaitingAcceptance: 'Esperando aceptación',
  
  // Tooltips
  hostBadgeTooltip: 'Anfitrión de la organización',
  hostBadgeTooltipShort: 'Anfitrión'
};

/**
 * Badges de estado con estilos
 */
export const statusBadges = {
  [MEMBER_STATUS.ACCEPTED]: {
    text: 'Activo',
    class: 'active',
    icon: '✓',
    color: '#10b981'
  },
  [MEMBER_STATUS.PENDING]: {
    text: 'Pendiente',
    class: 'pending',
    icon: '⏳',
    color: '#f59e0b'
  },
  [MEMBER_STATUS.REJECTED]: {
    text: 'Rechazado',
    class: 'rejected',
    icon: '✗',
    color: '#ef4444'
  }
};

/**
 * Iconos utilizados en la UI
 */
export const icons = {
  organization: '🏢',
  members: '👥',
  stores: '🏪',
  host: '👑',
  edit: '✏️',
  add: '➕',
  remove: '🚫',
  changeRole: '🔄',
  search: '🔍',
  filter: '📊',
  pending: '⏳',
  settings: '⚙️',
  info: 'ℹ️',
  warning: '⚠️',
  success: '✅',
  error: '❌'
};

// ========================================
// OPCIONES DE FILTROS
// ========================================

/**
 * Opciones de filtro de estado para miembros
 */
export const statusFilterOptions = [
  { value: 'all', label: 'Todos los estados' },
  { value: MEMBER_STATUS.ACCEPTED, label: 'Activos' },
  { value: MEMBER_STATUS.PENDING, label: 'Pendientes' },
  { value: MEMBER_STATUS.REJECTED, label: 'Rechazados' }
];

// ========================================
// UTILIDADES Y HELPERS
// ========================================

/**
 * Obtiene el nombre legible de un rol
 * @param {number} roleId - ID del rol
 * @returns {string} Nombre del rol
 */
export const getRoleName = (roleId) => {
  return roleNames[roleId] || 'Desconocido';
};

/**
 * Obtiene la información del badge de estado
 * @param {string} status - Estado del miembro
 * @returns {Object} Información del badge (text, class, icon, color)
 */
export const getStatusBadge = (status) => {
  return statusBadges[status] || {
    text: 'Desconocido',
    class: 'unknown',
    icon: '?',
    color: '#6b7280'
  };
};

/**
 * Formatea una fecha al formato local español
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } catch (error) {
    return 'Fecha inválida';
  }
};

/**
 * Formatea una fecha con hora
 * @param {string} dateString - Fecha en formato ISO
 * @returns {string} Fecha y hora formateadas
 */
export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  try {
    const date = new Date(dateString);
    return date.toLocaleString('es-CO', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return 'Fecha inválida';
  }
};

/**
 * Verifica si un usuario es el anfitrión de la organización
 * @param {string} memberEmail - Email del miembro
 * @param {string} hostEmail - Email del anfitrión
 * @returns {boolean} True si es el anfitrión
 */
export const isHost = (memberEmail, hostEmail) => {
  return memberEmail === hostEmail;
};

/**
 * Valida si se puede invitar más miembros
 * @param {number} currentCount - Cantidad actual de miembros
 * @returns {Object} { canInvite: boolean, reason: string }
 */
export const canInviteMoreMembers = (currentCount) => {
  if (currentCount >= organizationLimits.maxMembers) {
    return {
      canInvite: false,
      reason: messages.memberLimitReached
    };
  }
  return {
    canInvite: true,
    reason: null
  };
};

/**
 * Valida si un miembro puede ser modificado
 * @param {Object} member - Objeto del miembro
 * @param {string} hostEmail - Email del anfitrión
 * @returns {Object} { canModify: boolean, reason: string }
 */
export const canModifyMember = (member, hostEmail) => {
  if (isHost(member.email, hostEmail)) {
    return {
      canModify: false,
      reason: messages.cannotRemoveHost
    };
  }
  if (member.estado !== MEMBER_STATUS.ACCEPTED) {
    return {
      canModify: false,
      reason: 'Solo se pueden modificar miembros activos'
    };
  }
  return {
    canModify: true,
    reason: null
  };
};

/**
 * Alterna el rol de un miembro
 * @param {number} currentRoleId - Rol actual
 * @returns {number} Nuevo rol
 */
export const toggleMemberRole = (currentRoleId) => {
  return currentRoleId === MEMBER_ROLES.CLIENTE 
    ? MEMBER_ROLES.EMPRENDEDOR 
    : MEMBER_ROLES.CLIENTE;
};

// ========================================
// ESTRUCTURA DE DATOS ESPERADA
// ========================================

/**
 * Estructura esperada de una organización
 */
export const organizationSchema = {
  id: 'uuid',
  nombre: 'string',
  tipo: 'string',
  descripcion: 'string',
  email_anfitrion: 'string',
  anfitrion_id: 'uuid',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

/**
 * Estructura esperada de un miembro
 */
export const memberSchema = {
  id: 'uuid',
  organizacion_id: 'uuid',
  usuario_id: 'uuid',
  email: 'string',
  nombre: 'string',
  rol_id: 'number',
  estado: 'string', // Valores: MEMBER_STATUS
  fecha_invitacion: 'timestamp',
  fecha_aceptacion: 'timestamp?',
  invitado_por: 'uuid'
};

/**
 * Estructura esperada del logo de organización
 */
export const logoSchema = {
  id: 'uuid',
  organizacion_id: 'uuid',
  url_imagen: 'string',
  tipo_imagen: 'logo',
  alt: 'string',
  created_at: 'timestamp'
};

// ========================================
// ENDPOINTS DE API
// ========================================

/**
 * Rutas de API relacionadas con organizaciones
 */
export const apiEndpoints = {
  // Organización
  getOrganization: (id) => `/api/organizaciones/${id}`,
  updateOrganization: (id) => `/api/organizaciones/${id}`,
  deleteOrganization: (id) => `/api/organizaciones/${id}`,
  
  // Miembros
  getMembers: (orgId) => `/api/organizaciones/${orgId}/miembros`,
  inviteMember: (orgId) => `/api/organizaciones/${orgId}/miembros`,
  updateMember: (orgId, memberId) => `/api/organizaciones/${orgId}/miembros/${memberId}`,
  removeMember: (orgId, memberId) => `/api/organizaciones/${orgId}/miembros/${memberId}`,
  resendInvitation: (orgId, memberId) => `/api/organizaciones/${orgId}/miembros/${memberId}/reenviar`,
  
  // Logo
  getLogo: (orgId) => `/api/organizaciones/${orgId}/imagenes`,
  uploadLogo: (orgId) => `/api/organizaciones/${orgId}/imagenes`,
  deleteLogo: (orgId, imageId) => `/api/organizaciones/${orgId}/imagenes/${imageId}`,
  
  // Tiendas
  getStores: (orgId) => `/api/organizaciones/${orgId}/tiendas`,
  getUserStore: (userId) => `/api/tiendas?id_propietario=${userId}`,
  getMemberStores: (orgId) => `/api/organizaciones/${orgId}/tiendas-miembros`
};

// ========================================
// EXPORTAR TODO
// ========================================

export default {
  organizationLimits,
  MEMBER_STATUS,
  MEMBER_ROLES,
  roleNames,
  sectionTitles,
  labels,
  buttons,
  messages,
  statusBadges,
  icons,
  statusFilterOptions,
  getRoleName,
  getStatusBadge,
  formatDate,
  formatDateTime,
  isHost,
  canInviteMoreMembers,
  canModifyMember,
  toggleMemberRole,
  organizationSchema,
  memberSchema,
  logoSchema,
  apiEndpoints
};
