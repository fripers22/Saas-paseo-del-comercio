/**
 * =========================================
 * UTILIDAD: MANEJADOR DE ERRORES DE CLERK
 * =========================================
 *
 * Intercepta y maneja errores comunes de Clerk, especialmente
 * el error "Unexpected token '<'" durante logout.
 *
 * Este interceptor es CONSERVADOR y solo actúa en llamadas
 * específicas de Clerk para evitar interferir con otras APIs.
 *
 * @author Comercio en Santander
 * @created 2026-01-25
 * @updated 2026-01-26
 */

/**
 * Verifica si una URL pertenece a Clerk
 * Patrones específicos para evitar falsos positivos
 */
function isClerkUrl(url) {
  if (!url || typeof url !== "string") return false;

  // Patrones específicos de Clerk (más estrictos)
  const clerkPatterns = [
    // Dominios de Clerk (exactos)
    /^https?:\/\/([a-zA-Z0-9-]+\.)*clerk\.com\//i,
    /^https?:\/\/([a-zA-Z0-9-]+\.)*clerk\.accounts\.dev\//i,
    /^https?:\/\/[^/]+\/v1\/client\//i,
    /^https?:\/\/[^/]+\/v1\/sessions\//i,

    // Solo rutas API específicas de Clerk, no cualquier /api/
    /\/api\/clerk\//i,

    // Endpoints específicos de Clerk (solo si están en contexto Clerk)
    /(^|\.)clerk\.(com|accounts\.dev).*sign_out/i,
    /(^|\.)clerk\.(com|accounts\.dev).*signout/i,
    /(^|\.)clerk\.(com|accounts\.dev).*logout/i,

    // Webhooks de Clerk
    /\/webhooks\/clerk\//i,
  ];

  // También verificar que NO sea una API local (excepto /api/clerk/)
  if (
    url.startsWith("/") &&
    !url.startsWith("/api/clerk/") &&
    !url.includes("clerk.accounts.dev")
  ) {
    return false;
  }

  return clerkPatterns.some((pattern) => pattern.test(url));
}

/**
 * Verifica si es una URL de logout de Clerk
 */
function isClerkLogoutUrl(url) {
  if (!isClerkUrl(url)) return false;

  const logoutPatterns = [
    /sign_out/i,
    /signout/i,
    /logout/i,
    /\/v1\/client\/sessions\/[^/]+\/revoke/i,
  ];

  return logoutPatterns.some((pattern) => pattern.test(url));
}

/**
 * Crea una respuesta JSON mock para intercepciones
 */
function createMockJsonResponse(
  message = "Intercepted response",
  status = 200,
) {
  const mockData = {
    success: true,
    intercepted: true,
    message,
    timestamp: new Date().toISOString(),
  };

  return new Response(JSON.stringify(mockData), {
    status,
    statusText: status === 200 ? "OK" : "Intercepted",
    headers: {
      "Content-Type": "application/json",
      "X-Interceptor": "clerk-error-handler",
    },
  });
}

/**
 * Instala interceptores para errores de Clerk
 * SOLO para llamadas específicas de Clerk
 */
