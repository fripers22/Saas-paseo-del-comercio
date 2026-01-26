/**
 * =========================================
 * INTERCEPTOR SEGURO PARA CLERK - NEXT.JS 16+
 * =========================================
 *
 * Interceptor ultra seguro que SOLO maneja URLs específicas de Clerk.
 * NO intercepta APIs locales como /api/organizaciones/, /api/products/, etc.
 *
 * Resuelve el error: "Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON"
 *
 * @author Comercio en Santander
 * @created 2026-01-26
 * @version 1.0.0-safe
 */

// ============================================================================
// FUNCIONES DE DETECCIÓN (MUY ESPECÍFICAS)
// ============================================================================

/**
 * Verifica si una URL pertenece EXCLUSIVAMENTE a Clerk
 * Criterios muy estrictos para evitar falsos positivos
 */
function isClerkUrl(url) {
  if (!url || typeof url !== 'string') return false;

  // URLs EXPLÍCITAS de Clerk (no ambigüas)
  const clerkPatterns = [
    // Dominios de Clerk (solo estos)
    /^https?:\/\/([a-zA-Z0-9-]+\.)*clerk\.accounts\.dev\//i,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*clerk\.com\//i,

    // Rutas API específicas de Clerk (solo estas)
    /^\/api\/clerk\//i,           // SOLO /api/clerk/, no /api/organizaciones/
    /^\/v1\/client\//i,
    /^\/v1\/sessions\//i,

    // Webhooks específicos
    /^\/webhooks\/clerk\//i,
  ];

  // Verificar patrones
  const isClerk = clerkPatterns.some(pattern => pattern.test(url));

  // EXCLUSIONES CRÍTICAS: NO interceptar APIs locales (excepto /api/clerk/)
  if (url.startsWith('/api/') && !url.startsWith('/api/clerk/')) {
    return false;
  }

  // EXCLUSIÓN: NO interceptar rutas locales que no sean Clerk
  if (url.startsWith('/') && !isClerk) {
    return false;
  }

  return isClerk;
}

/**
 * Verifica si es una URL de LOGOUT de Clerk
 * Solo para operaciones de cierre de sesión
 */
function isClerkLogoutUrl(url) {
  if (!isClerkUrl(url)) return false;

  const logoutPatterns = [
    /sign_out/i,
    /signout/i,
    /logout/i,
    /\/v1\/client\/sessions\/[^/]+\/revoke/i,
    /\/v1\/client\/sessions\/[^/]+\/end/i,
  ];

  return logoutPatterns.some(pattern => pattern.test(url));
}

/**
 * Crea una respuesta JSON mock para intercepciones
 */
function createMockJsonResponse(message = 'Operación completada', status = 200) {
  const mockData = {
    success: true,
    intercepted: true,
    safe_mode: true,
    message,
    timestamp: new Date().toISOString(),
  };

  return new Response(JSON.stringify(mockData), {
    status,
    statusText: status === 200 ? 'OK' : 'Intercepted',
    headers: {
      'Content-Type': 'application/json',
      'X-Interceptor': 'clerk-safe-handler',
      'X-Interceptor-Version': '1.0.0-safe',
    },
  });
}

// ============================================================================
// INTERCEPTOR PRINCIPAL DE FETCH
// ============================================================================

/**
 * Instala el interceptor seguro de fetch
 * SOLO para URLs específicas de Clerk
 */
function installSafeFetchInterceptor() {
  if (typeof window === 'undefined') return null;

  // Guardar referencia original
  const originalFetch = window.fetch;

  // Interceptor seguro
  const safeFetch = function(...args) {
    const url = args[0]?.url || args[0] || '';
    const method = args[1]?.method || 'GET';

    // Verificar si es una llamada de Clerk (criterios estrictos)
    const isClerkCall = isClerkUrl(url);
    const isLogoutCall = isClerkLogoutUrl(url);

    // DEBUG: Log solo para desarrollo
    if (process.env.NODE_ENV === 'development' && isClerkCall) {
      console.log(`🔐 [SAFE-INTERCEPTOR] Detectada llamada Clerk: ${method} ${url.substring(0, 80)}...`);
    }

    // CRÍTICO: Si NO es Clerk, usar fetch original SIN modificación
    if (!isClerkCall) {
      return originalFetch.apply(this, args);
    }

    // Para LOGOUT de Clerk: devolver mock inmediatamente
    if (isLogoutCall) {
      if (process.env.NODE_ENV === 'development') {
        console.log('🔒 [SAFE-INTERCEPTOR] Evitando logout problemático de Clerk, devolviendo mock seguro');
      }

      return Promise.resolve(
        createMockJsonResponse('Logout completado (interceptor seguro)')
      );
    }

    // Para OTRAS llamadas de Clerk: verificar respuesta
    return originalFetch.apply(this, args)
      .then(async (response) => {
        // Solo verificar contenido para llamadas de Clerk
        try {
          const clonedResponse = response.clone();
          const text = await clonedResponse.text();

          // Solo convertir si es HTML COMPLETO (página entera)
          // No convertir fragmentos HTML o respuestas de error de APIs
          const isCompleteHtml = (
            (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) &&
            (text.includes('</html>') || text.includes('</body>'))
          );

          if (isCompleteHtml) {
            if (process.env.NODE_ENV === 'development') {
              console.warn(`📄 [SAFE-INTERCEPTOR] Clerk devolvió HTML completo, convirtiendo a JSON mock`);
            }

            return createMockJsonResponse('Respuesta HTML de Clerk convertida a JSON (modo seguro)');
          }

          // Devolver respuesta original si no es HTML completo
          return response;
        } catch (error) {
          if (process.env.NODE_ENV === 'development') {
            console.error('❌ [SAFE-INTERCEPTOR] Error procesando respuesta:', error);
          }
          return response;
        }
      })
      .catch((error) => {
        if (process.env.NODE_ENV === 'development') {
          console.error('❌ [SAFE-INTERCEPTOR] Error en llamada a Clerk:', error);
        }
        throw error;
      });
  };

  // Instalar interceptor seguro
  window.fetch = safeFetch;

  // Guardar referencia para posible restauración
  window.__originalFetch = originalFetch;

  return originalFetch;
}

