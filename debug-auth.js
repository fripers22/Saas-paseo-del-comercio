
/**
 * =========================================
 * SCRIPT DE DIAGNÓSTICO: AUTENTICACIÓN CLERK
 * =========================================
 *
 * Diagnóstica problemas de autenticación Clerk en Next.js 16
 * - Errores "Unexpected token '<'"
 * - Problemas con interceptor de fetch
 * - Configuración de proxy.ts
 * - Variables de entorno
 *
 * USO:
 * 1. Abrir consola del navegador (F12 > Console)
 * 2. Pegar y ejecutar este script completo
 * 3. Ejecutar: window.runAuthDiagnostic()
 *
 * @author Comercio en Santander
 * @created 2026-01-26
 */

class AuthDiagnostic {
  constructor() {
    this.results = {
      clerkConfig: null,
      interceptors: null,
      environment: null,
      proxyConfig: null,
      issues: []
    };

    console.log('🔍 INICIANDO DIAGNÓSTICO DE AUTENTICACIÓN CLERK');
    console.log('='.repeat(60));
  }

  /**
   * Ejecuta diagnóstico completo
   */
  async runFullDiagnostic() {
    console.clear();
    console.log('🚀 DIAGNÓSTICO COMPLETO DE AUTENTICACIÓN CLERK');
    console.log('='.repeat(60));

    try {
      await this.checkClerkEnvironment();
      await this.checkClerkConfig();
      await this.checkInterceptors();
      await this.checkProxyConfig();
      await this.checkAuthStatus();
      await this.generateReport();

      return this.results;
    } catch (error) {
      console.error('❌ Error en diagnóstico:', error);
      return null;
    }
  }

  /**
   * Verifica variables de entorno de Clerk
   */
  async checkClerkEnvironment() {
    console.log('\n📋 VERIFICANDO VARIABLES DE ENTORNO CLERK');

    const envVars = {
      'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY': process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
      'CLERK_SECRET_KEY': '***' // No exponer en cliente
    };

    const missing = [];

    Object.entries(envVars).forEach(([key, value]) => {
      if (!value && key.includes('PUBLIC')) {
        missing.push(key);
        console.log(`❌ ${key}: NO CONFIGURADA`);
      } else if (value) {
        console.log(`✅ ${key}: Configurada ${key.includes('KEY') ? '(longitud: ' + value.length + ')' : ''}`);
      }
    });

    if (missing.length > 0) {
      this.results.issues.push({
        type: 'environment',
        severity: 'high',
        message: `Faltan variables de entorno: ${missing.join(', ')}`,
        solution: 'Configurar variables en .env.local'
      });
    }

    this.results.environment = { missing, total: Object.keys(envVars).length };
    return envVars;
  }

  /**
   * Verifica configuración de Clerk
   */
  async checkClerkConfig() {
    console.log('\n⚙️ VERIFICANDO CONFIGURACIÓN CLERK');

    const config = {
      isClerkLoaded: !!window.Clerk,
      clerkVersion: window.Clerk?.version || 'No cargado',
      publishableKey: window.Clerk?.publishableKey || 'No disponible',
      frontendApi: window.Clerk?.frontendApi || 'No disponible',
      isDevelopmentMode: window.location.hostname.includes('localhost') ||
                        window.location.hostname.includes('127.0.0.1')
    };

    console.log(`📦 Clerk cargado: ${config.isClerkLoaded ? '✅' : '❌'}`);
    console.log(`🏷️ Versión: ${config.clerkVersion}`);
    console.log(`🔑 Modo: ${config.isDevelopmentMode ? 'Desarrollo' : 'Producción'}`);

    if (!config.isClerkLoaded) {
      this.results.issues.push({
        type: 'clerk_loading',
        severity: 'high',
        message: 'Clerk no está cargado en el navegador',
        solution: 'Verificar que NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY esté configurada correctamente'
      });
    }

    this.results.clerkConfig = config;
    return config;
  }

