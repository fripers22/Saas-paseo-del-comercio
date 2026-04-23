# 🔧 Solución: Build Corrupto con Auto-Deploy en Dockploy

## El Problema

Tienes auto-deploy configurado en Dockploy, pero el build está corrupto y cada push automático no lo soluciona.

**¿Por qué?**

El auto-deploy hace un **rebuild incremental** que reutiliza el **caché de Docker** para ser más rápido. Si una capa (layer) de Docker está corrupta, el auto-deploy la seguirá usando.

---

## ✅ La Solución: Rebuild SIN Caché

Necesitas hacer un **rebuild manual forzando a limpiar el caché de Docker**.

### PASO 1: Ir a Dockploy

1. Abrir panel de Dockploy
2. Login
3. Seleccionar proyecto "Paseo del Comercio"

### PASO 2: Hacer Rebuild Sin Caché

Busca una de estas opciones (depende de la versión de Dockploy):

**Opción A: Rebuild with options**
1. Click en "Deployments" o "Deploy"
2. Click en "⋮" (tres puntos) o "Options"
3. Seleccionar **"Rebuild without cache"** o **"Clean rebuild"**
4. Confirmar

**Opción B: Settings avanzados**
1. Click en "Settings"
2. Buscar "Build Options" o "Docker Options"
3. Activar **"No cache"** o **"--no-cache"**
4. Guardar
5. Ir a Deployments → Redeploy

**Opción C: Comando directo** (si Dockploy lo permite)
1. Buscar terminal o shell del proyecto
2. Ejecutar:
   ```bash
   docker-compose build --no-cache
   docker-compose up -d
   ```

### PASO 3: Esperar Build Completo

- ⏱️ Tardará más que un deploy normal (10-15 min)
- ✅ Está reconstruyendo TODO desde cero
- ✅ No reutiliza caché corrupto

### PASO 4: Verificar

1. Esperar que el contenedor esté **"Running"**
2. Ir a la app en producción
3. Recargar con `Ctrl+Shift+R`
4. Hacer login
5. Verificar que no hay error de `useState is not defined`

---

## 🔄 Después del Rebuild Sin Caché

Una vez solucionado, el **auto-deploy normal volverá a funcionar correctamente** porque:

1. ✅ El caché de Docker ahora está limpio
2. ✅ Los siguientes auto-deploys serán incrementales desde una base buena
3. ✅ No necesitarás hacer rebuild sin caché cada vez

**Solo necesitas rebuild sin caché cuando:**
- El build está corrupto
- Cambias el Dockerfile significativamente
- Cambias versiones de Node.js o dependencias base

---

## ⚙️ Configuración Recomendada para Evitar Builds Corruptos

### 1. Verificar .dockerignore (ya está bien ✅)

```
node_modules
.next
out
.env*.local
```

### 2. Verificar .gitignore (verificar que esté bien)

Asegurarse que estos NO estén en git:
```
node_modules/
.next/
out/
.env*.local
```

### 3. Variables de entorno en Dockploy

Verificar que estas estén configuradas correctamente:

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxx
CLERK_SECRET_KEY=sk_live_xxxxx
NEXT_PUBLIC_SUPABASE_URL=https://...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_APP_URL=https://paseodelcomercio.com
```

**⚠️ IMPORTANTE:** Si cambias variables de entorno, también necesitas hacer redeploy (el auto-deploy por push NO recoge cambios de variables).

---

## 📝 Flujo Correcto de Ahora en Adelante

### Para cambios normales de código:

1. ✅ `git push origin main`
2. ✅ Dockploy hace auto-deploy automáticamente
3. ✅ Esperar 5-10 min
4. ✅ Verificar que funcione

### Para cambios de variables de entorno:

1. ✅ Ir a Dockploy → Settings → Environment Variables
2. ✅ Cambiar las variables necesarias
3. ✅ Guardar
4. ✅ Ir a Deployments → **Redeploy manual**
5. ✅ Esperar que termine

### Para solucionar build corrupto:

1. ✅ Ir a Dockploy
2. ✅ **Rebuild without cache** (opción manual)
3. ✅ Esperar 10-15 min
4. ✅ Verificar que funcione

---

## ✅ Resumen

**Problema:** Auto-deploy no soluciona build corrupto  
**Causa:** Auto-deploy usa caché de Docker para ser rápido  
**Solución:** Rebuild manual sin caché en Dockploy (una sola vez)  
**Después:** Auto-deploy volverá a funcionar normalmente

---

**Última actualización:** 2026-04-22
