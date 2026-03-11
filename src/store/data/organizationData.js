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
 * 
 * NOTA: Las constantes de miembros (MEMBER_STATUS, MEMBER_ROLES, etc.) ahora están
 * centralizadas en src/shared/data/GestionOrganizacion/manageOrganizationData.js
 */

// Importar constantes centralizadas
import {
  MEMBER_STATUS,
  MEMBER_ROLES,
  organizationLimits
} from '../../shared/data/GestionOrganizacion/index.js';

// ========================================
// CONFIGURACIÓN DE API
// ========================================

const API_BASE_URL = '/api/organizaciones';

// ========================================
// CONSTANTES INTERNAS
// ========================================

const STORAGE_KEYS = {
  ORGANIZATION: 'mock_organization',
  MEMBERS: 'mock_organization_members',
  NOTIFICATIONS: 'mock_notifications',
  ORGANIZATION_IMAGES: 'mock_organization_images',
  CURRENT_USER: 'mock_current_user'
};

// Re-exportar constantes para retrocompatibilidad
export const ROLES = MEMBER_ROLES;
export const MAX_MEMBERS = organizationLimits.maxMembers;
// MEMBER_STATUS ya se exportó arriba desde la importación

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
 * Primero busca directamente por anfitrion_id, luego verifica tiendas
 * @param {string} anfitrionId - ID del anfitrión (usuario_id en Supabase)
 * @param {string} clerkUserId - Clerk User ID del usuario
 * @returns {Promise<Object|null>} Organización validada o null
 */
