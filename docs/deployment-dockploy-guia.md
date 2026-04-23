# 🚀 Guía de Deployment con Dockploy

**Proyecto:** Paseo del Comercio  
**Plataforma:** Dockploy (deployment con contenedores)  
**Fecha:** 2026-04-22

---

## ⚠️ IMPORTANTE

En Dockploy **NO se hace rebuild manual** en el servidor. El proceso es diferente al deployment tradicional:

- ❌ **NO hacer:** `npm run build` en el servidor
- ❌ **NO hacer:** `rm -rf .next` en el servidor  
- ❌ **NO hacer:** `pm2 restart` manualmente

- ✅ **SÍ hacer:** Push a git → Triggear redeploy en Dockploy → Dockploy construye y despliega el contenedor

---

## 📋 FLUJO COMPLETO DE DEPLOYMENT

### **PASO 1: Preparar el código**

```bash
# 1. Asegurarse de estar en la rama correcta
git checkout main  # O la rama configurada en Dockploy

# 2. Verificar que todo esté commiteado
git status

# 3. Si hay cambios sin commitear:
git add -A
git commit -m "descripción de los cambios"

# 4. Push a la rama remota
git push origin main
```

---

### **PASO 2: Actualizar variables de entorno (si es necesario)**

Solo si necesitas actualizar configuración (ej: keys de Clerk, URLs, etc.):

1. **Ir al panel de Dockploy:**
   - URL: [Panel de Dockploy]
   - Login con tus credenciales

2. **Seleccionar el proyecto:**
   - Buscar "Paseo del Comercio" (o el nombre configurado)
   - Click en el proyecto

3. **Ir a configuración:**
   - **Settings** → **Environment Variables**
   - O la sección equivalente según la versión de Dockploy

4. **Actualizar variables necesarias:**

   Ejemplo para actualizar keys de Clerk a producción:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxx
   CLERK_SECRET_KEY=sk_live_xxxxxxxxxxxxx
   ```

   Otras variables comunes:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...
   NEXT_PUBLIC_APP_URL=https://paseodelcomercio.com
   ```

5. **Guardar cambios:**
   - Click en "Save" o "Update"
   - Confirmar que se guardaron correctamente

---

### **PASO 3: Triggear Rebuild/Redeploy**

1. **En el panel de Dockploy:**
   - Ir a la sección **Deployments** o **Deploy**
   - Debería mostrar el último deployment

2. **Iniciar nuevo deployment:**
   - Click en **"Redeploy"** o **"Rebuild"** o **"Deploy Now"**
   - Confirmar la acción si te lo pide

3. **Monitorear el progreso:**
   - Dockploy mostrará logs en tiempo real del build
   - Fases esperadas:
     1. Cloning repository
     2. Installing dependencies (`npm ci`)
     3. Building application (`npm run build`)
     4. Creating Docker image
     5. Starting container

4. **Tiempo estimado:**
   - Build completo: **5-10 minutos** (depende del tamaño del proyecto)
   - Si falla antes de los 2 minutos, revisar logs de error

---

### **PASO 4: Verificar Build Exitoso**

1. **Verificar logs de build:**
   - En Dockploy, revisar los logs completos
   - Buscar mensajes de éxito:
     ```
     ✓ Compiled successfully
     ✓ Build completed
     ✓ Container started
     ```

2. **Verificar que el contenedor esté corriendo:**
   - En Dockploy: Estado del proyecto debe estar **"Running"** o **"Active"**
   - Si está "Stopped" o "Error", revisar logs

---

### **PASO 5: Verificar la Aplicación en Producción**

1. **Abrir la aplicación:**
   - Ir a la URL de producción: `https://paseodelcomercio.com` (o tu dominio)

2. **Limpiar cache del navegador:**
   - Windows/Linux: `Ctrl + Shift + R`
   - Mac: `Cmd + Shift + R`
   - Esto asegura que cargues la versión nueva

3. **Abrir consola del navegador:**
   - Presionar `F12`
   - Ir a la pestaña **Console**

4. **Verificar variables de entorno:**
   ```javascript
   console.log('Clerk Key:', process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
   console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL);
   ```
   
   Confirmar que muestran los valores correctos de producción.

5. **Hacer prueba de funcionalidad:**
   - Hacer login con usuario de prueba
   - Navegar por la aplicación
   - Verificar que no hay errores en consola
   - Confirmar que las nuevas funcionalidades están activas

---

### **PASO 6: Monitorear Logs en Tiempo Real**

1. **En Dockploy:**
   - Ir a **Logs** → Ver logs del contenedor en tiempo real

2. **Buscar errores:**
   - Errores 500, 400, etc.
   - Stack traces
   - Advertencias importantes

