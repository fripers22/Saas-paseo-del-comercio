# 🚀 PASOS PARA DEPLOYMENT EN PRODUCCIÓN

## ✅ PASO 1: Push del código a Git

```bash
git push origin main
```

O la rama que esté configurada en Dockploy (puede ser `production`, `master`, etc.)

---

## ✅ PASO 2: Ir al panel de Dockploy

1. Abrir navegador
2. Ir a la URL del panel de Dockploy
3. Hacer login

---

## ✅ PASO 3: Seleccionar el proyecto

1. Buscar "Paseo del Comercio" (o el nombre que tenga el proyecto)
2. Click en el proyecto

---

## ✅ PASO 4: Actualizar variables de entorno (solo si cambió algo)

**⚠️ SOLO hacer esto si necesitas cambiar keys de Clerk u otras variables**

1. Click en **"Settings"**
2. Click en **"Environment Variables"**
3. Actualizar las variables necesarias:
   ```
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxx
   CLERK_SECRET_KEY=sk_live_xxxxx
   ```
4. Click en **"Save"** o **"Update"**

**Si NO necesitas cambiar variables, saltar al PASO 5**

---

## ✅ PASO 5: Hacer Redeploy

1. Click en **"Deployments"** (o "Deploy")
2. Click en **"Redeploy"** o **"Rebuild"**
3. Confirmar si te pide confirmación

---

## ✅ PASO 6: Esperar

- **Tiempo estimado:** 5-10 minutos
- **Qué hace Dockploy:**
  1. Descarga el código de git
  2. Instala dependencias (`npm ci`)
  3. Compila la aplicación (`npm run build`)
  4. Crea el contenedor Docker
  5. Inicia el contenedor

- **Ver progreso:**
  - En la pantalla verás logs del build en tiempo real
  - Esperar mensaje de éxito: `✓ Compiled successfully`

---

## ✅ PASO 7: Verificar que funcionó

1. **Verificar estado del contenedor:**
   - En Dockploy debe decir **"Running"** o **"Active"**
   - Si dice "Stopped" o "Error", revisar logs

2. **Abrir la aplicación en producción:**
   - Ir a: `https://paseodelcomercio.com` (o tu dominio)

3. **Recargar sin caché:**
   - Windows/Linux: `Ctrl + Shift + R`
   - Mac: `Cmd + Shift + R`

4. **Abrir consola del navegador:**
   - Presionar `F12`
   - Ir a pestaña "Console"

5. **Hacer login con usuario de prueba:**
   - Ingresar con credenciales conocidas

6. **Verificar en consola que aparecen los nuevos logs:**
   ```
   🔄 [UserSyncProvider] Sincronizando usuario (intento 1/3)...
   ✅ [UserSyncProvider] Usuario sincronizado exitosamente
   ```

---

## ✅ LISTO

Si llegaste aquí y todo funcionó, el deployment está completo.

---

## ❌ Si algo falló:

### El build falló en Dockploy:
1. Ver los logs de error en Dockploy
2. Capturar el error completo
3. Reportarlo para revisión

### El contenedor no inicia:
1. Ir a Dockploy → Logs
2. Ver qué error está dando
3. Verificar variables de entorno en Settings

### La app carga pero los cambios no se ven:
1. Limpiar caché del navegador completamente
2. Probar en modo incógnito
3. Verificar que el build fue exitoso en Dockploy

---

**Última actualización:** 2026-04-22
