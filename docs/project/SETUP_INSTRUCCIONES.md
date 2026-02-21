# 🗄️ SETUP: CREAR TABLA DE INTERACCIONES EN SUPABASE

## ⚡ RÁPIDO (5 minutos)

### Opción 1: Copiar y Pegar SQL (RECOMENDADO)

1. **Abre el archivo:**
   → `SETUP_INTERACCION_TABLE.sql`

2. **Ve a Supabase Dashboard:**
   → https://supabase.com/dashboard/projects

3. **Selecciona tu proyecto:**
   → "paseo_comercio" o similar

4. **Abre SQL Editor:**
   - Izquierda → "SQL Editor"
   - O directo: https://supabase.com/dashboard/project/_/sql/new

5. **Copia TODO el SQL:**
   - Abre `SETUP_INTERACCION_TABLE.sql`
   - Selecciona todo (Ctrl+A)
   - Copia (Ctrl+C)

6. **Pega en Supabase:**
   - En el editor SQL en blanco
   - Pega (Ctrl+V)

7. **Ejecuta:**
   - Click en botón azul "Run"
   - O atajo: Ctrl+Enter

8. **Verifica:**
   - Debe retornar ✅ sin errores
   - Si hay errores, probablemente la tabla ya existe (está bien)

---

## ✅ VERIFICAR QUE FUNCIONÓ

### En Supabase SQL Editor, ejecuta:

```sql
-- Verificar que existe la tabla
SELECT COUNT(*) as total FROM public.interaccion;

-- Debe retornar: total = 0 (tabla vacía, esto es normal)
```

Si retorna un número → ✅ **La tabla existe y funciona**

---

## 🎯 YA ESTÁ LISTO

Después de ejecutar el SQL:

✅ **La tabla `interaccion` está creada**
✅ **Los triggers están activos**
✅ **El tracking funciona automáticamente**

No necesitas hacer nada más. El sistema está listo para:
- Registrar visualizaciones
- Registrar compartidos
- Registrar clicks de WhatsApp
- ~~Actualizar automáticamente los contadores~~ ← AHORA SÍ FUNCIONA

---

## 🧪 PROBAR

1. **Crea un producto nuevo**
2. **Abre el modal del producto** (visualización)
3. **Haz click en "Compartir"**
4. **En Supabase, ejecuta:**

```sql
-- Ver últimas interacciones
SELECT * FROM public.interaccion 
ORDER BY fecha_creacion DESC 
LIMIT 10;

-- Ver contadores del producto
SELECT id, nombre, total_visualizaciones, total_compartidos, total_clicks_whatsapp
FROM public.producto
WHERE id = {ID_DEL_PRODUCTO_QUE_CREASTE}
ORDER BY fecha_actualizacion DESC
LIMIT 1;
```

**El contador debe haber aumentado** ✅

---

## ❓ SI ALGO FALLA

### Error: "Tabla ya existe"
✅ Está bien, significa que ya la creaste antes. Funciona igual.

### Error: "Referencia inválida a producto"
❌ La tabla `producto` no existe o tiene otro nombre.
Solución: Abre `SETUP_INTERACCION_TABLE.sql` y cambia `public.producto` por el nombre real.

### Error: "Permiso denegado"
❌ Tu usuario de Supabase no tiene permisos.
Solución: Usa la cuenta del propietario del proyecto.

### Los contadores no aumentan
❌ Los triggers no se ejecutaron.
Solución: Vuelve a copiar y ejecutar TODO el SQL (incluyendo los TRIGGERS).

---

## 📋 CHECKLIST FINAL

- [ ] Copié el SQL de `SETUP_INTERACCION_TABLE.sql`
- [ ] Entré a https://supabase.com/dashboard
- [ ] Seleccioné mi proyecto
- [ ] Abrí SQL Editor
- [ ] Pegué el SQL
- [ ] Ejecuté (Click Run)
- [ ] No hay errores (o dice "tabla ya existe")
- [ ] Los contadores ahora se actualizan automáticamente

---

**¿Hecho? Entonces ya está todo configurado. El tracking funciona.**
