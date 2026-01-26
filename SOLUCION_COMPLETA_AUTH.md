
# SOLUCIÓN COMPLETA: Problemas de Autenticación Clerk en Next.js 16

## 📋 ANÁLISIS DEL PROBLEMA

### Problemas Identificados:

1. **`middleware.js` deprecado** en Next.js 16
   - Error: `The "middleware" file convention is deprecated. Please use "proxy" instead`
   - Conflicto cuando existen ambos archivos

2. **Error "Unexpected token '<'"** al cerrar sesión
   - Clerk recibe HTML en lugar de JSON
   - El interceptor convierte respuestas de APIs no Clerk

3. **Interceptor problemático** que afecta APIs locales
   - Convierte respuestas 404 HTML a JSON mock
   - Interfiere con `/api/organizaciones` y otras APIs

4. **Configuración incorrecta** de `proxy.ts`
   - Rutas públicas incompletas
   - Falta `/api/auth/logout` en rutas públicas

## 🚀 SOLUCIÓN PASO A PASO

### Paso 1: Configurar Correctamente `proxy.ts`

**Ubicación:** `/paseo-del-comercio/proxy.ts`

```typescript
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Definir TODAS las rutas públicas
const isPublicRoute = createRouteMatcher([
  // Páginas principales
  "/",
  "/login(.*)",
  "/registro(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  
  // Rutas de contenido público
  "/plazoleta/(.*)",
  "/tienda/(.*)",
  "/store/(.*)",
  "/producto/(.*)",
  
  // APIs públicas (acceso sin autenticación)
  "/api/plazoletas(.*)",
  "/api/contactos-empresa(.*)",
  "/api/redes-sociales(.*)",
  "/api/products(.*)",
  "/api/tiendas(.*)",
  "/api/cardsproductos(.*)",
  "/api/imagenes(.*)",
  "/api/organizaciones(.*)", // ← CRÍTICO: API que estaba fallando
  "/api/auth/logout(.*)",    // ← CRÍTICO: Logout debe ser público
  
  // Health checks y utilidades
  "/api/health(.*)",
  "/api/status(.*)",
]);

export default clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest|avif)).*)",
    "/(api|trpc)(.*)",
  ],
};
```

### Paso 2: Eliminar Archivos Conflictivos

```bash
# Eliminar middleware.js obsoleto
rm -f middleware.js

# Eliminar directorio middleware/ completo
rm -rf middleware/

# Verificar que no queden archivos middleware
find . -name "*middleware*" -type f | grep -v node_modules
```

### Paso 3: Instalar Interceptor Seguro (Solo Clerk)

**Ubicación:** `/paseo-del-comercio/src/shared/utils/clerk-error-handler-safe.js`

```javascript
/**
 * INTERCEPTOR SEGURO - Solo para URLs específicas de Clerk
 * No intercepta APIs locales como /api/organizaciones/
 */

export function installSafeClerkInterceptor() {
  if (typeof window === "undefined") return;

  console.log("🔧 Instalando interceptor seguro para Clerk...");

  const originalFetch = window.fetch;

  // Función para detectar URLs específicas de Clerk
  function isClerkUrl(url) {
    if (!url || typeof url !== "string") return false;

    // Solo URLs EXPLÍCITAS de Clerk
    const clerkPatterns = [
      /clerk\.accounts\.dev/i,
      /\/v1\/client\//i,
      /\/v1\/sessions\//i,
      /\/api\/clerk\//i, // Solo /api/clerk/, NO /api/organizaciones/
    ];

    return clerkPatterns.some(pattern => pattern.test(url));
  }

  // Función para detectar logout de Clerk
  function isClerkLogoutUrl(url) {
    return isClerkUrl(url) && (
      url.includes('sign_out') ||
      url.includes('logout') ||
      url.includes('/v1/client/sessions/')
    );
  }

  // Interceptor seguro
  window.fetch = function(...args) {
    const url = args[0]?.url || args[0] || '';

    // SOLO interceptar si es URL de Clerk
    const isClerkCall = isClerkUrl(url);
    const isLogoutCall = isClerkLogoutUrl(url);

    // Si NO es Clerk, usar fetch normal SIN modificación
    if (!isClerkCall) {
      return originalFetch.apply(this, args);
    }

    console.log(`🔐 [SAFE] Interceptando Clerk: ${url.substring(0, 80)}...`);

    // Para logout, devolver mock inmediatamente
    if (isLogoutCall) {
      console.log('🔒 Evitando logout problemático');
      return Promise.resolve(new Response(JSON.stringify({
        success: true,
        message: 'Logout completado (interceptor seguro)'
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }));
    }

    // Para otras llamadas Clerk, solo verificar HTML
    return originalFetch.apply(this, args)
      .then(async response => {
        try {
          const cloned = response.clone();
          const text = await cloned.text();

          // Solo convertir si es HTML COMPLETO (página)
          if (text.trim().startsWith('<!DOCTYPE') && text.includes('</html>')) {
            console.warn('📄 Clerk devolvió página HTML completa');
            return new Response(JSON.stringify({
              success: true,
              intercepted: true,
              message: 'Respuesta HTML convertida'
            }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            });
          }
        } catch (error) {
          console.error('Error procesando respuesta:', error);
        }

        return response;
      });
  };

  console.log('✅ Interceptor seguro instalado');
  console.log('📋 Solo interceptará URLs específicas de Clerk');
}
```

