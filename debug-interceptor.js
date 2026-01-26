/**
 * =========================================
 * SCRIPT DE DIAGNÓSTICO: INTERCEPTOR DE FETCH
 * =========================================
 *
 * Este script diagnostica problemas con el interceptor de fetch
 * que está causando errores de JSON parsing en respuestas 404.
 *
 * USO:
 * 1. Abrir consola del navegador (F12)
 * 2. Pegar y ejecutar este script
 * 3. Verificar las llamadas interceptadas
 *
 * @author Comercio en Santander
 * @created 2026-01-25
 */

class FetchInterceptorDiagnostic {
  constructor() {
    this.interceptedCalls = [];
    this.isEnabled = true;
    this.originalFetch = null;

    // Configuración
    this.config = {
      logAllCalls: true,
      logClerkCallsOnly: false,
      logNonClerkCalls: true,
      logResponseDetails: true,
      autoDisableOnError: false
    };

    console.log('🔍 DIAGNÓSTICO DE INTERCEPTOR DE FETCH INICIADO');
    console.log('📊 Configuración:', this.config);
  }

  /**
   * Inicia el diagnóstico instalando un interceptor de diagnóstico
   */
  startDiagnostic() {
    if (this.originalFetch) {
      console.warn('⚠️ El diagnóstico ya está iniciado');
      return;
    }

    // Guardar el fetch original
    this.originalFetch = window.fetch;

    // Instalar interceptor de diagnóstico
    window.fetch = this.createDiagnosticInterceptor();

    console.log('✅ Interceptor de diagnóstico instalado');
    console.log('📝 Monitorizando todas las llamadas fetch...');
  }

  /**
   * Crea el interceptor de diagnóstico
   */
  createDiagnosticInterceptor() {
    const self = this;

    return function(...args) {
      const url = args[0]?.url || args[0] || '';
      const method = args[1]?.method || 'GET';
      const timestamp = new Date().toISOString();
      const callId = Date.now() + Math.random().toString(36).substr(2, 9);

      // Determinar si es llamada de Clerk
      const isClerkCall = self.isClerkUrl(url);
      const isLogoutCall = self.isClerkLogoutUrl(url);

      // Registrar llamada
      const callInfo = {
        id: callId,
        timestamp,
        url,
        method,
        isClerkCall,
        isLogoutCall,
        status: 'pending',
        intercepted: false,
        responseType: null,
        error: null
      };

      self.interceptedCalls.push(callInfo);

      // Log según configuración
      if ((self.config.logAllCalls) ||
          (self.config.logClerkCallsOnly && isClerkCall) ||
          (self.config.logNonClerkCalls && !isClerkCall)) {

        console.group(`🌐 Fetch [${callId}]`);
        console.log(`📤 URL: ${url}`);
        console.log(`⚡ Método: ${method}`);
        console.log(`🏷️  Es Clerk: ${isClerkCall ? '✅' : '❌'}`);
        console.log(`🚪 Es Logout: ${isLogoutCall ? '✅' : '❌'}`);
        console.log(`⏰ Timestamp: ${timestamp}`);
        console.groupEnd();
      }

      // Ejecutar fetch original
      return self.originalFetch.apply(this, args)
        .then(async (response) => {
          callInfo.status = 'completed';
          callInfo.statusCode = response.status;
          callInfo.statusText = response.statusText;

          // Clonar respuesta para inspección sin afectar el flujo
          const clonedResponse = response.clone();

          try {
            // Intentar obtener texto para determinar tipo
            const text = await clonedResponse.text();

            // Determinar tipo de respuesta
            if (text.trim().startsWith('<!DOCTYPE') ||
                text.trim().startsWith('<html') ||
                text.trim().startsWith('<!doctype')) {
              callInfo.responseType = 'html';

              // Verificar si es una página de error
              if (response.status >= 400) {
                callInfo.isErrorPage = true;

                if (self.config.autoDisableOnError && !isClerkCall) {
                  console.warn(`⚠️ [${callId}] Respuesta HTML de error (${response.status}) para URL no Clerk`);
                  console.warn(`   Considerar excluir esta URL del interceptor`);
                }
              }
            } else {
              // Intentar parsear como JSON
              try {
                JSON.parse(text);
                callInfo.responseType = 'json';
              } catch (e) {
                callInfo.responseType = 'text/other';
              }
            }

            callInfo.responsePreview = text.substring(0, 200) + (text.length > 200 ? '...' : '');

          } catch (error) {
            callInfo.responseType = 'unknown';
            callInfo.error = error.message;
          }

          // Log de respuesta según configuración
          if (self.config.logResponseDetails) {
            console.group(`📥 Respuesta [${callId}]`);
            console.log(`📊 Status: ${response.status} ${response.statusText}`);
            console.log(`📄 Tipo: ${callInfo.responseType}`);
            console.log(`🔗 URL: ${url}`);

            if (callInfo.responseType === 'html' && response.status >= 400) {
              console.warn(`🚨 ATENCIÓN: Respuesta HTML de error para API`);
              console.warn(`   Esto puede causar "Unexpected token '<'" error`);
            }

            if (callInfo.responsePreview) {
              console.log(`👀 Vista previa: ${callInfo.responsePreview}`);
            }

            console.groupEnd();
          }

          return response;
        })
        .catch((error) => {
          callInfo.status = 'failed';
          callInfo.error = error.message;

          console.error(`❌ Error [${callId}]:`, error);
          console.error(`   URL: ${url}`);

          throw error;
        });
    };
  }

