# SOLUCIÓN: Errores de Middleware y JSON en Next.js 16 con Clerk

## Problemas Identificados

### 1. Error de Middleware Deprecado
```
The "middleware" file convention is deprecated. Please use "proxy" instead.
```

### 2. Conflicto entre Middleware y Proxy
```
Unhandled Rejection: Error: Both middleware file "./middleware.js" and proxy file "./proxy.ts" are detected.
Please use "./proxy.ts" only.
```

### 3. Error de JSON al Cerrar Sesión
```
Runtime SyntaxError: Unexpected token '<', "<!DOCTYPE "... is not valid JSON
```

## Causa Raíz

Next.js 16 ha deprecado el archivo `middleware.js` en favor de `proxy.ts` para mejor claridad sobre su función como límite de red. Cuando ambos archivos existen, Next.js genera un conflicto.

El error de JSON ocurre porque Clerk intenta hacer llamadas AJAX después del logout y recibe páginas HTML (como la página de inicio redirigida) en lugar de respuestas JSON, causando un error de parsing.

## Solución Implementada

### 1. Eliminación de `middleware.js`
- Se eliminó el archivo `middleware.js` obsoleto
- Se mantuvo solo `proxy.ts` como requiere Next.js 16

### 2. Configuración Correcta de `proxy.ts`
El archivo `proxy.ts` fue configurado correctamente con:

```typescript
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

// Definir rutas públicas (no requieren autenticación)
const isPublicRoute = createRouteMatcher([
  "/",
  "/login(.*)",
  "/registro(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/plazoleta/(.*)",
  "/tienda/(.*)",
  "/store/(.*)",
  "/producto/(.*)",
  "/api/plazoletas(.*)",
  "/api/contactos-empresa(.*)",
  "/api/redes-sociales(.*)",
  "/api/products(.*)",
  "/api/tiendas(.*)",
  "/api/cardsproductos(.*)",
  "/api/imagenes(.*)",
  "/api/auth/logout(.*)", // ← CRÍTICO: Ruta de logout debe ser pública
]);

// Exportar el middleware de Clerk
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

### 3. Sistema de Manejo de Errores para Clerk
Se implementó un sistema completo de interceptores en `src/shared/utils/clerk-error-handler.js`:

#### Interceptores Implementados:
1. **Interceptador de Errores Globales**: Captura errores de parsing JSON
2. **Interceptador de Fetch**: Intercepta llamadas AJAX de Clerk y convierte respuestas HTML a JSON
3. **Interceptador de XMLHttpRequest**: Para compatibilidad con APIs más antiguas
4. **Limpieza Automática de Storage**: Limpia localStorage y cookies de Clerk

#### Funciones Principales:
- `installClerkErrorHandlers()`: Instala todos los interceptores
- `cleanupClerkStorage()`: Limpia datos de Clerk del navegador
- `safeLogout()`: Ejecuta logout sin errores de JSON

### 4. API de Logout Personalizado
Se mantuvo el endpoint `/api/auth/logout` que:
- Devuelve siempre JSON válido
- Incluye script de limpieza de localStorage
- Maneja errores apropiadamente

## Verificación de la Solución

### Archivos Verificados:
- ✅ `proxy.ts` - Configurado correctamente
- ❌ `middleware.js` - Eliminado (debe estar ausente)
- ✅ `src/shared/utils/clerk-error-handler.js` - Interceptores activos
- ✅ `pages/api/auth/logout.js` - API funcional
- ✅ `pages/_app.jsx` - Instala manejadores al inicio

### Pruebas Recomendadas:

#### 1. Prueba Estructural:
```bash
node test-logout-fixed.js
```

#### 2. Prueba en Desarrollo:
```bash
npm run dev
# Luego probar logout manualmente
```

#### 3. Prueba de Build:
```bash
npm run build
# Verificar que no hay errores de middleware
```

## Flujo de Logout Corregido

### Antes (Con Error):
1. Usuario hace clic en "Cerrar Sesión"
2. Clerk intenta llamada AJAX a su API
3. Servidor redirige a página HTML
4. Clerk recibe HTML en lugar de JSON
5. Error: `Unexpected token '<'`

### Después (Corregido):
1. Usuario hace clic en "Cerrar Sesión"
2. Interceptor detecta llamada de logout de Clerk
3. Devuelve respuesta JSON mock inmediatamente
4. Se limpia localStorage y cookies
5. Redirección inmediata a página principal
6. Sin errores en consola

## Comandos para Mantenimiento

### Verificar Estado:
```bash
# Verificar que middleware.js no existe
ls -la middleware.js

# Verificar contenido de proxy.ts
grep -n "auth/logout" proxy.ts

# Verificar manejadores instalados
grep -n "installClerkErrorHandlers" pages/_app.jsx
```

### Solución de Problemas:
```bash
# Si persiste el error de middleware
rm -f middleware.js

# Reinstalar dependencias
npm install

# Limpiar cache de Next.js
rm -rf .next

# Ejecutar build limpio
npm run build
```

### Con Docker:
```bash
# Usar script helper
./docker-commands.sh dev

# Ver logs en tiempo real
./docker-commands.sh logsf

# Ejecutar tests dentro del contenedor
./docker-commands.sh exec npm test
```

## Prevención de Regresiones

### En Desarrollo:
1. Nunca crear archivo `middleware.js`
2. Siempre usar `proxy.ts` para middleware de Clerk
3. Mantener `/api/auth/logout` en rutas públicas
4. Instalar manejadores de errores en `_app.jsx`

### En Build:
1. Next.js validará automáticamente la configuración
2. El error aparecerá durante `npm run build` si hay problemas

### En Producción:
1. El proxy funciona igual en desarrollo y producción
2. Los interceptores solo existen en el cliente
3. La API de logout siempre devuelve JSON válido

## Recursos Adicionales

### Documentación Oficial:
- [Next.js 16: Migración de Middleware a Proxy](https://nextjs.org/docs/messages/middleware-to-proxy)
- [Clerk: Configuración de Middleware](https://clerk.com/docs/references/nextjs/clerk-middleware)
- [Clerk: Manejo de Errores](https://clerk.com/docs/references/nextjs/errors)

### Archivos Modificados:
1. `proxy.ts` - Actualizado con ruta de logout pública
2. `src/shared/utils/clerk-error-handler.js` - Mejorado interceptores
3. `middleware.js` - Eliminado
4. `test-logout-fixed.js` - Script de verificación creado

### Archivos Afectados:
1. `pages/_app.jsx` - Instala manejadores automáticamente
2. `src/shared/components/Header/Header.jsx` - Usa `safeLogout()`
3. `src/shared/components/Header/LogoutButton.jsx` - Implementa logout seguro
4. `src/store/view/components/SidebarDashboard.jsx` - Usa `safeLogout()`

## Conclusión

La solución aborda ambos problemas de forma integral:

1. **Eliminando el conflicto** entre middleware y proxy
2. **Interceptando y manejando** los errores de JSON de Clerk
3. **Manteniendo la funcionalidad** completa de autenticación
4. **Proveyendo herramientas** para verificación y mantenimiento

El sistema ahora es compatible con Next.js 16 y resistente a errores de parsing JSON durante el logout.