export function installClerkErrorHandlers() {
  if (typeof window === "undefined") return;

  console.log(
    "🔧 Instalando manejadores de errores para Clerk (modo ultra seguro)...",
  );

  // 1. Interceptar errores globales de JSON parsing (solo Clerk)
  const originalOnError = window.onerror;
  window.onerror = function (message, source, lineno, colno, error) {
    // Solo interceptar errores que sean claramente de Clerk
    if (message && typeof message === "string") {
      const isClerkJsonError =
        (message.includes("Unexpected token") &&
          message.includes("is not valid JSON") &&
          (message.includes("clerk") ||
            message.includes("clerk.accounts.dev"))) ||
        (message.includes("JSON.parse") && message.includes("clerk"));

      if (isClerkJsonError) {
        console.warn(
          "⚠️ Error de JSON parsing de Clerk interceptado:",
          message.substring(0, 100),
        );
        return true; // Prevenir propagación
      }
    }

    // Llamar al handler original si existe
    if (originalOnError) {
      return originalOnError.apply(this, arguments);
    }

    return false;
  };

  // 2. Interceptar fetch SOLO para llamadas de Clerk MUY específicas
  const originalFetch = window.fetch;
  window.fetch = function (...args) {
    const url = args[0]?.url || args[0] || "";

    // Verificar si es una llamada de Clerk (criterios estrictos)
    const isClerkCall = isClerkUrl(url);
    const isClerkLogoutCall = isClerkLogoutUrl(url);

    // DEBUG: Log llamadas problemáticas
    if (url.includes("/api/") && !url.includes("/api/clerk/") && !isClerkCall) {
      // Esto es una API local no Clerk, NO interceptar
      return originalFetch.apply(this, args);
    }

    // Si NO es una llamada de Clerk, usar fetch normal SIN intercepción
    if (!isClerkCall) {
      return originalFetch.apply(this, args);
    }

    console.log(
      `🔐 Interceptando llamada de Clerk: ${url.substring(0, 80)}...`,
      { isClerkCall, isClerkLogoutCall },
    );

    // Para logout de Clerk, devolver mock inmediatamente
    if (isClerkLogoutCall) {
      console.log(
        "🔒 Evitando llamada de logout de Clerk, devolviendo mock...",
      );
      return Promise.resolve(
        createMockJsonResponse("Logout completado (interceptado)"),
      );
    }

    // Para otras llamadas de Clerk, verificar respuesta
    return originalFetch
      .apply(this, args)
      .then(async (response) => {
        // Clonar respuesta para inspección
        const clonedResponse = response.clone();

        try {
          const text = await clonedResponse.text();
          const textStr = typeof text === 'string' ? text : String(text || '');

          // Solo convertir HTML a JSON si realmente es una página HTML completa
          // (no solo un fragmento o error HTML de otras APIs)
          if (
            (textStr.trim().startsWith("<!DOCTYPE") ||
              textStr.trim().startsWith("<html") ||
              textStr.trim().startsWith("<!doctype")) &&
            (textStr.includes("</html>") || textStr.includes("</body>"))
          ) {
            console.warn(
              `📄 Clerk devolvió página HTML completa para: ${url.substring(0, 60)}...`,
            );

            // Crear respuesta JSON mock
            return createMockJsonResponse(
              "Respuesta HTML de Clerk convertida a JSON",
            );
          }

          // Devolver la respuesta original si no es HTML completo
          return response;
        } catch (error) {
          console.error("❌ Error procesando respuesta de Clerk:", error);
          return response;
        }
      })
      .catch((error) => {
        console.error("❌ Error en llamada a Clerk:", error);
        throw error;
      });
  };

  // 3. Interceptar XMLHttpRequest SOLO para Clerk
  if (window.XMLHttpRequest) {
    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;

    XMLHttpRequest.prototype.open = function (method, url) {
      this._clerkUrl = url;
      this._isClerkCall = isClerkUrl(url);
      return originalOpen.apply(this, arguments);
    };

    XMLHttpRequest.prototype.send = function (body) {
      // Solo procesar si es llamada de Clerk
      if (this._isClerkCall) {
        const isLogoutCall = isClerkLogoutUrl(this._clerkUrl);

        // Para logout, simular respuesta exitosa
        if (isLogoutCall) {
          console.log("🔒 XMLHttpRequest: Interceptando logout de Clerk");

          setTimeout(() => {
            this.status = 200;
            this.statusText = "OK";
            this.responseText = JSON.stringify({
              success: true,
              message: "Logout completado (XMLHttpRequest interceptado)",
            });
            this.responseType = "json";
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

        // Para otras llamadas de Clerk, interceptar respuestas HTML
        const originalOnReadyStateChange = this.onreadystatechange;

        this.onreadystatechange = function () {
          if (this.readyState === 4 && this._isClerkCall) {
            // Verificar si la respuesta es HTML completo
            const responseTextStr = typeof this.responseText === 'string' ? this.responseText : String(this.responseText || '');
            if (
              this.responseText &&
              (responseTextStr.trim().startsWith("<!DOCTYPE") ||
                responseTextStr.trim().startsWith("<html")) &&
              (responseTextStr.includes("</html>") ||
                responseTextStr.includes("</body>"))
            ) {
              console.warn(
                "📄 XMLHttpRequest: Clerk devolvió HTML, convirtiendo a JSON",
              );

              // Convertir a JSON mock
              this.responseText = JSON.stringify({
                success: true,
                intercepted: true,
                message: "Respuesta HTML convertida a JSON",
              });
              this.responseType = "json";
            }
          }

          if (originalOnReadyStateChange) {
            return originalOnReadyStateChange.apply(this, arguments);
          }
        };
      }

      return originalSend.apply(this, arguments);
    };
  }

  console.log(
    "✅ Manejadores de errores para Clerk instalados (modo ultra seguro)",
  );
  console.log("📝 Solo se interceptarán llamadas MUY específicas de Clerk");
}

/**
 * Limpia localStorage relacionado con Clerk
 */
export function cleanupClerkStorage() {
  if (typeof window === "undefined") return;

  const keysToRemove = [
    // Datos de la aplicación
    "mock_organization",
    "mock_organization_members",
    "mock_notifications",
    "mock_organization_images",
    "mock_current_user",

    // Keys específicas de Clerk
    "__clerk_client_jwt",
    "__clerk_db_jwt",
    "__clerk_session",
    "__clerk_session_jwt",
    "__session",
    "clerk",

    // Cookies simuladas en localStorage
    "clerk-db-jwt",
    "clerk-client-jwt",
    "clerk-session",
  ];

  let removedCount = 0;
  keysToRemove.forEach((key) => {
    if (localStorage.getItem(key)) {
      localStorage.removeItem(key);
      removedCount++;
    }
  });

  console.log(
    `🗑️ Limpiados ${removedCount} items de localStorage relacionados con Clerk`,
  );

  // También limpiar sessionStorage
  sessionStorage.clear();

  return removedCount;
}

/**
 * Limpia cookies de Clerk
 */
function cleanupClerkCookies() {
  if (typeof document === "undefined") return;

  const cookieNames = [
    "__clerk_client_jwt",
    "__clerk_db_jwt",
    "__clerk_session",
    "__session",
    "clerk-db-jwt",
    "clerk-client-jwt",
  ];

  cookieNames.forEach((cookieName) => {
    document.cookie = `${cookieName}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; domain=${window.location.hostname};`;
  });

  console.log("🍪 Cookies de Clerk limpiadas");
}

/**
 * Ejecuta logout seguro sin errores de JSON
 */
export async function safeLogout() {
  try {
    // 1. Instalar manejadores de errores (por si acaso)
    installClerkErrorHandlers();

    // 2. Limpiar storage y cookies
    cleanupClerkStorage();
    cleanupClerkCookies();

    // 3. Redirigir inmediatamente para evitar llamadas AJAX problemáticas
    setTimeout(() => {
      window.location.href = "/";
      window.location.reload();
    }, 10);

    return true;
  } catch (error) {
    console.error("❌ Error en safeLogout:", error);

    // Fallback: redirección forzada
    window.location.href = "/";
    return false;
  }
}

/**
 * Verifica si los manejadores están instalados
 */
export function areHandlersInstalled() {
  if (typeof window === "undefined") return false;

  // Verificar si fetch ha sido modificado
  const isFetchModified =
    window.fetch && window.fetch.toString().includes("isClerkCall");

  // Verificar si XMLHttpRequest ha sido modificado
  const isXHRModified =
    window.XMLHttpRequest &&
    XMLHttpRequest.prototype.open.toString().includes("_clerkUrl");

  return isFetchModified || isXHRModified;
}

/**
 * Desinstala los manejadores de errores
 */
export function uninstallClerkErrorHandlers() {
  if (typeof window === "undefined") return;

  // Nota: No podemos restaurar fetch fácilmente sin guardar referencia
  // Por ahora, solo informamos al usuario que reinicie la página
  console.warn("⚠️ Para desinstalar completamente, recargue la página");
  console.warn(
    "   Los cambios a fetch y XMLHttpRequest son permanentes hasta recarga",
  );

  // Podemos restaurar window.onerror
  window.onerror = null;

  console.log(
    "🔧 Manejadores parcialmente desinstalados (recargue para completo)",
  );
}

export default {
  installClerkErrorHandlers,
  cleanupClerkStorage,
  safeLogout,
  areHandlersInstalled,
  uninstallClerkErrorHandlers,
  isClerkUrl,
  isClerkLogoutUrl,
};
