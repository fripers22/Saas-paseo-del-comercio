/**
 * Use Case: Fetch Organization from API
 * 
 * Busca la organización de un usuario por diferentes métodos:
 * 1. Por anfitrion_id (usuario es dueño)
 * 2. Por membresía (usuario es miembro)
 * 3. Por tiendas (usuario tiene tiendas asociadas)
 * 
 * NOTA: Este use-case wrappea temporalmente la lógica legacy de organizationData
 * hasta que se migre completamente la lógica al repositorio.
 * 
 * @param {string} anfitrionId - ID del usuario (anfitrión potencial)
 * @param {string} clerkUserId - ID de Clerk del usuario
 * 
 * @returns {Promise<Object|null>} Organización encontrada o null
 * 
 * @module src/features/organization/application/use-cases/fetch-organization-from-api.use-case
 */

import logger from '@/lib/logger';

const API_BASE_URL = '/api/organizaciones';
const log = logger.child('organization:fetch');

const STORAGE_KEYS = {
  ORGANIZATION: 'mock_organization',
};

export async function fetchOrganizationFromAPIUseCase(anfitrionId, clerkUserId) {
  log.info('fetchOrganizationFromAPI: inicio', { anfitrionId, clerkUserId });
  
  try {
    // Siempre limpiar cache primero
    localStorage.removeItem(STORAGE_KEYS.ORGANIZATION);
    log.info('fetchOrganizationFromAPI: cache limpiado');
    
    // PASO 1: Buscar por anfitrion_id
    if (anfitrionId) {
      log.info('fetchOrganizationFromAPI: paso 1 anfitrion', { anfitrionId });
      const apiUrl = `${API_BASE_URL}?anfitrion_id=${anfitrionId}`;
      
      const response = await fetch(apiUrl);
      
      if (response.ok) {
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const result = await response.json();
          
          if (result.success && result.data && result.data.length > 0) {
            const organization = result.data.find(org => {
              const orgAnfitrionId = org.metadata?.anfitrionId;
              return orgAnfitrionId === anfitrionId || 
                     orgAnfitrionId === parseInt(anfitrionId, 10) ||
                     String(orgAnfitrionId) === String(anfitrionId);
            });
            
            if (organization) {
              log.info('fetchOrganizationFromAPI: organizacion por anfitrion', { name: organization.name });
              localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(organization));
              return organization;
            }
          }
        }
      }
    }
    
    // PASO 2: Buscar por membresía
    if (anfitrionId) {
      log.info('fetchOrganizationFromAPI: paso 2 membresias');
      const miembrosUrl = `/api/organizaciones/miembros/by-usuario?usuario_id=${anfitrionId}`;
      
      try {
        const miembrosResponse = await fetch(miembrosUrl);
        
        if (miembrosResponse.ok) {
          const contentType = miembrosResponse.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const miembrosResult = await miembrosResponse.json();
            
            if (miembrosResult.success && miembrosResult.data && miembrosResult.data.length > 0) {
              const membresiaActiva = miembrosResult.data.find(m => m.estado === 'Activo');
              
              if (membresiaActiva && membresiaActiva.organizacion_id) {
                const orgUrl = `${API_BASE_URL}/${membresiaActiva.organizacion_id}`;
                const orgResponse = await fetch(orgUrl);
                
                if (orgResponse.ok) {
                  const orgContentType = orgResponse.headers.get('content-type');
                  if (orgContentType && orgContentType.includes('application/json')) {
                    const orgResult = await orgResponse.json();
                    
                    if (orgResult.success && orgResult.data) {
                      log.info('fetchOrganizationFromAPI: organizacion por membresia', { name: orgResult.data.name });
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
        log.warn('fetchOrganizationFromAPI: error buscando membresias', error);
      }
    }
    
    // PASO 3: Buscar por tiendas
    if (clerkUserId) {
      log.info('fetchOrganizationFromAPI: paso 3 tiendas');
      const tiendasUrl = `/api/tiendas/by-user?clerkUserId=${clerkUserId}`;
      const tiendasResponse = await fetch(tiendasUrl);
      
      if (tiendasResponse.ok) {
        const contentType = tiendasResponse.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const tiendasResult = await tiendasResponse.json();
          
          if (tiendasResult.success && tiendasResult.data && tiendasResult.data.length > 0) {
            const tienda = tiendasResult.data[0];
            if (tienda.organizacion_id) {
              const orgUrl = `${API_BASE_URL}/${tienda.organizacion_id}`;
              const orgResponse = await fetch(orgUrl);
              
              if (orgResponse.ok) {
                const orgContentType = orgResponse.headers.get('content-type');
                if (orgContentType && orgContentType.includes('application/json')) {
                  const orgResult = await orgResponse.json();
                  
                  if (orgResult.success && orgResult.data) {
                    log.info('fetchOrganizationFromAPI: organizacion por tienda', { name: orgResult.data.name });
                    localStorage.setItem(STORAGE_KEYS.ORGANIZATION, JSON.stringify(orgResult.data));
                    return orgResult.data;
                  }
                }
              }
            }
          }
        }
      }
    }
    
    log.info('fetchOrganizationFromAPI: sin organizacion');
    return null;
  } catch (error) {
    log.error('fetchOrganizationFromAPI: error', error);
    return null;
  }
}

export default fetchOrganizationFromAPIUseCase;
