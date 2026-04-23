# 🔥 Plan de Diagnóstico - Error 500/400 en Producción

**Problema:** Al navegar desde el home hacia el dashboard u otras vistas, falla con error 500 o 400. **Solo ocurre en producción, no en desarrollo.**

**Fecha:** 2026-04-22  
**Estado:** En investigación

---

## ✅ PASO 1: Verificar variables de entorno en producción

### 1.1. Verificar que las variables de Clerk son correctas

**En la consola del navegador (en producción):**

```javascript
console.log('Clerk Key:', process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
console.log('App URL:', process.env.NEXT_PUBLIC_APP_URL);
```

**Verificar:**
- ✅ `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` debe empezar con `pk_live_` (producción) o `pk_test_` (desarrollo)
- ✅ `NEXT_PUBLIC_SUPABASE_URL` debe apuntar a la base de datos de producción
- ✅ `NEXT_PUBLIC_APP_URL` debe ser la URL correcta de producción

**❌ Si alguna variable está incorrecta:**

### Flujo para Dockploy:

1. **Actualizar variables de entorno en Dockploy:**
   - Ir al panel de Dockploy
   - Seleccionar el proyecto/aplicación
   - Ir a la sección de "Environment Variables" o "Settings"
   - Actualizar las variables necesarias (ej: `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`)
   - Guardar cambios

2. **Hacer push del código actualizado:**
   ```bash
   git push origin main  # O la rama que esté configurada en Dockploy
   ```

3. **Triggear rebuild desde Dockploy:**
   - En el panel de Dockploy, ir a "Deployments" o "Deploy"
   - Click en "Redeploy" o "Rebuild"
   - Esperar a que termine el build (puede tomar 5-10 minutos)
   - Verificar logs de build para confirmar éxito

4. **Verificar de nuevo:**
   - Recargar la página de producción (Ctrl+Shift+R para bypass cache)
   - Verificar las variables en consola del navegador

---

## ✅ PASO 2: Ejecutar diagnóstico en producción

### 2.1. Abrir el script de diagnóstico

**En la consola del navegador de producción:**

1. Ir a la página de producción (home o dashboard)
2. Abrir consola: `F12` o `Cmd+Opt+J` (Mac)
3. Copiar el contenido de [`scripts/diagnostico-dashboard.js`](../scripts/diagnostico-dashboard.js)
4. Pegarlo en la consola y presionar Enter
5. **Capturar TODO el output**

### 2.2. Analizar el resultado

#### Escenario A: ✅ Usuario encontrado, ✅ Tiene tiendas
```
✅ Usuario de Clerk encontrado: user_abc123
✅ Usuario tiene 1 tienda(s)
```
→ **El problema NO es de sincronización. Ir a PASO 3.**

#### Escenario B: ✅ Usuario encontrado, ❌ Sin tiendas
```
✅ Usuario de Clerk encontrado: user_abc123
❌ No se encontraron tiendas para este usuario
```
→ **Problema de sincronización. Ir a PASO 4.**

#### Escenario C: ❌ Usuario NO encontrado
```
❌ No hay usuario de Clerk autenticado
```
→ **Problema con Clerk. Ir a PASO 5.**

---

## ✅ PASO 3: Verificar logs del servidor en producción

**Si el diagnóstico del navegador muestra que el usuario SÍ tiene tiendas, pero el dashboard sigue fallando:**

### 3.1. Ver logs del servidor

```bash
# Si estás usando Docker:
docker logs paseo-del-comercio-prod --tail=100 --follow | grep "api/tiendas/by-user"

# Si estás en un servidor Linux:
tail -f /var/log/app.log | grep "tiendas/by-user"

# Si estás en un servicio cloud (Vercel, Railway, etc.):
# Ver los logs en el panel de administración
```

### 3.2. Buscar estos patrones en los logs:

```
❌ ERROR CRÍTICO - Supabase no disponible:
[api/tiendas/by-user] Error obteniendo tiendas por usuario { error: 'timeout' }
→ Problema de conexión a Supabase. Ir a PASO 6.

❌ ERROR CRÍTICO - Usuario sin tiendas en BD:
[api/tiendas/by-user] Usuario sin tiendas: { clerkUserId: 'user_abc', identityFound: false }
→ Problema de sincronización. Ir a PASO 4.

❌ ERROR CRÍTICO - Variable de entorno faltante:
❌ ERROR: Faltan credenciales de Supabase
→ Variables de entorno incorrectas. Volver a PASO 1.
```

---

## ✅ PASO 4: Sincronizar usuario en producción

**Si el usuario NO se encuentra en la BD o NO tiene `clerk_user_id`:**

### 4.1. Sincronización automática (RECOMENDADO)

1. **Cierra sesión completamente:**
   ```
   - Logout desde la aplicación
   - Borrar cookies: Ctrl+Shift+Delete → "Todas las cookies"
   - Cerrar y reabrir el navegador
   ```

2. **Vuelve a iniciar sesión:**
   - El sistema debería sincronizar automáticamente
   - Esperar 5-10 segundos
   - Verificar que aparece el mensaje de bienvenida

