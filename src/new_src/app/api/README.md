# app/api/ - Endpoints API

**Punto central de comunicación entre frontend y backend.**

Esta es la única capa que conecta tu aplicación con la base de datos.
Todo el frontend (componentes, hooks, services) llama a estos endpoints para obtener o guardar datos.

## 🎯 Qué va aquí

Archivos `route.js` que son el **puente entre frontend y base de datos**:
- Reciben peticiones HTTP desde el frontend (GET, POST, PUT, DELETE)
- Validan parámetros de entrada
- Se conectan a Supabase/BD para obtener o guardar datos
- Devuelven respuestas JSON al frontend

## 🔄 Flujo de Datos

```
Componente → Service → /api/endpoint → Supabase → /api/endpoint → Service → Componente
```

Ejemplo:
1. Usuario hace clic en "Ver productos"
2. `useProducts.js` llama a `productos.service.js`
3. El service hace `fetch('/api/productos')`
4. **Este endpoint** consulta Supabase
5. Devuelve los datos
6. El componente los muestra

## 📏 Límites Obligatorios

- **Máximo 40 líneas reales por archivo**
- Sin lógica de negocio
- Sin acceso directo a Supabase
- Sin queries SQL directas

## 📝 Estructura Correcta

```javascript
// app/api/productos/route.js

import { getSupabaseClient } from '@/backend/supabase/client';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    
    const supabase = getSupabaseClient();
    const { data, error } = await suproductos.service.js` llama a este endpoint.

## ⚡ Regla Fundamental

**NUNCA acceder a Supabase desde componentes, hooks o services del frontend.**

✅ Correcto:
```javascript
// components/productos/productos.service.js
export async function getProducts() {
  const res = await fetch('/api/productos');  // ← Llama al API
  return res.json();
}
```

❌ Incorrecto:
```javascript
// components/productos/useProducts.js
import { supabase } from '@/backend/supabase/client';  // ← NUNCA hacer esto
const { data } = await supabase.from('products').select();
```

**app/api/** es el guardián. Solo aquí se accede a la BD
      .from('products')
      .select('*')
      .eq('category', category);
    
    if (error) throw error;
    
    return Response.json({ data });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
```

El service en `components/productos/` llama a este endpoint.

## ⚠️ Seguridad

- Nunca exponer claves secretas en respuestas
- Validar TODOS los parámetros de entrada
- No retornar `error.stack` en producción