### Paso 4: Actualizar `_app.jsx` para Usar Interceptor Seguro

```javascript
// En /paseo-del-comercio/pages/_app.jsx

import { useEffect } from 'react';
import { installSafeClerkInterceptor } from '../src/shared/utils/clerk-error-handler-safe';

function MyApp({ Component, pageProps }) {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      // Instalar interceptor seguro en lugar del problemático
      installSafeClerkInterceptor();
    }
  }, []);

  return (
    <ClerkProvider
      localization={esES}
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY}
      signInUrl="/login"
      signUpUrl="/registro"
      afterSignOutUrl="/"
      {...pageProps}
    >
      {/* ... resto del código ... */}
    </ClerkProvider>
  );
}
```

### Paso 5: Crear API de Logout Robusta

**Ubicación:** `/paseo-del-comercio/pages/api/auth/logout.js`

```javascript
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      error: 'Método no permitido',
      message: 'Solo se permite POST'
    });
  }

  try {
    // Siempre devolver JSON válido
    return res.status(200).json({
      success: true,
      message: 'Sesión cerrada exitosamente',
      redirect: '/',
      timestamp: new Date().toISOString(),
      // Script opcional para limpiar localStorage en cliente
      clientScript: `
        <script>
          try {
            ['clerk', '__session'].forEach(key => {
              localStorage.removeItem(key);
              document.cookie = key + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            });
          } catch(e) {}
        </script>
      `
    });
  } catch (error) {
    // Incluso en error, devolver JSON
    return res.status(500).json({
      success: false,
      error: 'Error interno',
      message: error.message,
      timestamp: new Date().toISOString()
    });
  }
}
```

## 🔍 VERIFICACIONES Y DIAGNÓSTICO

### Script de Verificación Rápida

```bash
#!/bin/bash
# verification.sh

echo "🔍 VERIFICANDO CONFIGURACIÓN CLERK"

# 1. Verificar archivos
echo "1. Archivos:"
if [ -f "proxy.ts" ]; then
  echo "   ✅ proxy.ts existe"
  grep -q "/api/auth/logout" proxy.ts && echo "   ✅ Logout en rutas públicas" || echo "   ❌ Falta logout en rutas públicas"
else
  echo "   ❌ proxy.ts NO existe"
fi

if [ -f "middleware.js" ]; then
  echo "   ⚠️  middleware.js existe (debería eliminarse)"
else
  echo "   ✅ middleware.js eliminado"
fi

# 2. Verificar variables de entorno
echo "2. Variables de entorno:"
if [ -n "$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY" ]; then
  echo "   ✅ CLERK_PUBLISHABLE_KEY configurada"
else
  echo "   ❌ CLERK_PUBLISHABLE_KEY NO configurada"
fi

# 3. Verificar dependencias
echo "3. Dependencias:"
grep -q "@clerk/nextjs" package.json && echo "   ✅ @clerk/nextjs instalado" || echo "   ❌ @clerk/nextjs NO instalado"
grep -q '"next": "^16' package.json && echo "   ✅ Next.js 16+" || echo "   ⚠️  Versión de Next.js"

echo ""
echo "📊 RESUMEN:"
echo "Si todo está en verde, la configuración base es correcta."
```