3. **Verificar:**
   - Abrir consola
   - Ejecutar diagnóstico otra vez (PASO 2)
   - Debería mostrar `✅ Usuario tiene tiendas`

### 4.2. Sincronización manual (si 4.1 no funciona)

**Opción A: Forzar sincronización desde API**

```javascript
// En la consola del navegador:
fetch('/api/usuarios/sync', {
  method: 'GET',
  credentials: 'include'
})
.then(r => r.json())
.then(data => console.log(JSON.stringify(data, null, 2)))
```

Debería retornar:
```json
{
  "success": true,
  "authenticated": true,
  "usuario": {
    "id": 123,
    "clerk_user_id": "user_abc...",
    "nombre_completo": "Tu Nombre",
    "email": "tu@email.com"
  }
}
```

**Opción B: Actualizar manualmente en la BD (SOLO SI TIENES ACCESO)**

```sql
-- Conectarse a la BD de producción
-- ADVERTENCIA: Solo hacer esto si tienes acceso directo a la BD

-- 1. Obtener el clerk_user_id del usuario en Clerk
-- (Ver en el dashboard de Clerk: https://dashboard.clerk.com)

-- 2. Actualizar el usuario en la BD
UPDATE usuario 
SET clerk_user_id = 'user_2a1b2c3d4e5f6g7h8i9j' 
WHERE email = 'usuario@ejemplo.com';

-- 3. Verificar que se actualizó
SELECT id, nombre_completo, email, clerk_user_id 
FROM usuario 
WHERE email = 'usuario@ejemplo.com';
```

---

## ✅ PASO 5: Verificar configuración de Clerk en producción

**Si el usuario NO está autenticado en Clerk:**

### 5.1. Verificar que las keys de Clerk son correctas