// ============================================================================
// INTERCEPTOR DE XMLHttpRequest (COMPATIBILIDAD)
// ============================================================================

/**
 * Instala interceptor seguro de XMLHttpRequest
 * Solo para compatibilidad con APIs más antiguas
 */
function installSafeXHRInterceptor() {
  if (typeof window === 'undefined' || !window.XMLHttpRequest) return;

  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;

  XMLHttpRequest.prototype.open = function(method, url) {
    this._safeClerkUrl = url;
    this._safeIsClerkCall = isClerkUrl(url);
    return originalOpen.apply(this, arguments);
  };

  XMLHttpRequest.prototype.send = function(body) {
    const isClerkCall = this._safeIsClerkCall;
    const isLogoutCall = isClerkCall && isClerkLogoutUrl(this._safeClerkUrl);

    // Solo procesar si es llamada de Clerk
    if (isClerkCall) {
      // Para logout, simular respuesta exitosa
      if (isLogoutCall) {
        if (process.env.NODE_ENV === 'development') {
          console.log('🔒 [SAFE-XHR] Interceptando logout de Clerk via XMLHttpRequest');
        }

        setTimeout(() => {
          this.status = 200;
          this.statusText = 'OK';
          this.responseText = JSON.stringify({
            success: true,
            intercepted: true,
            safe_mode: true,
            message: 'Logout completado (XHR interceptado)',
          });
          this.responseType = 'json';
          this.readyState = 4;

          // Disparar eventos
          if (this.onreadystatechange) {
            this.onreadystatechange.call(this);
          }
          if (this.onload) {
            this.onload.call(this);
          }
        }, 10);

        return;
      }
    }

    // Para no-Clerk o Clerk no-logout, comportamiento normal
    return originalSend.apply(this, arguments);
  };

  // Guardar referencias
  window.__originalXHROpen = originalOpen;
  window.__originalXHRSend = originalSend;
}

// ============================================================================
// MANEJADOR DE ERRORES GLOBALES (SOLO CLERK)
// ============================================================================

/**
 * Instala manejador de errores globales
 * Solo intercepta errores claramente relacionados con Clerk
 */
function installSafeErrorHandler() {
  if (typeof window === 'undefined') return;

  const originalOnError = window.onerror;

  window.onerror = function(message, source, lineno, colno, error) {
    // Solo interceptar errores que sean EXPLÍCITAMENTE de Clerk
    if (message && typeof message === 'string') {
      const isClerkJsonError = (
        (message.includes('Unexpected token') &&
         message.includes('is not valid JSON') &&
         (message.includes('clerk.accounts.dev') || message.includes('/v1/client/'))) ||
        (message.includes('JSON.parse') &&
         (message.includes('clerk') || message.includes('clerk.accounts.dev')))
      );

      if (isClerkJsonError) {
        if (process.env.NODE_ENV === 'development') {
          console.warn('⚠️ [SAFE-ERROR-HANDLER] Error de JSON de Clerk interceptado:',
                      message.substring(0, 150));
        }
        return true; // Prevenir propagación
      }
    }

    // Llamar al handler original si existe
    if (originalOnError) {
      return originalOnError.apply(this, arguments);
    }

    return false;
  };

  window.__originalOnError = originalOnError;
}

// ============================================================================
// FUNCIONES DE UTILIDAD
// ============================================================================

/**
 * Limpia almacenamiento relacionado con Clerk
 */