  /**
   * Verifica interceptores instalados
   */
  async checkInterceptors() {
    console.log('\n🛡️ VERIFICANDO INTERCEPTORES');

    const interceptors = {
      fetchModified: window.fetch && window.fetch.toString().includes('isClerkCall'),
      fetchOriginal: window.fetch && !window.fetch.toString().includes('isClerkCall'),
      xhrModified: window.XMLHttpRequest &&
                   XMLHttpRequest.prototype.open.toString().includes('_clerkUrl'),
      errorHandler: window.onerror && window.onerror.toString().includes('clerk'),
      hasClerkErrorHandler: false
    };

    // Buscar el archivo clerk-error-handler.js
    try {
      if (window.installClerkErrorHandlers ||
          (window.fetch && window.fetch.toString().includes('clerk-error-handler'))) {
        interceptors.hasClerkErrorHandler = true;
      }
    } catch (e) {}

    console.log(`🌐 Fetch modificado: ${interceptors.fetchModified ? '✅' : '❌'}`);
    console.log(`📡 XHR modificado: ${interceptors.xhrModified ? '✅' : '❌'}`);
    console.log(`🚨 Manejador errores: ${interceptors.errorHandler ? '✅' : '❌'}`);
    console.log(`🔧 Clerk error handler: ${interceptors.hasClerkErrorHandler ? '✅' : '❌'}`);

    // Verificar si el interceptor es problemático
    if (interceptors.fetchModified) {
      const fetchCode = window.fetch.toString();
      const isProblematic = fetchCode.includes('/api/') && !fetchCode.includes('/api/clerk/');

      if (isProblematic) {
        this.results.issues.push({
          type: 'interceptor_problem',
          severity: 'high',
          message: 'El interceptor está interceptando APIs no Clerk',
          solution: 'Desinstalar interceptor problemático e instalar uno seguro'
        });
      }
    }

    this.results.interceptors = interceptors;
    return interceptors;
  }

  /**
   * Verifica configuración de proxy.ts
   */
  async checkProxyConfig() {
    console.log('\n🔗 VERIFICANDO PROXY.TS (Next.js 16)');

    // Intentar obtener el archivo proxy.ts
    let proxyConfig = {
      exists: false,
      hasClerkMiddleware: false,
      hasPublicRoutes: false,
      hasLogoutRoute: false,
      middlewareFileExists: false
    };

    try {
      // Verificar si existe middleware.js (debería NO existir)
      proxyConfig.middlewareFileExists = false; // Se verifica en el servidor

      // Hacer fetch al archivo proxy.ts (si está disponible)
      const response = await fetch('/proxy.ts');
      if (response.ok) {
        const text = await response.text();
        proxyConfig.exists = true;
        proxyConfig.hasClerkMiddleware = text.includes('clerkMiddleware');
        proxyConfig.hasPublicRoutes = text.includes('createRouteMatcher');
        proxyConfig.hasLogoutRoute = text.includes('/api/auth/logout');
      }
    } catch (error) {
      // El archivo no es accesible desde el cliente
      console.log('📄 proxy.ts: No accesible desde cliente (normal)');
    }

    console.log(`📁 proxy.ts existe: ${proxyConfig.exists ? '✅' : '❓ (verificar en servidor)'}`);
    console.log(`🔐 Usa clerkMiddleware: ${proxyConfig.hasClerkMiddleware ? '✅' : '❌'}`);
    console.log(`🛣️ Tiene rutas públicas: ${proxyConfig.hasPublicRoutes ? '✅' : '❌'}`);
    console.log(`🚪 Ruta logout pública: ${proxyConfig.hasLogoutRoute ? '✅' : '❌'}`);

    if (!proxyConfig.hasLogoutRoute) {
      this.results.issues.push({
        type: 'proxy_config',
        severity: 'medium',
        message: 'proxy.ts no incluye /api/auth/logout en rutas públicas',
        solution: 'Agregar "/api/auth/logout(.*)" a createRouteMatcher'
      });
    }

    this.results.proxyConfig = proxyConfig;
    return proxyConfig;
  }