1. Ir al [Dashboard de Clerk](https://dashboard.clerk.com)
2. Seleccionar tu proyecto
3. Ir a **Settings → API Keys**
4. Copiar la **Publishable Key** de producción (empieza con `pk_live_`)

5. Comparar con la variable en producción:
   ```javascript
   // En consola del navegador:
   console.log(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
   ```

6. **Si NO coinciden:**
   - Actualizar la variable en el servidor de producción
   - Reiniciar la aplicación
   - Volver a PASO 2

### 5.2. Verificar domain en Clerk

1. En el Dashboard de Clerk → **Settings → Domains**
2. Verificar que el dominio de producción está agregado
3. Si no está, agregarlo:
   ```
   Ejemplo: paseodelcomercio.com
   ```

---

## ✅ PASO 6: Verificar conexión a Supabase en producción

**Si los logs muestran errores de timeout o conexión:**

### 6.1. Verificar que Supabase está disponible

```javascript
// En la consola del navegador:
fetch('https://TU-PROYECTO.supabase.co/rest/v1/', {
  headers: {
    'apikey': process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  }
})
.then(r => console.log('Status:', r.status))
.catch(e => console.error('Error:', e));
```

**Si retorna status 200:** ✅ Supabase está disponible
**Si retorna error o timeout:** ❌ Problema de red o Supabase caído

### 6.2. Verificar Row Level Security (RLS)

**En el dashboard de Supabase:**

1. Ir a **Authentication → Policies**
2. Verificar que la tabla `tienda` tiene políticas RLS configuradas
3. Verificar que la política permite SELECT con Service Role Key

**Consulta rápida para verificar:**

```sql
-- En el SQL Editor de Supabase:
SELECT * FROM tienda WHERE id_propietario = 1 LIMIT 1;
```

Si retorna datos: ✅ RLS está configurado correctamente
Si retorna error: ❌ Problema de políticas RLS

---

## ✅ PASO 7: Verificar caché y headers

**Si todo lo anterior está correcto pero sigue fallando:**

### 7.1. Limpiar caché del navegador

1. Abrir DevTools (F12)
2. Ir a **Network**
3. Click derecho → **Clear browser cache**
4. Hacer un **Hard Refresh**: `Ctrl+Shift+R` (Windows) o `Cmd+Shift+R` (Mac)

### 7.2. Verificar headers de respuesta

**En DevTools → Network:**

1. Refrescar la página
2. Buscar la petición a `/api/tiendas/by-user`
3. Ver la respuesta:

```
Status: 200 OK ✅
{
  "success": true,
  "data": [...],
  "count": 1
}
```

**Si retorna 400:**
```
Status: 400 Bad Request ❌
{
  "success": false,
  "error": "Se requiere clerkUserId, firebaseUserId o authUserId"
}
```
→ **El clerkUserId no se está enviando correctamente**
→ Volver a PASO 2 y verificar que el usuario está autenticado

**Si retorna 500:**
```
Status: 500 Internal Server Error ❌
{
  "success": false,
  "error": "Error al obtener tiendas del usuario"
}
```
→ **Error en el servidor**
→ Ver logs del servidor (PASO 3)

---

## 🆘 SOLUCIÓN RÁPIDA (WORKAROUND TEMPORAL)

**Si necesitas acceder al dashboard urgentemente mientras investigas:**

### Opción 1: Actualizar el clerk_user_id manualmente

```sql
-- Conectarse a la BD de producción
-- Obtener el clerk_user_id desde Clerk Dashboard

UPDATE usuario 
SET clerk_user_id = 'CLERK_USER_ID_AQUI' 
WHERE email = 'tu_email@ejemplo.com';
```

### Opción 2: Modificar el API temporalmente (NO RECOMENDADO)

**En `pages/api/tiendas/by-user.js`:**

```javascript
// TEMPORAL: Permitir buscar por email si no hay clerk_user_id
if (!resolvedUserId && clerkUserId) {
  try {
    const auth = getAuth(req);
    if (auth?.userId === clerkUserId) {
      // Buscar por email usando Clerk
      const clerkUser = await fetch(`https://api.clerk.com/v1/users/${clerkUserId}`, {
        headers: {
          Authorization: `Bearer ${process.env.CLERK_SECRET_KEY}`
        }
      }).then(r => r.json());
      
      const email = clerkUser.email_addresses?.[0]?.email_address;
      if (email) {
        // Buscar usuario por email
        const userByEmail = await identityReadRepository.getUserByEmail(email);
        if (userByEmail) {
          resolvedUserId = userByEmail.id;
        }
      }
    }
  } catch (fallbackError) {
    console.warn(`[api/tiendas/by-user] Fallback por email falló:`, fallbackError.message);
  }
}
```

---

## 📊 CHECKLIST DE VERIFICACIÓN

Marcar cada item conforme se verifique:

- [ ] **PASO 1:** Variables de entorno verificadas
  - [ ] `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` correcta
  - [ ] `NEXT_PUBLIC_SUPABASE_URL` correcta
  - [ ] `SUPABASE_SERVICE_ROLE_KEY` configurada
  
- [ ] **PASO 2:** Diagnóstico ejecutado en producción
  - [ ] Output capturado
  - [ ] Escenario identificado
  
- [ ] **PASO 3:** Logs del servidor revisados
  - [ ] Errores identificados
  - [ ] Causa raíz encontrada
  
- [ ] **PASO 4:** Sincronización de usuario
  - [ ] Sincronización automática intentada
  - [ ] Sincronización manual ejecutada (si necesario)
  - [ ] Verificación exitosa
  
- [ ] **PASO 5:** Clerk verificado
  - [ ] Keys correctas
  - [ ] Domain configurado
  
- [ ] **PASO 6:** Supabase verificado
  - [ ] Conexión exitosa
  - [ ] RLS configurado
  
- [ ] **PASO 7:** Caché limpiado
  - [ ] Hard refresh ejecutado
  - [ ] Headers verificados

---

## 📞 INFORMACIÓN PARA ESCALAR EL ISSUE

Si después de todos los pasos el problema persiste, reportar con:

```
1. Entorno: Producción
2. URL: [URL de producción]
3. Usuario afectado: [email del usuario]
4. Output del diagnóstico: [pegar aquí]
5. Logs del servidor: [pegar aquí]
6. Variables de entorno verificadas: [Sí/No]
7. Sincronización intentada: [Sí/No]
8. Resultado de cada paso: [pegar checklist]
```

---

## 🎯 SOLUCIÓN PERMANENTE (Para evitar este problema en el futuro)

### 1. Mejorar la sincronización automática

**En `src/shared/hooks/auth/UserSyncProvider.contract.jsx`:**

Asegurar que la sincronización siempre actualiza el `clerk_user_id`:

```javascript
// Agregar retry logic y mejor manejo de errores
const syncWithRetry = async (user, maxRetries = 3) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      const response = await fetch('/api/usuarios/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clerkUserId: user.id,
          email: user.primaryEmailAddress?.emailAddress,
          nombre: `${user.firstName || ''} ${user.lastName || ''}`.trim()
        })
      });
      
      if (response.ok) {
        return await response.json();
      }
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
    }
  }
};
```

### 2. Agregar fallback por email

**En `src/features/auth/infrastructure/repositories/identity-read.repository.js`:**

```javascript
async getUserByEmail(email) {
  return findUserByField('email', email);
}
```

**En `src/features/auth/application/use-cases/resolve-user-identity.use-case.js`:**

```javascript
// Después de buscar por clerk_user_id y firebase_user_id sin éxito:
if (!byClerk && !byFirebase && input.email) {
  const byEmail = await repo.getUserByEmail(input.email);
  return {
    user: byEmail,
    matchedBy: byEmail ? 'email' : null,
    provider: provider || 'auto'
  };
}
```

### 3. Agregar monitoreo y alertas

**En `pages/api/tiendas/by-user.js`:**

```javascript
// Agregar métrica cuando no se encuentra un usuario
if (!result.success || result.count === 0) {
  // Enviar métrica a tu servicio de monitoreo (Sentry, DataDog, etc.)
  console.error('[MÉTRICA] Usuario sin tiendas o no encontrado', {
    clerkUserId: clerkUserId?.substring(0, 10),
    identityFound: !!identity?.user,
    resolvedUserId,
    timestamp: new Date().toISOString()
  });
}
```

---

**Fecha de actualización:** 2026-04-22  
**Autor:** GitHub Copilot  
**Versión:** 1.0
