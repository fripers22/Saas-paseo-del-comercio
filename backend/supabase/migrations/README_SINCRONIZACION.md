# 🎯 Sincronización Plazoletas ↔ Categorías

## ✅ Implementación Completada

### **1. Migración SQL**
📁 `backend/supabase/migrations/add_categoria_principal_plazoleta.sql`

**Acciones:**
- ✅ Agrega campo `categoria_principal_id` a tabla `plazoleta`
- ✅ Crea función `sincronizar_categoria_plazoleta()` que:
  - Busca categoría con mismo nombre de plazoleta
  - Si no existe, la crea automáticamente
  - Asigna `categoria_principal_id` a la plazoleta
- ✅ Crea trigger `trigger_sincronizar_categoria` que se ejecuta:
  - ANTES de INSERT en plazoleta
  - ANTES de UPDATE de nombre en plazoleta
- ✅ Sincroniza plazoletas existentes (si las hay)

**Cómo ejecutar:**
```sql
-- En Supabase SQL Editor, ejecutar todo el archivo:
-- backend/supabase/migrations/add_categoria_principal_plazoleta.sql
```

---

### **2. Backend Actualizado**

#### **Modelo: Plazoleta.model.js**
- ✅ Agregado `CATEGORIA_PRINCIPAL_ID` a columnas
- ✅ `getAllPlazoletas()` ahora incluye JOIN con tabla `categoria`
- ✅ `getPlazoletaById()` ahora incluye JOIN con tabla `categoria`

#### **Service: plazoletas.service.js**
- ✅ Mapea `categoria_principal_id` → `categoriaPrincipalId`
- ✅ Mapea datos de categoría relacionada (id, nombre, descripción)

---

### **3. Frontend Actualizado**

#### **BasicInfoSection.jsx (Formulario Crear Producto)**
**Antes:**
```jsx
<select name="categoria">
  {productCategories.map(cat => (
    <option value={cat.name}>{cat.name}</option>
  ))}
</select>
```

**Después:**
```jsx
import { usePlazoletas } from '@/shared/context/PlazoletasContext';

<select name="categoria_id">
  {plazoletas
    .filter(p => p.categoriaPrincipalId)
    .map(plazoleta => (
      <option value={plazoleta.categoriaPrincipalId}>
        {plazoleta.nombre} ({plazoleta.categoria.nombre})
      </option>
    ))
  }
</select>
```

**Ventajas:**
- ✅ Select de categorías se alimenta desde plazoletas
- ✅ Siempre sincronizado (plazoletas = categorías)
- ✅ Si admin crea plazoleta "Deportes", automáticamente aparece en el select

---

## 🔄 Flujo Completo

```
1. Admin crea plazoleta "Tecnología" en /admin/crear-plazoleta
   ↓
2. Trigger automático:
   - Busca categoría "Tecnología" → No existe
   - Crea categoría "Tecnología" (id: 5)
   - Asigna plazoleta.categoria_principal_id = 5
   ↓
3. Vendedor crea producto en /dashboard/crear-producto
   ↓
4. Select de categorías muestra:
   - Tecnología (desde plazoleta "Tecnología")
   - Comida (desde plazoleta "Food Court")
   - ...
   ↓
5. Vendedor selecciona "Tecnología" (categoria_id = 5)
   ↓
6. Producto queda vinculado a categoría 5
   ↓
7. En /category/technology → Se muestran tiendas con productos de categoria_id = 5
```

---

## 📋 Próximos Pasos

**Para que funcione completamente:**

1. **Ejecutar migración SQL en Supabase**
2. **Verificar que plazoletas tienen categoria_principal_id asignado**
3. **Probar flujo:**
   - Crear plazoleta nueva
   - Verificar que se crea categoría automáticamente
   - Crear producto y seleccionar categoría desde el dropdown
   - Verificar que producto tiene `categoria_id` correcto

---

## 🔍 Verificación

```sql
-- Ver plazoletas con sus categorías
SELECT 
  p.id as plazoleta_id,
  p.nombre as plazoleta_nombre,
  p.categoria_principal_id,
  c.nombre as categoria_nombre
FROM plazoleta p
LEFT JOIN categoria c ON c.id = p.categoria_principal_id
ORDER BY p.nombre;

-- Ver productos con sus categorías y plazoletas
SELECT 
  pr.id as producto_id,
  pr.nombre as producto_nombre,
  c.nombre as categoria_nombre,
  t.nombre_tienda as tienda_nombre,
  pl.nombre as plazoleta_nombre
FROM producto pr
JOIN categoria c ON c.id = pr.categoria_id
JOIN tienda t ON t.id = pr.tienda_id
JOIN plazoleta pl ON pl.id = t.id_ubicacion;
```