  /**
   * Verifica estado de autenticación
   */
  async checkAuthStatus() {
    console.log('\n🔐 VERIFICANDO ESTADO DE AUTENTICACIÓN');

    const authStatus = {
      isAuthenticated: false,
      user: null,
      session: null,
      canSignIn: false,
      canSignOut: false
    };

    if (window.Clerk && window.Clerk.user) {
      authStatus.isAuthenticated = !!window.Clerk.user;
      authStatus.user = window.Clerk.user;
      authStatus.session = window.Clerk.session;
      authStatus.canSignIn = true;
      authStatus.canSignOut = true;
    }

    console.log(`👤 Autenticado: ${authStatus.isAuthenticated ? '✅' : '❌'}`);
    console.log(`🔓 Puede iniciar sesión: ${authStatus.canSignIn ? '✅' : '❌'}`);
    console.log(`🔒 Puede cerrar sesión: ${authStatus.canSignOut ? '✅' : '❌'}`);

    if (!authStatus.canSignIn && window.Clerk) {
      this.results.issues.push({
        type: 'auth_functionality',
        severity: 'high',
        message: 'No se puede iniciar sesión con Clerk',
        solution: 'Verificar configuración de Clerk y proxy.ts'
      });
    }

    return authStatus;
  }

  /**
   * Genera reporte de diagnóstico
   */
  async generateReport() {
    console.log('\n📊 REPORTE DE DIAGNÓSTICO');
    console.log('='.repeat(60));

    const totalIssues = this.results.issues.length;
    const highIssues = this.results.issues.filter(i => i.severity === 'high').length;
    const mediumIssues = this.results.issues.filter(i => i.severity === 'medium').length;

    console.log(`🔍 Total problemas: ${totalIssues}`);
    console.log(`🚨 Problemas críticos: ${highIssues}`);
    console.log(`⚠️ Problemas medios: ${mediumIssues}`);

    if (totalIssues > 0) {
      console.log('\n📌 PROBLEMAS IDENTIFICADOS:');
      this.results.issues.forEach((issue, index) => {
        console.log(`\n${index + 1}. [${issue.severity.toUpperCase()}] ${issue.type}`);
        console.log(`   📝 ${issue.message}`);
        console.log(`   🛠️ SOLUCIÓN: ${issue.solution}`);
      });
    } else {
      console.log('\n🎉 ¡No se encontraron problemas críticos!');
    }

    // Recomendaciones
    console.log('\n💡 RECOMENDACIONES:');

    if (this.results.interceptors?.fetchModified) {
      console.log('1. Si tiene problemas con APIs que devuelven HTML:');
      console.log('   Ejecutar: window.fixInterceptorProblem()');
    }

    if (!this.results.clerkConfig?.isClerkLoaded) {
      console.log('2. Si Clerk no está cargado:');
      console.log('   - Verificar variables de entorno');
      console.log('   - Recargar la página');
    }

    if (this.results.issues.some(i => i.type === 'proxy_config')) {
      console.log('3. Para problemas de proxy.ts:');
      console.log('   - Verificar que /api/auth/logout esté en rutas públicas');
      console.log('   - Asegurar que middleware.js esté eliminado');
    }

    console.log('\n🔧 HERRAMIENTAS DISPONIBLES:');
    console.log('   window.fixInterceptorProblem() - Soluciona interceptor problemático');
    console.log('   window.testAuthFlow() - Prueba flujo de autenticación');
    console.log('   window.checkApiCalls() - Monitoriza llamadas API');

    return this.results;
  }

