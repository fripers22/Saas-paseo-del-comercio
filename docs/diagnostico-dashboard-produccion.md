# 📋 Guía de Diagnóstico: Dashboard no aparece en Producción

## Problema
- ✅ **Funcionamiento en LOCAL**: El dashboard funciona correctamente
- ❌ **Funcionamiento en PRODUCCIÓN**: 
  - No aparece el link al dashboard en el header
  - No se permite acceso directo por URL
  - El usuario SÍ tiene una tienda registrada

---

## Causa Raíz

El problema ocurre cuando el sistema no puede encontrar al usuario en la base de datos usando su **Clerk ID**. Aunque el usuario está autenticado en Clerk, su registro en la BD no tiene el `clerk_user_id` guardado o sincronizado correctamente.

```
Flujo que falla:
1. Usuario se autentica en Clerk ✅
2. Frontend hace fetch: /api/tiendas/by-user?clerkUserId=${user.id}
3. Backend intenta encontrar usuario por clerk_user_id en BD ❌
4. No encuentra al usuario → Retorna cero tiendas
5. Header no muestra link al dashboard
6. Acceso por URL se rechaza
```

---

## 🔧 Pasos de Diagnóstico

### Paso 1: Verificar el estado en tu navegador

1. Ve a tu dashboard (local o producción)
2. Abre la consola del navegador: `F12` o `Cmd+Opt+J` (Mac)
3. Copia el contenido del archivo:
   ```
   scripts/diagnostico-dashboard.js
   ```
4. Pégalo en la consola y presiona Enter
5. **Captura el resultado completo** (hay un botón de copiar en la consola)

### Paso 2: Analizar el diagnóstico

**Escenario A: ✅ Todo verde**
```
✅ Usuario de Clerk encontrado
✅ Usuario tiene tiendas
```
→ El problema probablemente es que el estado está cacheado. 
  - Borra el localStorage y sessionStorage
  - Haz un hard refresh: `Ctrl+Shift+R` o `Cmd+Shift+R`
  - Cierra y reabre el navegador

**Escenario B: ✅ Autenticado pero ❌ Sin tiendas**
```
✅ Usuario de Clerk encontrado: clerk_user_abc123
❌ No se encontraron tiendas para este usuario
```
→ La sincronización de identidad falló. El usuario existe en BD pero no tiene el `clerk_user_id` guardado.
  - Ve al Paso 3 (Sincronización de Usuario)

**Escenario C: ❌ No autenticado**
```
❌ No hay usuario de Clerk autenticado
```
→ El problema es con Clerk, no con tu código
  - Verifica que las variables de entorno de Clerk son correctas
  - Verifica que las cookies de Clerk se están enviando

---

## 🔄 Paso 3: Sincronizar el usuario

Si el diagnóstico muestra que el usuario NO se encuentra en la BD, necesitas sincronizarlo:

### Opción A: Sincronización automática (recomendado)

1. **Cierra la sesión completamente:**
   - Haz logout desde tu cuenta
   - Borra cookies: Ctrl+Shift+Delete → "Todas las cookies"

2. **Vuelve a iniciar sesión:**
   - El sistema debería sincronizar automáticamente
   - Espera 5-10 segundos

3. **Verifica nuevamente:**
   - Abre la consola
   - Ejecuta el diagnóstico otra vez
   - Debería mostrar `✅ Usuario tiene tiendas`

### Opción B: Sincronización manual (si opción A no funciona)

1. Abre esta URL en tu navegador (reemplaza con tu servidor):
   ```
   En LOCAL: http://localhost:3000/api/usuarios/sync
   En PRODUCCIÓN: https://tu-dominio.com/api/usuarios/sync
   ```

2. Deberías ver una respuesta JSON como:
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

3. Si ves esto, la sincronización funciona. Ahora:
   - Ve al dashboard fresh: `http://localhost:3000/dashboard`
   - O usa: `https://tu-dominio.com/dashboard`

---

## 🐛 Debugging avanzado

### Ver exactamente qué está pasando en el servidor

1. En la consola del navegador, ejecuta:
   ```javascript
   fetch('/api/diagnostico/user-identity', {
     method: 'GET',
     credentials: 'include'
   })
   .then(r => r.json())
   .then(data => console.log(JSON.stringify(data, null, 2)))
   ```

2. Analiza el resultado:
   - **clerkAuth.isAuthenticated**: ¿Está autenticado en Clerk?
   - **userIdentity.found**: ¿Se encontró el usuario en la BD?
   - **stores.count**: ¿Cuántas tiendas tiene?

### Ver los logs del servidor

Si estás en **producción**, pide a tu administrador que revise los logs:

```bash
# En Docker
docker logs paseo-del-comercio-prod | grep "api/tiendas/by-user"

# O en tu servidor
tail -f /var/log/app.log | grep "tiendas/by-user"
```

Busca líneas como:
```
[api/tiendas/by-user] Usuario sin tiendas: { clerkUserId: 'user_abc', identityFound: false }
```

---

## 🆘 Solución de Problemas

| Síntoma | Causa | Solución |
|---------|-------|----------|
| `clerkAuth.isAuthenticated: false` | No hay sesión de Clerk | Vuelve a iniciar sesión |
| `userIdentity.found: false` | El `clerk_user_id` no está en BD | Cierra sesión y vuelve a entrar |
| `stores.count: 0` | Usuario existe pero sin tiendas | Crea una tienda o verifica relación |
| Error 401/403 en diagnóstico | Cookies no se envían correctamente | Verifica CORS y cookies en navegador |

---

## 🚀 Diferencias Local vs Producción

Si funciona en **local** pero no en **producción**, verifica:

| Elemento | Local | Producción |
|----------|-------|-----------|
| **Clerk Keys** | `.env.local` | Variables de entorno |
| **Supabase URL** | `.env.local` | `.env.production` |
| **CORS** | Permisivo | Restrictivo (verificar) |
| **Cookies** | Permiso por defecto | Requiere SameSite correcta |

**Para verificar Clerk en producción:**
```javascript
// En consola del navegador
console.log('NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:', process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY)
```

---

## 📞 Información para reportar el issue

Si después de todo sigue sin funcionar, reporta con esta información:

```
1. ¿En dónde está el problema?
   [ ] Local
   [ ] Producción

2. Salida del diagnóstico (copia/pega aquí):
   [...]

3. ¿El usuario tiene tienda registrada en la BD?
   [ ] Sí
   [ ] No
   [ ] No sé

4. ¿Cuándo fue la última vez que funcionó?
   [...]

5. ¿Qué cambió desde entonces?
   [...]
```

---

## 📖 Referencia Técnica

### Endpoints implicados

```
GET /api/tiendas/by-user?clerkUserId={id}
└─ Busca tiendas por usuario de Clerk

GET /api/usuarios/sync
└─ Sincroniza/verifica el usuario en BD

GET /api/diagnostico/user-identity
└─ Diagnóstico completo (debug)
```

### Flow de verificación

```
Header (useStoreVerification)
  └─ GET /api/tiendas/by-user
      └─ resolveUserIdentityUseCase
          └─ getStoresByUserApiUseCase
              └─ Supabase query: SELECT * FROM tienda WHERE id_propietario = ?
```

---

**Última actualización**: 2026-04-21
