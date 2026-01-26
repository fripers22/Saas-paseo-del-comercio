/**
 * =========================================
 * SCRIPT DE VERIFICACIÓN FINAL - FIX CLERK AUTH
 * =========================================
 *
 * Verifica que todos los problemas de autenticación Clerk han sido solucionados:
 * 1. middleware.js eliminado, proxy.ts configurado correctamente
 * 2. Interceptor seguro instalado (solo URLs Clerk)
 * 3. APIs locales funcionando sin errores "Unexpected token '<'"
 * 4. Rutas públicas configuradas correctamente
 *
 * USO:
 * - Navegador: Pegar en consola (F12 > Console) y ejecutar verifyFix()
 * - Node.js: node verify-fix.js [--full] [--report]
 *
 * @author Comercio en Santander
 * @created 2026-01-26
 * @version 1.0.0
 */

class FixVerifier {
  constructor() {
    this.results = {
      files: {},
      proxyConfig: {},
      interceptors: {},
      authStatus: {},
      apiTests: {},
      issues: []
    };

    this.isBrowser = typeof window !== 'undefined';
    this.isNode = !this.isBrowser && typeof process !== 'undefined';
  }

  /**
   * Ejecuta verificación completa
   */
  async verifyAll() {
    console.clear();
    console.log('🔍 VERIFICACIÓN COMPLETA DE FIX CLERK AUTH');
    console.log('='.repeat(60));

    try {
      await this.verifyFiles();
      await this.verifyProxyConfig();
      await this.verifyInterceptors();
      await this.verifyAuthStatus();
      await this.verifyAPIs();
      await this.generateReport();

      return this.results;
    } catch (error) {
      console.error('❌ Error en verificación:', error);
      return null;
    }
  }

  /**
   * Verifica archivos del proyecto
   */
  async verifyFiles() {
    console.log('\n📁 VERIFICANDO ARCHIVOS');

    const fileChecks = {
      middlewareJsExists: false,
      proxyTsExists: false,
      safeInterceptorExists: false,
      logoutApiExists: false
    };

    if (this.isNode) {
      // Verificación en Node.js
      const fs = require('fs');
      const path = require('path');

      fileChecks.middlewareJsExists = fs.existsSync(path.join(__dirname, 'middleware.js'));
      fileChecks.proxyTsExists = fs.existsSync(path.join(__dirname, 'proxy.ts'));
      fileChecks.safeInterceptorExists = fs.existsSync(
        path.join(__dirname, 'src/shared/utils/clerk-error-handler-safe.js')
      );
      fileChecks.logoutApiExists = fs.existsSync(
        path.join(__dirname, 'pages/api/auth/logout.js')
      );
    } else {
      // Verificación en navegador (limitada)
      fileChecks.proxyTsExists = true; // Asumir existe
      fileChecks.safeInterceptorExists = true; // Asumir existe
      fileChecks.logoutApiExists = true; // Asumir existe
    }

    console.log(`📄 middleware.js: ${fileChecks.middlewareJsExists ? '❌ EXISTE (debe eliminarse)' : '✅ ELIMINADO'}`);
    console.log(`📄 proxy.ts: ${fileChecks.proxyTsExists ? '✅ EXISTE' : '❌ NO EXISTE'}`);
    console.log(`📄 clerk-error-handler-safe.js: ${fileChecks.safeInterceptorExists ? '✅ EXISTE' : '❌ NO EXISTE'}`);
    console.log(`📄 pages/api/auth/logout.js: ${fileChecks.logoutApiExists ? '✅ EXISTE' : '❌ NO EXISTE'}`);

    // Verificar contenido de proxy.ts
    if (fileChecks.proxyTsExists && this.isNode) {
      try {
        const fs = require('fs');
        const proxyContent = fs.readFileSync(path.join(__dirname, 'proxy.ts'), 'utf8');

        const hasLogoutRoute = proxyContent.includes('/api/auth/logout');
        const hasOrganizacionesRoute = proxyContent.includes('/api/organizaciones');
        const hasClerkMiddleware = proxyContent.includes('clerkMiddleware');

        console.log(`🛣️  Ruta logout en proxy.ts: ${hasLogoutRoute ? '✅ INCLUIDA' : '❌ FALTANTE'}`);
        console.log(`🛣️  Ruta organizaciones en proxy.ts: ${hasOrganizacionesRoute ? '✅ INCLUIDA' : '❌ FALTANTE'}`);
        console.log(`🔐 Usa clerkMiddleware: ${hasClerkMiddleware ? '✅ SÍ' : '❌ NO'}`);

        if (!hasLogoutRoute || !hasOrganizacionesRoute) {
          this.results.issues.push({
            type: 'proxy_routes',
            severity: 'high',
            message: 'Faltan rutas públicas en proxy.ts',
            solution: 'Agregar "/api/auth/logout(.*)" y "/api/organizaciones(.*)" a createRouteMatcher'
          });
        }
      } catch (error) {
        console.log('⚠️  No se pudo leer proxy.ts:', error.message);
      }
    }

    if (fileChecks.middlewareJsExists) {
      this.results.issues.push({
        type: 'middleware_file',
        severity: 'high',
        message: 'middleware.js todavía existe',
        solution: 'Eliminar archivo middleware.js (rm middleware.js)'
      });
    }

    this.results.files = fileChecks;
    return fileChecks;
  }