  /**
   * Determina si una URL es de Clerk
   */
  isClerkUrl(url) {
    if (!url) return false;

    const clerkPatterns = [
      /clerk\.com/i,
      /clerk\.accounts\.dev/i,
      /\/api\/clerk/i,
      /\/v1\/client/i,
      /\/v1\/sessions/i,
      /sign_out/i,
      /logout/i
    ];

    return clerkPatterns.some(pattern => pattern.test(url));
  }

  /**
   * Determina si es una URL de logout de Clerk
   */
  isClerkLogoutUrl(url) {
    if (!url) return false;

    const logoutPatterns = [
      /sign_out/i,
      /logout/i,
      /\/v1\/client\/sessions/i
    ];

    return this.isClerkUrl(url) && logoutPatterns.some(pattern => pattern.test(url));
  }

  /**
   * Detiene el diagnóstico y restaura fetch original
   */
  stopDiagnostic() {
    if (!this.originalFetch) {
      console.warn('⚠️ El diagnóstico no está iniciado');
      return;
    }

    window.fetch = this.originalFetch;
    this.originalFetch = null;

    console.log('✅ Interceptor de diagnóstico detenido');
    console.log('🔄 Fetch original restaurado');
  }

  /**
   * Genera reporte de diagnóstico
   */
  generateReport() {
    console.group('📊 REPORTE DE DIAGNÓSTICO');
    console.log(`📈 Total llamadas: ${this.interceptedCalls.length}`);

    const clerkCalls = this.interceptedCalls.filter(call => call.isClerkCall);
    const nonClerkCalls = this.interceptedCalls.filter(call => !call.isClerkCall);
    const errorCalls = this.interceptedCalls.filter(call => call.statusCode >= 400);
    const htmlCalls = this.interceptedCalls.filter(call => call.responseType === 'html');
    const htmlErrorCalls = this.interceptedCalls.filter(call =>
      call.responseType === 'html' && call.statusCode >= 400
    );

    console.log(`🔐 Llamadas Clerk: ${clerkCalls.length}`);
    console.log(`🌐 Llamadas no Clerk: ${nonClerkCalls.length}`);
    console.log(`❌ Llamadas con error (>=400): ${errorCalls.length}`);
    console.log(`📄 Respuestas HTML: ${htmlCalls.length}`);
    console.log(`🚨 Respuestas HTML de error: ${htmlErrorCalls.length}`);

    // Mostrar problemas potenciales
    if (htmlErrorCalls.length > 0) {
      console.group('🚨 PROBLEMAS IDENTIFICADOS:');
      htmlErrorCalls.forEach(call => {
        console.log(`\n📌 ID: ${call.id}`);
        console.log(`   URL: ${call.url}`);
        console.log(`   Status: ${call.statusCode} ${call.statusText}`);
        console.log(`   Tipo: ${call.responseType}`);

        if (call.responsePreview) {
          console.log(`   Vista previa: ${call.responsePreview.substring(0, 100)}...`);
        }

        console.log(`   ⚠️  Esta llamada está devolviendo HTML en lugar de JSON`);
        console.log(`   🛠️  SOLUCIÓN: Excluir esta URL del interceptor de Clerk`);
      });
      console.groupEnd();
    }

    // Mostrar URLs problemáticas
    const problematicUrls = [...new Set(htmlErrorCalls.map(call => call.url))];
    if (problematicUrls.length > 0) {
      console.group('🔗 URLs PROBLEMÁTICAS (deben excluirse):');
      problematicUrls.forEach(url => {
        console.log(`   ${url}`);
      });
      console.groupEnd();
    }

    console.groupEnd();

    return {
      totalCalls: this.interceptedCalls.length,
      clerkCalls: clerkCalls.length,
      nonClerkCalls: nonClerkCalls.length,
      errorCalls: errorCalls.length,
      htmlCalls: htmlCalls.length,
      htmlErrorCalls: htmlErrorCalls.length,
      problematicUrls
    };
  }