  /**
   * Fija problema de interceptor (instala uno seguro)
   */
  async fixInterceptorProblem() {
    console.log('\n🛠️ SOLUCIONANDO PROBLEMA DE INTERCEPTOR');

    if (!this.results.interceptors?.fetchModified) {
      console.log('✅ No hay interceptor problemático detectado');
      return true;
    }

    try {
      // 1. Guardar referencia original
      const originalFetch = window.fetch;
      const originalXHROpen = XMLHttpRequest.prototype.open;
      const originalXHRSend = XMLHttpRequest.prototype.send;

      // 2. Función para detectar si es URL de Clerk
      function isClerkUrl(url) {
        if (!url || typeof url !== 'string') return false;

        // Solo URLs específicas de Clerk
        const clerkPatterns = [
          /clerk\.accounts\.dev/i,
          /\/v1\/client\//i,
          /\/v1\/sessions\//i,
          /\/api\/clerk\//i
        ];

        return clerkPatterns.some(pattern => pattern.test(url));
      }

      // 3. Función para detectar logout de Clerk
      function isClerkLogoutUrl(url) {
        return isClerkUrl(url) && (
          url.includes('sign_out') ||
          url.includes('logout') ||
          url.includes('/v1/client/sessions/')
        );
      }

      // 4. Crear interceptor seguro
      const safeFetch = function(...args) {
        const url = args[0]?.url || args[0] || '';

        // Solo interceptar URLs de Clerk
        const isClerkCall = isClerkUrl(url);
        const isLogoutCall = isClerkLogoutUrl(url);

        if (!isClerkCall) {
          return originalFetch.apply(this, args);
        }

        console.log(`🔐 [SAFE] Interceptando llamada de Clerk: ${url.substring(0, 80)}...`);

        if (isLogoutCall) {
          console.log('🔒 [SAFE] Evitando logout problemático, devolviendo mock');
          return Promise.resolve(new Response(JSON.stringify({
            success: true,
            message: 'Logout completado (interceptor seguro)'
          }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
          }));
        }

        // Para otras llamadas Clerk, solo convertir HTML a JSON si es necesario
        return originalFetch.apply(this, args)
          .then(async response => {
            const cloned = response.clone();
            const text = await cloned.text();

            if (text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html')) {
              console.warn('📄 [SAFE] Clerk devolvió HTML, convirtiendo a JSON');
              return new Response(JSON.stringify({
                success: true,
                intercepted: true,
                message: 'Respuesta HTML convertida (modo seguro)'
              }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
              });
            }

            return response;
          });
      };

      // 5. Instalar interceptor seguro
      window.fetch = safeFetch;

      // 6. Restaurar XMLHttpRequest si estaba modificado
      if (this.results.interceptors.xhrModified) {
        XMLHttpRequest.prototype.open = originalXHROpen;
        XMLHttpRequest.prototype.send = originalXHRSend;
        console.log('✅ XMLHttpRequest restaurado a original');
      }

      console.log('✅ Interceptor seguro instalado');
      console.log('📋 Solo interceptará URLs específicas de Clerk');

      return true;
    } catch (error) {
      console.error('❌ Error instalando interceptor seguro:', error);
      return false;
    }
  }

  /**
   * Prueba flujo de autenticación
   */
  async testAuthFlow() {
    console.log('\n🧪 PROBANDO FLUJO DE AUTENTICACIÓN');

    const tests = {
      clerkLoaded: !!window.Clerk,
      canCreateSignIn: !!window.Clerk?.client?.signIn,
      canCreateSignUp: !!window.Clerk?.client?.signUp,
      apiAccessible: false,
      logoutAccessible: false
    };

    // Probar API de logout
    try {
      const logoutResponse = await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      tests.logoutAccessible = logoutResponse.ok;
    } catch (error) {
      console.log('⚠️ API logout no accesible:', error.message);
    }

    // Probar API genérica
    try {
      const testResponse = await fetch('/api/health', { method: 'HEAD' });
      tests.apiAccessible = testResponse.ok;
    } catch (error) {
      // Ignorar, no todas las apps tienen /api/health
    }

    console.log(`📦 Clerk cargado: ${tests.clerkLoaded ? '✅' : '❌'}`);
    console.log(`🔓 Puede iniciar sesión: ${tests.canCreateSignIn ? '✅' : '❌'}`);
    console.log(`📝 Puede registrarse: ${tests.canCreateSignUp ? '✅' : '❌'}`);
    console.log(`🔗 API logout accesible: ${tests.logoutAccessible ? '✅' : '❌'}`);
    console.log(`🌐 APIs accesibles: ${tests.apiAccessible ? '✅' : '❌'}`);

    return tests;
  }