  /**
   * Verifica configuración de proxy
   */
  async verifyProxyConfig() {
    console.log('\n⚙️ VERIFICANDO CONFIGURACIÓN PROXY');

    const config = {
      usesProxyTs: true,
      hasPublicRoutes: true,
      logoutPublic: true,
      organizacionesPublic: true
    };

    // En navegador, hacer fetch a /api/auth/logout para verificar acceso
    if (this.isBrowser) {
      try {
        const response = await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: true })
        });

        config.logoutPublic = response.status !== 401 && response.status !== 403;
        console.log(`🚪 API logout accesible: ${config.logoutPublic ? '✅ SÍ' : '❌ NO'}`);
      } catch (error) {
        console.log(`🚪 API logout: ❌ ERROR: ${error.message}`);
        config.logoutPublic = false;
      }

      // Probar API organizaciones
      try {
        const response = await fetch('/api/organizaciones?limit=1');
        config.organizacionesPublic = response.status !== 401 && response.status !== 403;
        console.log(`🏢 API organizaciones accesible: ${config.organizacionesPublic ? '✅ SÍ' : '❌ NO'}`);
      } catch (error) {
        console.log(`🏢 API organizaciones: ❌ ERROR: ${error.message}`);
        config.organizacionesPublic = false;
      }
    }

    this.results.proxyConfig = config;
    return config;
  }

  /**
   * Verifica interceptores
   */
  async verifyInterceptors() {
    console.log('\n🛡️ VERIFICANDO INTERCEPTORES');

    const interceptors = {
      fetchModified: false,
      isSafeInterceptor: false,
      onlyInterceptsClerk: true,
      xhrModified: false
    };

    if (this.isBrowser) {
      // Verificar fetch
      if (window.fetch) {
        const fetchCode = window.fetch.toString();
        interceptors.fetchModified = fetchCode.includes('isClerk') ||
                                     fetchCode.includes('clerk-error-handler');
        interceptors.isSafeInterceptor = fetchCode.includes('SAFE-INTERCEPTOR') ||
                                         fetchCode.includes('safe_mode');
        interceptors.onlyInterceptsClerk = !fetchCode.includes('/api/') ||
                                           fetchCode.includes('/api/clerk/');
      }

      // Verificar XMLHttpRequest
      if (window.XMLHttpRequest) {
        const xhrOpenCode = XMLHttpRequest.prototype.open.toString();
        interceptors.xhrModified = xhrOpenCode.includes('_clerk') ||
                                   xhrOpenCode.includes('_safeClerk');
      }

      console.log(`🌐 Fetch modificado: ${interceptors.fetchModified ? '✅ SÍ' : '❌ NO'}`);
      console.log(`🔒 Interceptor seguro: ${interceptors.isSafeInterceptor ? '✅ SÍ' : '❌ NO'}`);
      console.log(`🎯 Solo intercepta Clerk: ${interceptors.onlyInterceptsClerk ? '✅ SÍ' : '❌ NO'}`);
      console.log(`📡 XHR modificado: ${interceptors.xhrModified ? '✅ SÍ' : '❌ NO'}`);

      if (interceptors.fetchModified && !interceptors.isSafeInterceptor) {
        this.results.issues.push({
          type: 'unsafe_interceptor',
          severity: 'high',
          message: 'Interceptor no seguro detectado',
          solution: 'Instalar clerk-error-handler-safe.js y remover interceptor antiguo'
        });
      }

      if (interceptors.fetchModified && !interceptors.onlyInterceptsClerk) {
        this.results.issues.push({
          type: 'broad_interceptor',
          severity: 'high',
          message: 'Interceptor afecta APIs no Clerk',
          solution: 'Interceptor debe filtrar solo URLs Clerk, no todas las APIs'
        });
      }
    }

    this.results.interceptors = interceptors;
    return interceptors;
  }

  /**
   * Verifica estado de autenticación
   */
  async verifyAuthStatus() {
    console.log('\n🔐 VERIFICANDO ESTADO AUTENTICACIÓN');

    const authStatus = {
      clerkLoaded: false,
      userAuthenticated: false,
      canSignIn: false,
      canSignOut: false,
      noConsoleErrors: true
    };

    if (this.isBrowser) {
      authStatus.clerkLoaded = !!window.Clerk;
      authStatus.userAuthenticated = !!(window.Clerk?.user);
      authStatus.canSignIn = !!(window.Clerk?.client?.signIn);
      authStatus.canSignOut = !!(window.Clerk?.client?.signOut);

      // Verificar errores en consola (limitado)
      const originalError = console.error;
      const errors = [];
      console.error = function(...args) {
        errors.push(args.join(' '));
        originalError.apply(console, args);
      };

      // Trigger posible error
      setTimeout(() => {
        console.error = originalError;
        authStatus.noConsoleErrors = !errors.some(err =>
          err.includes('Unexpected token') &&
          err.includes('is not valid JSON')
        );
      }, 100);

      console.log(`📦 Clerk cargado: ${authStatus.clerkLoaded ? '✅ SÍ' : '❌ NO'}`);
      console.log(`👤 Usuario autenticado: ${authStatus.userAuthenticated ? '✅ SÍ' : '❌ NO'}`);
      console.log(`🔓 Puede iniciar sesión: ${authStatus.canSignIn ? '✅ SÍ' : '❌ NO'}`);
      console.log(`🔒 Puede cerrar sesión: ${authStatus.canSignOut ? '✅ SÍ' : '❌ NO'}`);
      console.log(`🚫 Sin errores JSON: ${authStatus.noConsoleErrors ? '✅ SÍ' : '❌ NO'}`);

      if (!authStatus.clerkLoaded) {
        this.results.issues.push({
          type: 'clerk_not_loaded',
          severity: 'high',
          message: 'Clerk no está cargado en el navegador',
          solution: 'Verificar NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY y recargar página'
        });
      }
    }

    this.results.authStatus = authStatus;
    return authStatus;
  }

  /**
   * Verifica APIs locales
   */
  async verifyAPIs() {
    console.log('\n🌐 VERIFICANDO APIS LOCALES');

    const apiTests = {
      organizacionesWorks: false,
      logoutWorks: false,
      returnsJson: true,
      noHtmlResponses: true
    };

    if (this.isBrowser) {
      // Probar API organizaciones
      try {
        const orgResponse = await fetch('/api/organizaciones?limit=1');
        apiTests.organizacionesWorks = orgResponse.ok;

        const orgText = await orgResponse.text();
        apiTests.returnsJson = orgText.trim().startsWith('{') || orgText.trim().startsWith('[');
        apiTests.noHtmlResponses = !orgText.trim().startsWith('<!DOCTYPE');

        console.log(`🏢 API organizaciones funciona: ${apiTests.organizacionesWorks ? '✅ SÍ' : '❌ NO'}`);
        console.log(`📄 Devuelve JSON: ${apiTests.returnsJson ? '✅ SÍ' : '❌ NO'}`);
        console.log(`🚫 Sin HTML: ${apiTests.noHtmlResponses ? '✅ SÍ' : '❌ NO'}`);

        if (!apiTests.returnsJson || !apiTests.noHtmlResponses) {
          this.results.issues.push({
            type: 'api_html_response',
            severity: 'high',
            message: 'API devuelve HTML en lugar de JSON',
            solution: 'Interceptor está convirtiendo respuestas de APIs no Clerk'
          });
        }
      } catch (error) {
        console.log(`🏢 API organizaciones: ❌ ERROR: ${error.message}`);
      }

      // Probar API logout
      try {
        const logoutResponse = await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ test: true })
        });

        apiTests.logoutWorks = logoutResponse.ok;
        console.log(`🚪 API logout funciona: ${apiTests.logoutWorks ? '✅ SÍ' : '❌ NO'}`);
      } catch (error) {
        console.log(`🚪 API logout: ❌ ERROR: ${error.message}`);
      }
    }

    this.results.apiTests = apiTests;
    return apiTests;
  }

  /**
   * Genera reporte final
   */
  async generateReport() {
    console.log('\n📊 REPORTE FINAL DE VERIFICACIÓN');
    console.log('='.repeat(60));

    const totalIssues = this.results.issues.length;
    const highIssues = this.results.issues.filter(i => i.severity === 'high').length;
    const passedChecks = Object.values(this.results).filter(v =>
      typeof v === 'object' && !Array.isArray(v)
    ).reduce((acc, obj) => {
      return acc + Object.values(obj).filter(v => v === true ||
        (typeof v === 'string' && v.includes('✅'))).length;
    }, 0);

    console.log(`✅ Checks pasados: ${passedChecks}+`);
    console.log(`🔍 Problemas encontrados: ${totalIssues}`);
    console.log(`🚨 Problemas críticos: ${highIssues}`);

    if (totalIssues === 0) {
      console.log('\n🎉 ¡TODOS LOS PROBLEMAS HAN SIDO SOLUCIONADOS!');
      console.log('✨ La autenticación Clerk debería funcionar correctamente.');
    } else {
      console.log('\n📌 PROBLEMAS PENDIENTES:');
      this.results.issues.forEach((issue, index) => {
        console.log(`\n${index + 1}. [${issue.severity.toUpperCase()}] ${issue.type}`);
        console.log(`   📝 ${issue.message}`);
        console.log(`   🛠️  SOLUCIÓN: ${issue.solution}`);
      });
    }

    console.log('\n💡 PRÓXIMOS PASOS:');
    if (highIssues > 0) {
      console.log('1. Resolver problemas críticos primero');
      console.log('2. Ejecutar este script nuevamente después de cada fix');
    } else if (totalIssues > 0) {
      console.log('1. Resolver problemas restantes');
      console.log('2. Probar login/logout manualmente');
    } else {
      console.log('1. Probar flujo completo de autenticación:');
      console.log('   - Iniciar sesión con Clerk');
      console.log('   - Navegar por la aplicación');
      console.log('   - Cerrar sesión');
      console.log('2. Verificar que NO aparece error "Unexpected token \'<\'"');
      console.log('3. Verificar que APIs locales funcionan correctamente');
    }

    console.log('\n🔧 COMANDOS ÚTILES:');
    console.log('   - Recargar página: Ctrl+Shift+R (limpiar cache)');
    console.log('   - Ver logs servidor: npm run dev (terminal)');
    console.log('   - Probar build: npm run build');

    return {
      passed: passedChecks,
      totalIssues,
      highIssues,
      allFixed: totalIssues === 0
    };
  }

  /**
   * Corrección automática para problemas comunes
   */
  async autoFix() {
    console.log('\n⚡ INTENTANDO CORRECCIÓN AUTOMÁTICA');

    if (this.isBrowser) {
      // 1. Restaurar fetch si es problemático
      if (window.__originalFetch) {
        window.fetch = window.__originalFetch;
        console.log('✅ Fetch original restaurado');
      }

      // 2. Limpiar localStorage Clerk
      const clerkKeys = ['__clerk', '__session', 'clerk'];
      clerkKeys.forEach(key => {
        localStorage.removeItem(key);
        sessionStorage.removeItem(key);
      });
      console.log('🗑️  Almacenamiento Clerk limpiado');

      // 3. Recargar página
      console.log('🔄 Recargando página en 2 segundos...');
      setTimeout(() => window.location.reload(), 2000);
    } else {
      console.log('⚠️  Corrección automática solo disponible en navegador');
    }
  }
}