export const fetchOrganizationFromAPI = async (anfitrionId, clerkUserId) => {
  console.log('🔍 [fetchOrganizationFromAPI] Iniciando búsqueda...', { anfitrionId, clerkUserId });
  
  try {
    // Siempre limpiar cache primero para evitar datos obsoletos
    localStorage.removeItem(STORAGE_KEYS.ORGANIZATION);
    console.log('🗑️ [fetchOrganizationFromAPI] Cache limpiado');
    
    // PASO 1: Buscar organización directamente por anfitrion_id
    // Esto es más directo y garantiza que si el usuario creó una organización, la encontremos
    if (anfitrionId) {
      console.log('🔎 [fetchOrganizationFromAPI] PASO 1: Buscando por anfitrion_id:', anfitrionId);
      const apiUrl = `${API_BASE_URL}?anfitrion_id=${anfitrionId}`;
      console.log('📡 [fetchOrganizationFromAPI] URL:', apiUrl);
      
      const orgByAnfitrionResponse = await fetch(apiUrl);
      console.log('📥 [fetchOrganizationFromAPI] Respuesta recibida:', {
        status: orgByAnfitrionResponse.status,
        ok: orgByAnfitrionResponse.ok
      });
      
      if (orgByAnfitrionResponse.ok) {
        const orgByAnfitrionContentType = orgByAnfitrionResponse.headers.get('content-type');
        console.log('📄 [fetchOrganizationFromAPI] Content-Type:', orgByAnfitrionContentType);
        
        if (orgByAnfitrionContentType && orgByAnfitrionContentType.includes('application/json')) {
          const orgByAnfitrionResult = await orgByAnfitrionResponse.json();
          console.log('📋 [fetchOrganizationFromAPI] Datos recibidos:', orgByAnfitrionResult);
          
          if (orgByAnfitrionResult.success && orgByAnfitrionResult.data && orgByAnfitrionResult.data.length > 0) {
            console.log(`📊 [fetchOrganizationFromAPI] ${orgByAnfitrionResult.data.length} organización(es) encontrada(s)`);
            
            // DEBUG: Mostrar detalles de cada organización encontrada
            orgByAnfitrionResult.data.forEach((org, index) => {
              console.log(`🔍 [fetchOrganizationFromAPI] Organización ${index}:`);
              console.log('   - ID:', org.id);
              console.log('   - Nombre:', org.name);
              console.log('   - anfitrion_id directo:', org.anfitrion_id);
              console.log('   - metadata.anfitrionId:', org.metadata?.anfitrionId);
              console.log('   - anfitrionId buscado:', anfitrionId);
              console.log('   - Tipo anfitrionId buscado:', typeof anfitrionId);
              console.log('   - Metadata completo:', JSON.stringify(org.metadata, null, 2));
            });
            
            // VALIDACIÓN CRÍTICA: Verificar que la organización pertenezca al usuario
            // El anfitrion_id viene dentro de metadata.anfitrionId (según el servicio de transformación)
            const organization = orgByAnfitrionResult.data.find(org => {
              const orgAnfitrionId = org.metadata?.anfitrionId;
              return orgAnfitrionId === anfitrionId || 
                     orgAnfitrionId === parseInt(anfitrionId, 10) ||
                     String(orgAnfitrionId) === String(anfitrionId);
            });
            
            if (organization) {
              console.log('✅ [fetchOrganizationFromAPI] Organización validada:');
              console.log('   - ID:', organization.id);
              console.log('   - Nombre:', organization.name);
              console.log('   - anfitrion_id (metadata):', organization.metadata?.anfitrionId);
              console.log('   - Email anfitrion:', organization.metadata?.emailAnfitrion);
              console.log('   - Descripción:', organization.description);
              // Organización encontrada y validada, guardar en cache
              localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(organization));
              return organization;
            } else {
              console.log('⚠️ [fetchOrganizationFromAPI] Ninguna organización coincide con anfitrion_id');
            }
          } else {
            console.log('ℹ️ [fetchOrganizationFromAPI] No hay organizaciones en la respuesta');
          }
        }
      } else {
        console.log('⚠️ [fetchOrganizationFromAPI] Respuesta no OK:', orgByAnfitrionResponse.status);
      }
    } else {
      console.log('⚠️ [fetchOrganizationFromAPI] No hay anfitrionId');
    }
    
    // PASO 2: Buscar si el usuario es miembro de alguna organización
    console.log('🔎 [fetchOrganizationFromAPI] PASO 2: Buscando en miembros_organizacion...');
    
    if (anfitrionId) {
      const miembrosUrl = `/api/organizaciones/miembros/by-usuario?usuario_id=${anfitrionId}`;
      console.log('📡 [fetchOrganizationFromAPI] Consultando membresías:', miembrosUrl);
      
      try {
        const miembrosResponse = await fetch(miembrosUrl);
        console.log('📥 [fetchOrganizationFromAPI] Respuesta membresías:', {
          status: miembrosResponse.status,
          ok: miembrosResponse.ok
        });
        
        if (miembrosResponse.ok) {
          const miembrosContentType = miembrosResponse.headers.get('content-type');
          if (miembrosContentType && miembrosContentType.includes('application/json')) {
            const miembrosResult = await miembrosResponse.json();
            console.log('📋 [fetchOrganizationFromAPI] Membresías encontradas:', miembrosResult);
            
            // Buscar membresías con estado 'Activo' (miembros que aceptaron la invitación)
            if (miembrosResult.success && miembrosResult.data && miembrosResult.data.length > 0) {
              console.log('🔍 [fetchOrganizationFromAPI] Total membresías:', miembrosResult.data.length);
              
              // DEBUG: Mostrar todas las membresías y sus estados
              miembrosResult.data.forEach((m, index) => {
                console.log(`   Membresía ${index + 1}:`, {
                  id: m.id,
                  organizacion_id: m.organizacion_id,
                  estado: m.estado,
                  email: m.email
                });
              });
              
              const membresiaActiva = miembrosResult.data.find(m => m.estado === 'Activo');
              
              console.log('🔍 [fetchOrganizationFromAPI] ¿Membresía activa encontrada?:', !!membresiaActiva);
              
              if (membresiaActiva && membresiaActiva.organizacion_id) {
                console.log('👥 [fetchOrganizationFromAPI] Membresía activa encontrada:', membresiaActiva);
                
                // Obtener la organización completa
                const orgUrl = `${API_BASE_URL}/${membresiaActiva.organizacion_id}`;
                console.log('📡 [fetchOrganizationFromAPI] URL organización desde membresía:', orgUrl);
                const orgResponse = await fetch(orgUrl);
                
                if (orgResponse.ok) {
                  const orgContentType = orgResponse.headers.get('content-type');
                  if (orgContentType && orgContentType.includes('application/json')) {
                    const orgResult = await orgResponse.json();
                    console.log('📋 [fetchOrganizationFromAPI] Organización obtenida desde membresía:', orgResult);
                    
                    if (orgResult.success && orgResult.data) {
                      console.log('✅ [fetchOrganizationFromAPI] Organización de membresía encontrada:', orgResult.data.name);
                      localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(orgResult.data));
                      return orgResult.data;
                    }
                  }
                }
              }
            }
          }
        }
      } catch (error) {
        console.log('⚠️ [fetchOrganizationFromAPI] Error al buscar membresías:', error);
        // Continuar con el siguiente paso
      }
    }
    
    // PASO 3: Si no se encontró por anfitrion_id ni membresía, buscar por tiendas
    console.log('🔎 [fetchOrganizationFromAPI] PASO 3: Buscando por tiendas...');
    
    if (!clerkUserId) {
      console.log('⚠️ [fetchOrganizationFromAPI] No hay clerkUserId, terminando búsqueda');
      return null;
    }
    
    const tiendasUrl = `/api/tiendas/by-user?clerkUserId=${clerkUserId}`;
    console.log('📡 [fetchOrganizationFromAPI] Consultando tiendas:', tiendasUrl);
    const tiendasResponse = await fetch(tiendasUrl);
    
    console.log('📥 [fetchOrganizationFromAPI] Respuesta tiendas:', {
      status: tiendasResponse.status,
      ok: tiendasResponse.ok
    });
    
    if (!tiendasResponse.ok) {
      console.log('⚠️ [fetchOrganizationFromAPI] Error al consultar tiendas');
      return null;
    }
    
    // Validar Content-Type
    const tiendasContentType = tiendasResponse.headers.get('content-type');
    if (!tiendasContentType || !tiendasContentType.includes('application/json')) {
      console.log('⚠️ [fetchOrganizationFromAPI] Tiendas no devolvió JSON');
      return null;
    }
    
    const tiendasResult = await tiendasResponse.json();
    console.log('📋 [fetchOrganizationFromAPI] Tiendas encontradas:', tiendasResult);
    
    if (!tiendasResult.success || !tiendasResult.data || tiendasResult.data.length === 0) {
      console.log('ℹ️ [fetchOrganizationFromAPI] Usuario sin tiendas');
      return null;
    }
    
    // Buscar si alguna tienda tiene organizacion_id
    const tiendaConOrganizacion = tiendasResult.data.find(tienda => tienda.organizacion_id != null);
    
    if (!tiendaConOrganizacion) {
      console.log('ℹ️ [fetchOrganizationFromAPI] Ninguna tienda tiene organización asignada');
      return null;
    }
    
    console.log('🏪 [fetchOrganizationFromAPI] Tienda con organización encontrada:', tiendaConOrganizacion);
    
    // PASO 4: Obtener la organización asociada a la tienda
    const organizacionId = tiendaConOrganizacion.organizacion_id;
    console.log('🔎 [fetchOrganizationFromAPI] PASO 4: Obteniendo organización ID:', organizacionId);
    
    const orgUrl = `${API_BASE_URL}/${organizacionId}`;
    console.log('📡 [fetchOrganizationFromAPI] URL organización:', orgUrl);
    const orgResponse = await fetch(orgUrl);
    
    console.log('📥 [fetchOrganizationFromAPI] Respuesta organización:', {
      status: orgResponse.status,
      ok: orgResponse.ok
    });
    
    if (!orgResponse.ok) {
      console.log('⚠️ [fetchOrganizationFromAPI] Error al obtener organización');
      return null;
    }
    
    // Validar Content-Type
    const orgContentType = orgResponse.headers.get('content-type');
    if (!orgContentType || !orgContentType.includes('application/json')) {
      console.log('⚠️ [fetchOrganizationFromAPI] Organización no devolvió JSON');
      return null;
    }
    
    const orgResult = await orgResponse.json();
    console.log('📋 [fetchOrganizationFromAPI] Organización obtenida:', orgResult);
    
    if (orgResult.success && orgResult.data) {
      console.log('✅ [fetchOrganizationFromAPI] Organización por tienda encontrada:', orgResult.data.name);
      // Organización válida, guardar en cache
      localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(orgResult.data));
      return orgResult.data;
    }
    
    console.log('⚠️ [fetchOrganizationFromAPI] No se pudo obtener organización');
    return null;
  } catch (error) {
    console.error('❌ [fetchOrganizationFromAPI] Error en búsqueda:', error);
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
  console.log('[CLIENT] createOrganization: Iniciando con datos:', { 
    nombre: data.nombre, 
    tipo: data.tipo,
    anfitrion_id: data.anfitrion_id,
    tiene_redes_sociales: !!data.organizacion_redes_sociales
  });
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
      anfitrion_id: data.anfitrion_id,
      organizacion_redes_sociales: data.organizacion_redes_sociales || null // Incluir redes sociales
    };

    console.log('[CLIENT] createOrganization: Enviando POST a', API_BASE_URL);
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(organizationData)
    });

    console.log('[CLIENT] createOrganization: Respuesta recibida', {
      status: response.status,
      statusText: response.statusText,
      contentType: response.headers.get('content-type'),
      ok: response.ok
    });

    // Verificar que la respuesta sea JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      console.error('[CLIENT] createOrganization: Content-Type incorrecto:', contentType);
      throw new Error('El servidor no respondió con JSON. Verifica que la API esté funcionando correctamente.');
    }

    if (!response.ok) {
      let errorMessage = 'Error al crear organización';
      try {
        const error = await response.json();
        errorMessage = error.message || errorMessage;
        console.log('[CLIENT] createOrganization: Mensaje de error del servidor:', error);
      } catch {
        errorMessage = `Error ${response.status}: ${response.statusText}`;
        console.error('[CLIENT] createOrganization: No pudo parsear el error JSON:', errorMessage);
      }
      throw new Error(errorMessage);
    }

    const result = await response.json();
    console.log('[CLIENT] createOrganization: Organización creada exitosamente:', { id: result.data?.id });
    
    // NO guardar localmente aquí para evitar problemas de caché
    // El componente llamará a fetchOrganizationFromAPI para obtenerla de forma segura
    
    return result.data;
  } catch (error) {
    console.error('[CLIENT] createOrganization: Error crítico:', error.message);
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
 * Sube/actualiza el logo de la organización al storage activo
 * @param {number|string} organizationId - ID de la organización (puede venir de newOrg.id)
 * @param {File|string} file - Archivo de imagen o URL base64
 * @param {string} alt - Texto alternativo
 * @returns {Promise<Object>} Imagen guardada con URL
 */
export const uploadOrganizationLogo = async (organizationId, file, alt = 'Logo de organización') => {
  try {
    // Validar que tenemos un ID de organización
    if (!organizationId) {
      throw new Error('Se requiere el ID de la organización para subir el logo');
    }

    // Convertir a número si es necesario
    const orgId = typeof organizationId === 'string' ? parseInt(organizationId, 10) : organizationId;
    
    if (isNaN(orgId)) {
      throw new Error('ID de organización inválido');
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

    const apiUrl = `${API_BASE_URL}/${orgId}/imagenes`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      body: formData
    });

    // Verificar que la respuesta sea JSON
    const contentType = response.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      throw new Error('El servidor no respondió con JSON al subir la imagen. Verifica que la API esté funcionando correctamente.');
    }

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Error al subir logo');
    }
    
    // Actualizar cache local
    const stored = localStorage.getItem(STORAGE_KEYS.ORGANIZATION_IMAGES);
    let images = stored ? JSON.parse(stored) : [];
    
    // Eliminar logo anterior
    images = images.filter(img => 
      !(img.organizacion_id === orgId && img.tipo_imagen === 'logo')
    );
    
    images.push(result.data);
    localStorage.setItem(STORAGE_KEYS.ORGANIZATION_IMAGES, JSON.stringify(images));
    
    return result.data;
  } catch (error) {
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
  generateUUID,
  getCurrentTimestamp,
  MEMBER_STATUS // Solo una vez aquí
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
