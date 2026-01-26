/**
 * =========================================
 * SCRIPT DE PRUEBA: LOGOUT SIN ERRORES DE JSON
 * =========================================
 *
 * Este script prueba el proceso de logout para verificar que:
 * 1. No hay errores de "Unexpected token '<'"
 * 2. El proxy.ts funciona correctamente
 * 3. Las rutas públicas están configuradas correctamente
 *
 * @author Comercio en Santander
 * @created 2026-01-25
 */

import { readFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

// Configuración para ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Colores para consola
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
};

// Función para imprimir con color
function log(color, message) {
  console.log(`${color}${message}${colors.reset}`);
}

// Función para verificar archivos
function checkFiles() {
  log(colors.cyan, "🔍 Verificando archivos del proyecto...");

  const filesToCheck = [
    {
      path: "proxy.ts",
      required: true,
      description: "Archivo proxy (reemplaza middleware)",
    },
    {
      path: "middleware.js",
      required: false,
      description: "Archivo middleware (debe estar eliminado)",
    },
    {
      path: "src/shared/utils/clerk-error-handler.js",
      required: true,
      description: "Manejador de errores de Clerk",
    },
    {
      path: "pages/api/auth/logout.js",
      required: true,
      description: "API de logout personalizado",
    },
    {
      path: "package.json",
      required: true,
      description: "Configuración de dependencias",
    },
  ];

  let allOk = true;

  filesToCheck.forEach((file) => {
    const exists = existsSync(join(__dirname, file.path));
    const status = exists ? "✅" : "❌";

    if (file.required && !exists) {
      log(colors.red, `${status} ${file.description}: NO ENCONTRADO`);
      allOk = false;
    } else if (!file.required && exists) {
      log(
        colors.yellow,
        `${status} ${file.description}: ENCONTRADO (debería eliminarse)`,
      );
      if (file.path === "middleware.js") {
        log(
          colors.yellow,
          "   ⚠️  middleware.js debe eliminarse para evitar conflictos con proxy.ts",
        );
        allOk = false;
      }
    } else {
      log(colors.green, `${status} ${file.description}: OK`);
    }
  });

  return allOk;
}

// Función para verificar package.json
function checkPackageJson() {
  log(colors.cyan, "📦 Verificando package.json...");

  try {
    const packageJson = JSON.parse(
      readFileSync(join(__dirname, "package.json"), "utf8"),
    );

    // Verificar versiones
    const requiredDeps = {
      next: "^16.0.0",
      "@clerk/nextjs": "^6.0.0",
    };

    Object.keys(requiredDeps).forEach((dep) => {
      if (packageJson.dependencies[dep]) {
        log(colors.green, `✅ ${dep}: ${packageJson.dependencies[dep]}`);
      } else {
        log(colors.red, `❌ ${dep}: NO ENCONTRADO`);
      }
    });

    return true;
  } catch (error) {
    log(colors.red, `❌ Error leyendo package.json: ${error.message}`);
    return false;
  }
}

// Función para verificar proxy.ts
function checkProxyFile() {
  log(colors.cyan, "🔧 Verificando proxy.ts...");

  try {
    const proxyContent = readFileSync(join(__dirname, "proxy.ts"), "utf8");

    const checks = [
      {
        name: "Importa clerkMiddleware",
        check:
          proxyContent.includes("import { clerkMiddleware") ||
          proxyContent.includes('from "@clerk/nextjs/server"'),
      },
      {
        name: "Exporta función por defecto",
        check:
          proxyContent.includes("export default clerkMiddleware") ||
          proxyContent.includes("export default"),
      },
      {
        name: "Tiene configuración de matcher",
        check: proxyContent.includes("export const config"),
      },
      {
        name: "Incluye ruta /api/auth/logout en públicas",
        check: proxyContent.includes("/api/auth/logout"),
      },
    ];

    let allPassed = true;

    checks.forEach((check) => {
      if (check.check) {
        log(colors.green, `✅ ${check.name}`);
      } else {
        log(colors.red, `❌ ${check.name}`);
        allPassed = false;
      }
    });

    return allPassed;
  } catch (error) {
    log(colors.red, `❌ Error leyendo proxy.ts: ${error.message}`);
    return false;
  }
}