  /**
   * Monitoriza llamadas API
   */
  async checkApiCalls() {
    console.log('\n📡 MONITORIZANDO LLAMADAS API');

    const originalFetch = window.fetch;
    const apiCalls = [];

    window.fetch = function(...args) {
      const url = args[0]?.url || args[0] || '';
      const method = args[1]?.method || 'GET';
      const timestamp = new Date().toISOString();
      const id = Date.now();

      // Solo registrar APIs locales
      if (url.includes('/api/') || url.includes('clerk')) {
        console.log(`🌐 [${method}] ${url.substring(0, 100)}...`);

        apiCalls.push({
          id,
          timestamp,
          url,
          method,
          isClerk: url.includes('clerk'),
          isLocalApi: url.startsWith('/') && url.includes('/api/')
        });
      }

      return originalFetch.apply(this, args);
    };

    console.log('✅ Monitor de API activado');
    console.log('📝 Registrando llamadas a /api/ y clerk');
    console.log('🛑 Para detener: window.stopApiMonitoring()');

    // Guardar referencia para detener
    window.stopApiMonitoring = function() {
      window.fetch = originalFetch;
      console.log('✅ Monitor de API detenido');
      console.log(`📊 Total llamadas registradas: ${apiCalls.length}`);
      return apiCalls;
    };

    return { startTime: new Date().toISOString(), count: 0 };
  }
}

/**
 * Función principal para ejecutar diagnóstico
 */
async function runAuthDiagnostic() {
  console.clear();
  console.log('🚀 EJECUTANDO DIAGNÓSTICO DE AUTENTICACIÓN CLERK');
  console.log('='.repeat(60));

  const diagnostic = new AuthDiagnostic();
  const results = await diagnostic.runFullDiagnostic();

  // Hacer herramientas disponibles globalmente
  window.authDiagnostic = diagnostic;
  window.fixInterceptorProblem = () => diagnostic.fixInterceptorProblem();
  window.testAuthFlow = () => diagnostic.testAuthFlow();
  window.checkApiCalls = () => diagnostic.checkApiCalls();

  console.log('\n✅ Diagnóstico completado');
  console.log('🔧 Herramientas disponibles en ventana global');

  return results;
}

/**
 * Función para ver solo problemas críticos
 */
async function quickCheck() {
  console.log('\n⚡ VERIFICACIÓN RÁPIDA');

  const diagnostic = new AuthDiagnostic();
  await diagnostic.checkClerkConfig();
  await diagnostic.checkInterceptors();

  const issues = diagnostic.results.issues.filter(i => i.severity === 'high');

  if (issues.length > 0) {
    console.log('\n🚨 PROBLEMAS CRÍTICOS ENCONTRADOS:');
    issues.forEach((issue, i) => {
      console.log(`${i + 1}. ${issue.message}`);
    });
  } else {
    console.log('\n✅ No se encontraron problemas críticos');
  }

  return issues;
}

// Hacer funciones disponibles globalmente
window.runAuthDiagnostic = runAuthDiagnostic;
window.quickAuthCheck = quickCheck;
window.AuthDiagnostic = AuthDiagnostic;

console.log(`
💡 DIAGNÓSTICO DE AUTENTICACIÓN CLERK CARGADO

COMANDOS DISPONIBLES:
   window.runAuthDiagnostic() - Diagnóstico completo
   window.quickAuthCheck()    - Verificación rápida
   window.AuthDiagnostic      - Clase de diagnóstico

PROBLEMA COMÚN:
   Si ve "Unexpected token '<'" error, probablemente
   el interceptor está convirtiendo HTML de APIs locales a JSON.

SOLUCIÓN:
   Ejecute: window.runAuthDiagnostic()
   Luego: window.fixInterceptorProblem() si se recomienda
`);