3. **Verificar sincronización de usuarios** (para el caso actual):
   ```
   [syncUserWithClerkUseCase] Iniciando sincronización...
   [autoHeal] ✅ Auto-curación completada exitosamente
   ✅ Usuario sincronizado: ID 63
   ```

---

## 🔧 TROUBLESHOOTING

### **Problema: Build falla con error de dependencies**

```
npm ERR! code ERESOLVE
npm ERR! ERESOLVE unable to resolve dependency tree
```

**Solución:**
1. Verificar que `package.json` y `package-lock.json` estén en sync
2. En desarrollo local, ejecutar:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   git add package-lock.json
   git commit -m "fix: actualizar package-lock.json"
   git push origin main
   ```
3. Triggear redeploy en Dockploy

---

### **Problema: Build exitoso pero aplicación no carga**

**Verificar:**
1. ¿El contenedor está corriendo?
   - Dockploy → Estado del proyecto → Debe estar "Running"

2. ¿Las variables de entorno están correctas?
   - Dockploy → Settings → Environment Variables
   - Verificar que todas las variables necesarias estén configuradas

3. ¿El puerto está configurado correctamente?
   - Next.js usa puerto 3000 por defecto
   - Verificar configuración de puertos en Dockploy

---

### **Problema: Variables de entorno no se actualizan**

Si actualizaste variables en Dockploy pero la app sigue usando las antiguas:

1. **Redeploy completo:**
   - No basta con restart, necesitas **Redeploy**
   - Dockploy → Deployments → Redeploy

2. **Verificar que se guardaron:**
   - Dockploy → Settings → Environment Variables
   - Confirmar que los cambios están ahí

3. **Limpiar cache del navegador:**
   - `Ctrl+Shift+R` o `Cmd+Shift+R`

---

### **Problema: Logs no se ven en tiempo real**

1. **Refrescar la página de Dockploy**
2. **Verificar que el contenedor esté corriendo**
3. **Si no hay logs, puede que el contenedor esté crasheado:**
   - Ver logs de build para identificar el error

---

## 📊 CHECKLIST POST-DEPLOYMENT

Después de cada deployment, verificar:

- [ ] Build completado exitosamente (sin errores en logs)
- [ ] Contenedor en estado "Running"
- [ ] Aplicación carga correctamente en el navegador
- [ ] Variables de entorno son correctas (verificar en consola del navegador)
- [ ] Login funciona correctamente
- [ ] Nuevas funcionalidades están activas
- [ ] No hay errores 500/400 en navegación básica
- [ ] Logs del contenedor no muestran errores críticos

---

## 🎯 DEPLOYMENT ESPECÍFICO: Mejoras al Sincronizador

Para el deployment de las mejoras al sincronizador de usuarios (commit `21515b9`):

### **Pre-deployment:**

1. ✅ Código commiteado y pusheado a `main`
2. ✅ Documentación creada:
   - `docs/mejoras-sincronizador-implementadas.md`
   - `docs/analisis-sincronizador-automatico.md`
   - `docs/diagnostico-500-produccion-plan.md`

### **Durante deployment:**

1. **Push a git:**
   ```bash
   git push origin main
   ```

2. **Actualizar keys de Clerk en Dockploy** (si aún no están en `pk_live_`):
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...`
   - `CLERK_SECRET_KEY=sk_live_...`

3. **Triggear redeploy en Dockploy**

4. **Monitorear build:**
   - Verificar que compile sin errores
   - Verificar que el contenedor inicie correctamente

### **Post-deployment:**

1. **Probar con usuario de prueba:**
   - Hacer login
   - Verificar en consola que aparecen los nuevos logs:
     ```
     🔄 [UserSyncProvider] Sincronizando usuario (intento 1/3)...
     ✅ [UserSyncProvider] Usuario sincronizado exitosamente
     ```

2. **Monitorear primeros logins reales:**
   - Ver logs en Dockploy
   - Buscar sincronizaciones exitosas
   - Confirmar que no hay errores 500/400

3. **Verificar en BD:**
   ```sql
   SELECT id, email, clerk_user_id, nombre_completo
   FROM usuario
   WHERE clerk_user_id LIKE '%user_%'
   ORDER BY ultimo_login DESC
   LIMIT 10;
   ```
   - Confirmar que `clerk_user_id` se están actualizando

---

## 📞 CONTACTO

Si hay problemas durante el deployment:

1. **Capturar logs de build** (copiar todo el output de Dockploy)
2. **Capturar logs del contenedor** (si llegó a iniciarse)
3. **Capturar screenshot del error** (si aplica)
4. **Verificar configuración:**
   - Variables de entorno
   - Estado del contenedor
   - Conectividad a Supabase

---

**Última actualización:** 2026-04-22  
**Versión:** 1.0  
**Autor:** Equipo de desarrollo Paseo del Comercio