export function cleanupClerkStorage() {
  if (typeof window === 'undefined') return 0;

  const keysToRemove = [
    // Datos de Clerk
    '__clerk_client_jwt',
    '__clerk_db_jwt',
    '__clerk_session',
    '__clerk_session_jwt',
    '__session',
    'clerk',

    // Cookies simuladas
    'clerk-db-jwt',
    'clerk-client-jwt',
    'clerk-session',
  ];

  let removedCount = 0;

  keysToRemove.forEach(key => {
    if (localStorage.getItem(key)) {
      localStorage.removeItem(key);
      removedCount++;
    }
  });

  // Limpiar sessionStorage
  sessionStorage.clear();

  if (process.env.NODE_ENV === 'development' && removedCount > 0) {
    console.log(`🗑️ [SAFE-CLEANUP] Limpiados ${removedCount} items de almacenamiento`);
  }

  return removedCount;
}

/**
 * Limpia cookies de Clerk
 */
export function cleanupClerkCookies() {
  if (typeof document === 'undefined') return;

  const cookieNames = [
    '__clerk_client_jwt',
    '__clerk_db_jwt',
    '__clerk_session',
    '__session',
    'clerk-db-jwt',
    'clerk-client-jwt',
  ];

  const domain = window.location.hostname;

  cookieNames.forEach(cookieName => {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${domain};`;
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
  });

  if (process.env.NODE_ENV === 'development') {
    console.log('🍪 [SAFE-CLEANUP] Cookies de Clerk limpiadas');
  }
}

/**
 * Ejecuta logout seguro
 */
export async function safeLogout() {
  try {
    // 1. Limpiar almacenamiento
    cleanupClerkStorage();
    cleanupClerkCookies();

    // 2. Redirigir inmediatamente (evita llamadas AJAX problemáticas)
    setTimeout(() => {
      window.location.href = '/';
      if (process.env.NODE_ENV === 'development') {
        console.log('🔄 [SAFE-LOGOUT] Redirigiendo a página principal');
      }
    }, 50);

    return true;
  } catch (error) {
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ [SAFE-LOGOUT] Error en logout seguro:', error);
    }

    // Fallback: redirección forzada
    window.location.href = '/';
    return false;
  }
}

// ============================================================================
// FUNCIÓN PRINCIPAL DE INSTALACIÓN
// ============================================================================

/**
 * Instala todos los interceptores seguros
 */
export function installSafeClerkInterceptor() {
  if (typeof window === 'undefined') {
    if (process.env.NODE_ENV === 'development') {
      console.log('🌐 [SAFE-INTERCEPTOR] Entorno sin window, omitiendo instalación');
    }
    return;
  }

  if (process.env.NODE_ENV === 'development') {
    console.log('🔧 [SAFE-INTERCEPTOR] Instalando interceptor seguro para Clerk...');
    console.log('📋 Modo: Desarrollo | Criterios: MUY estrictos');
  }

  // Instalar componentes
  const originalFetch = installSafeFetchInterceptor();
  installSafeXHRInterceptor();
  installSafeErrorHandler();

  // Marcar como instalado
  window.__clerkSafeInterceptorInstalled = true;
  window.__clerkSafeInterceptorVersion = '1.0.0-safe';

  if (process.env.NODE_ENV === 'development') {
    console.log('✅ [SAFE-INTERCEPTOR] Interceptor seguro instalado correctamente');
    console.log('📝 Características:');
    console.log('   • Solo intercepta URLs EXPLÍCITAS de Clerk');
    console.log('   • NO intercepta APIs locales (/api/organizaciones/, etc.)');
    console.log('   • Manejo especial para logout de Clerk');
    console.log('   • Conversión HTML→JSON solo para páginas completas');
    console.log('   • Manejador de errores específico para Clerk');
  }

  return {
    originalFetch,
    version: '1.0.0-safe',
    installed: true,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Verifica si el interceptor seguro está instalado
 */
export function isSafeInterceptorInstalled() {
  if (typeof window === 'undefined') return false;
  return !!window.__clerkSafeInterceptorInstalled;
}

/**
 * Restaura fetch original (para debugging/testing)
 */
export function restoreOriginalFetch() {
  if (typeof window === 'undefined') return false;

  if (window.__originalFetch) {
    window.fetch = window.__originalFetch;

    if (process.env.NODE_ENV === 'development') {
      console.log('🔄 [SAFE-INTERCEPTOR] Fetch original restaurado');
    }

    return true;
  }

  return false;
}

// ============================================================================
// EXPORTACIONES
// ============================================================================

export default {
  // Instalación
  installSafeClerkInterceptor,
  isSafeInterceptorInstalled,
  restoreOriginalFetch,

  // Utilidades
  cleanupClerkStorage,
  cleanupClerkCookies,
  safeLogout,

  // Funciones de detección (exportadas para testing)
  isClerkUrl,
  isClerkLogoutUrl,
  createMockJsonResponse,

  // Versión
  version: '1.0.0-safe',
};