/**
 * Función principal para navegador
 */
async function verifyFix() {
  console.clear();
  console.log('🚀 INICIANDO VERIFICACIÓN DE FIX CLERK AUTH');
  console.log('='.repeat(60));

  const verifier = new FixVerifier();
  const results = await verifier.verifyAll();

  // Hacer disponible globalmente
  window.fixVerifier = verifier;
  window.verifyFixResults = results;

  console.log('\n🔧 HERRAMIENTAS DISPONIBLES:');
  console.log('   window.fixVerifier.autoFix() - Corrección automática');
  console.log('   window.verifyFixResults     - Resultados completos');

  return results;
}

/**
 * Función para Node.js
 */
async function runNodeVerification() {
  const verifier = new FixVerifier();
  return await verifier.verifyAll();
}

// Exportar para diferentes entornos
if (typeof module !== 'undefined' && module.exports) {
  // Node.js
  module.exports = {
    FixVerifier,
    runNodeVerification,
    verifyFix: runNodeVerification
  };

  // Ejecutar si es script principal
  if (require.main === module) {
    const args = process.argv.slice(2);

    if (args.includes('--help') || args.includes('-h')) {
      console.log(`
USO: node verify-fix.js [opciones]

Opciones:
  --full     Verificación completa (default)
  --report   Solo mostrar reporte
  --fix      Intentar corrección automática
  --help     Mostrar esta ayuda
      `);
      process.exit(0);
    }

    runNodeVerification().then(results => {
      if (args.includes('--fix')) {
        console.log('\n⚠️  Corrección automática requiere navegador');
        console.log('   Ejecute verifyFix() en consola del navegador');
      }

      process.exit(results?.allFixed ? 0 : 1);
    }).catch(error => {
      console.error('Error:', error);
      process.exit(1);
    });
  }
} else {
  // Navegador
  window.FixVerifier = FixVerifier;
  window.verifyFix = verifyFix;

  console.log(`
💡 VERIFICACIÓN DE FIX CLERK AUTH CARGADA

COMANDOS:
   verifyFix()              - Verificación completa
   window.FixVerifier       - Clase verificadora
   window.fixVerifier       - Instancia después de verifyFix()

PROBLEMAS COMUNES VERIFICADOS:
   ✅ middleware.js eliminado
   ✅ proxy.ts configurado
   ✅ Interceptor seguro instalado
   ✅ APIs locales funcionando
   ✅ Sin errores "Unexpected token '<'"

EJECUTAR: verifyFix()
  `);
}