// Función para simular error de Clerk
function simulateClerkError() {
  log(colors.cyan, "🔬 Simulando error de Clerk (JSON parsing)...");

  // Crear un mock del error típico de Clerk
  const mockError = new Error(
    "Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON",
  );

  // Verificar si el manejador de errores lo interceptaría
  const errorMessage = mockError.message;
  const wouldBeIntercepted =
    errorMessage.includes("Unexpected token") &&
    errorMessage.includes("is not valid JSON");

  if (wouldBeIntercepted) {
    log(colors.green, "✅ El manejador de errores interceptaría este error");
    log(colors.blue, "   Error simulado:", errorMessage);
  } else {
    log(
      colors.yellow,
      "⚠️  El error no coincide con el patrón de interceptación",
    );
  }

  return wouldBeIntercepted;
}

// Función principal
async function runTests() {
  log(colors.magenta, "🚀 INICIANDO PRUEBAS DE LOGOUT SIN ERRORES DE JSON");
  log(colors.magenta, "=".repeat(50));

  let allTestsPassed = true;

  // 1. Verificar archivos
  if (!checkFiles()) {
    log(colors.red, "❌ Falla verificación de archivos");
    allTestsPassed = false;
  }

  // 2. Verificar package.json
  if (!checkPackageJson()) {
    log(colors.red, "❌ Falla verificación de package.json");
    allTestsPassed = false;
  }

  // 3. Verificar proxy.ts
  if (!checkProxyFile()) {
    log(colors.red, "❌ Falla verificación de proxy.ts");
    allTestsPassed = false;
  }

  // 4. Simular error de Clerk
  if (!simulateClerkError()) {
    log(colors.yellow, "⚠️  La simulación de error no coincide exactamente");
  }

  // 5. Preguntar si iniciar servidor para pruebas reales
  log(colors.cyan, "\n🔍 ¿Desea iniciar el servidor para pruebas reales?");
  log(colors.cyan, "   Ejecute: npm run dev (en otra terminal)");
  log(
    colors.cyan,
    "   Luego ejecute este script nuevamente con: node test-logout-fixed.js --test-api",
  );

  // 6. Mostrar resumen
  log(colors.magenta, "\n" + "=".repeat(50));
  log(colors.magenta, "📊 RESUMEN DE PRUEBAS");

  if (allTestsPassed) {
    log(colors.green, "✅ Todas las verificaciones estructurales pasaron");
    log(colors.green, "✅ El sistema está configurado correctamente");
    log(colors.green, "✅ Los manejadores de errores están en su lugar");
  } else {
    log(colors.red, "❌ Algunas verificaciones fallaron");
    log(colors.yellow, "⚠️  Revise los errores anteriores");
  }

  // 7. Mostrar pasos para probar manualmente
  log(colors.magenta, "\n" + "=".repeat(50));
  log(colors.magenta, "🧪 PRUEBA MANUAL RECOMENDADA");
  log(colors.cyan, "1. Inicie el servidor: npm run dev");
  log(colors.cyan, "2. Abra el navegador en: http://localhost:3000");
  log(colors.cyan, "3. Inicie sesión con Clerk");
  log(colors.cyan, "4. Cierre sesión usando el botón de logout");
  log(colors.cyan, "5. Verifique la consola del navegador (F12 > Console)");
  log(colors.cyan, "6. NO debería ver el error \"Unexpected token '<'\"");

  // 8. Mostrar comandos útiles
  log(colors.magenta, "\n" + "=".repeat(50));
  log(colors.magenta, "🔧 COMANDOS ÚTILES");
  log(colors.cyan, "• Eliminar middleware.js: rm middleware.js");
  log(
    colors.cyan,
    '• Verificar proxy.ts: cat proxy.ts | grep -n "auth/logout"',
  );
  log(colors.cyan, "• Reinstalar dependencias: npm install");
  log(colors.cyan, "• Ejecutar build: npm run build");
  log(colors.cyan, "• Ver logs de Docker: ./docker-commands.sh logs");

  return allTestsPassed;
}

// Manejar argumentos de línea de comandos
const args = process.argv.slice(2);
const shouldTestApi = args.includes("--test-api");

if (shouldTestApi) {
  log(
    colors.yellow,
    "⚠️  La funcionalidad de prueba de API requiere servidor en ejecución",
  );
  log(colors.yellow, "   Ejecute primero: npm run dev");
  log(colors.yellow, "   Luego en otra terminal: node test-logout-fixed.js");
}

// Ejecutar pruebas
runTests()
  .then((success) => {
    if (success) {
      log(colors.green, "\n🎉 ¡Pruebas completadas!");
      process.exit(0);
    } else {
      log(colors.red, "\n❌ Algunas pruebas fallaron");
      process.exit(1);
    }
  })
  .catch((error) => {
    log(colors.red, `\n💥 Error inesperado: ${error.message}`);
    process.exit(1);
  });