  /**
   * Limpia el historial de llamadas
   */
  clearHistory() {
    this.interceptedCalls = [];
    console.log('🗑️ Historial de llamadas limpiado');
  }

  /**
   * Crea un interceptor seguro (solo para Clerk)
   */
  createSafeInterceptor() {
    console.log('🛡️ Creando interceptor seguro (solo Clerk)...');

    const safeInterceptor = function(...args) {
      const url = args[0]?.url || args[0] || '';
      const isClerkCall = url.includes('clerk') ||
                         url.includes('/api/clerk') ||
                         url.includes('/v1/client');

      // SOLO interceptar llamadas de Clerk
      if (isClerkCall) {
        console.log(`🔐 [SAFE] Interceptando llamada de Clerk: ${url}`);

        return window.fetch.apply(this, args)
          .then(response => {
            // Solo procesar respuestas de Clerk
            return response.clone().text().then(text => {
              if (text.trim().startsWith('<!DOCTYPE') ||
                  text.trim().startsWith('<html')) {
                console.warn(`📄 [SAFE] Clerk devolvió HTML, convirtiendo a JSON mock`);

                const mockResponse = {
                  success: true,
                  redirected: true,
                  message: 'Respuesta HTML interceptada (modo seguro)'
                };

                return new Response(JSON.stringify(mockResponse), {
                  status: 200,
                  headers: { 'Content-Type': 'application/json' }
                });
              }
              return response;
            });
          });
      }

      // Para llamadas no Clerk, usar fetch normal SIN intercepción
      return window.fetch.apply(this, args);
    };

    return safeInterceptor;
  }

  /**
   * Instala interceptor seguro
   */
  installSafeInterceptor() {
    if (this.originalFetch) {
      this.stopDiagnostic();
    }

    this.originalFetch = window.fetch;
    window.fetch = this.createSafeInterceptor();

    console.log('✅ Interceptor seguro instalado');
    console.log('📋 Solo interceptará llamadas de Clerk');
  }
}

/**
 * Función para ejecutar diagnóstico automático
 */
function runDiagnostic() {
  console.clear();
  console.log('🚀 INICIANDO DIAGNÓSTICO COMPLETO DE INTERCEPTOR');
  console.log('='.repeat(60));

  const diagnostic = new FetchInterceptorDiagnostic();

  // Iniciar diagnóstico
  diagnostic.startDiagnostic();

  // Crear funciones globales para control
  window.__fetchDiagnostic = diagnostic;

  console.log('\n📋 COMANDOS DISPONIBLES:');
  console.log('   window.__fetchDiagnostic.generateReport() - Generar reporte');
  console.log('   window.__fetchDiagnostic.stopDiagnostic() - Detener diagnóstico');
  console.log('   window.__fetchDiagnostic.clearHistory() - Limpiar historial');
  console.log('   window.__fetchDiagnostic.installSafeInterceptor() - Instalar interceptor seguro');
  console.log('\n🔍 Realice algunas acciones en la aplicación...');
  console.log('   - Navegue por la página');
  console.log('   - Intente iniciar sesión/cerrar sesión');
  console.log('   - Luego ejecute generateReport()');

  return diagnostic;
}

// Ejecutar automáticamente si se desea
console.log(`
💡 PARA USAR EL DIAGNÓSTICO:
   1. Ejecute: runDiagnostic()
   2. Use la aplicación normalmente
   3. Ejecute: window.__fetchDiagnostic.generateReport()

📌 PROBLEMA IDENTIFICADO:
   El interceptor actual está interceptando TODAS las llamadas fetch,
   incluyendo APIs que devuelven HTML en errores 404.

   Esto causa el error: "Unexpected token '<'" cuando se espera JSON.

🛠️ SOLUCIÓN PROPUESTA:
   El interceptor debe filtrar SOLO llamadas de Clerk, no todas las APIs.
`);

// Hacer la función disponible globalmente
window.runFetchDiagnostic = runDiagnostic;
window.FetchInterceptorDiagnostic = FetchInterceptorDiagnostic;

console.log('✅ Script de diagnóstico cargado');
console.log('📢 Ejecute: runFetchDiagnostic() para comenzar');