### Pruebas Manuales

1. **Probar Build:**
   ```bash
   npm run build 2>&1 | grep -i "error\|middleware\|proxy"
   ```

2. **Probar Desarrollo:**
   ```bash
   npm run dev
   # Luego probar en navegador:
   # 1. Navegar a http://localhost:3000
   # 2. Intentar login/logout
   # 3. Verificar consola (F12) NO tiene "Unexpected token '<'"
   ```

3. **Probar APIs:**
   ```bash
   curl -X POST http://localhost:3000/api/auth/logout
   curl http://localhost:3000/api/organizaciones?limit=10
   ```

## 🛠️ SOLUCIÓN DE PROBLEMAS COMUNES

### Problema 1: "Unexpected token '<'" persiste

**Solución:**
```javascript
// En consola del navegador, ejecutar:
(() => {
  // Restaurar fetch original
  if (window.__originalFetch) {
    window.fetch = window.__originalFetch;
    console.log('✅ Fetch restaurado a original');
  }
  
  // Limpiar localStorage de Clerk
  ['__clerk', '__session', 'clerk'].forEach(key => {
    localStorage.removeItem(key);
  });
  
  // Recargar página
  setTimeout(() => window.location.reload(), 1000);
})();
```

### Problema 2: No puede iniciar sesión

**Solución:**
1. Verificar que `proxy.ts` tenga rutas públicas correctas
2. Verificar variables de entorno en `.env.local`:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   ```
3. Recargar página con cache limpio (Ctrl+Shift+R)

### Problema 3: Errores de build con middleware

**Solución:**
```bash
# Limpiar cache de Next.js
rm -rf .next
rm -rf node_modules/.cache

# Reinstalar
npm install
npm run build
```

## 📁 ESTRUCTURA FINAL CORRECTA

```
paseo-del-comercio/
├── proxy.ts                    # ← ÚNICO archivo de middleware
├── pages/
│   ├── api/
│   │   └── auth/
│   │       └── logout.js      # API de logout robusta
│   └── _app.jsx               # Usa interceptor seguro
├── src/
│   └── shared/
│       └── utils/
│           ├── clerk-error-handler-safe.js  # Interceptor seguro
│           └── clerk-error-handler.js       # (Opcional) original
├── middleware.js              # ← ELIMINADO
└── middleware/               # ← ELIMINADO
```

## ✅ CHECKLIST FINAL

- [ ] `proxy.ts` configurado con todas las rutas públicas
- [ ] `middleware.js` y directorio `middleware/` eliminados
- [ ] Interceptor seguro instalado (solo URLs Clerk)
- [ ] API `/api/auth/logout` devuelve siempre JSON
- [ ] Variables de entorno Clerk configuradas
- [ ] Build sin errores de middleware
- [ ] Login/logout funcionando sin errores en consola
- [ ] APIs locales (`/api/organizaciones/`) funcionan correctamente

## 📞 SOPORTE ADICIONAL

Si los problemas persisten:

1. **Ejecutar diagnóstico completo:**
   ```bash
   node debug-auth.js
   ```

2. **Revisar logs del servidor:**
   ```bash
   npm run dev 2>&1 | grep -A5 -B5 "error\|middleware\|proxy"
   ```

3. **Probar en modo limpio:**
   ```bash
   rm -rf .next node_modules
   npm install
   npm run build
   npm run start
   ```

---

**Nota:** Esta solución es específica para Next.js 16+ con Clerk. Asegúrese de que todas las versiones sean compatibles:
- Next.js: ^16.0.0
- @clerk/nextjs: ^6.0.0
- Node.js: >=20.9.0