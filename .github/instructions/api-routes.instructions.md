---
applyTo: "pages/api/**"
---

# Reglas para API Routes

Estás editando un API route en `pages/api/`. Estas son thin controllers — su único trabajo es validar entrada, llamar un use-case y retornar la respuesta HTTP.

## Estructura obligatoria de una API route

```javascript
import { <useCase> } from '../../../src/features/<nombre>/application/use-cases/<accion>.use-case.js';

export default async function handler(req, res) {
  // 1. Validar método HTTP
  if (req.method !== 'GET') return res.status(405).end();

  // 2. Extraer y validar parámetros de entrada
  const { id } = req.query;
  if (!id) return res.status(400).json({ error: 'El campo id es requerido' });

  // 3. Llamar al use-case
  try {
    const result = await <useCase>({ id });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: 'Error interno del servidor' });
  }
}
```

## Lo que NUNCA debe estar aquí

- `createClient(...)` de Supabase — ese código va en `backend/supabase/config/client.js`
- `.from('tabla').select(...)` — eso va en `src/features/*/infrastructure/repositories/`
- Transformaciones de datos (`.map()`, `.filter()`, `.reduce()` con lógica de negocio) — va en el use-case
- Más de 40 líneas de código real (sin contar comentarios y líneas vacías)

## Si el archivo tiene comentario `// DEPRECADO`

Antes de modificarlo, buscar quién lo llama en el proyecto. Si nadie lo llama, anotar para eliminar. Si hay callers, migrarlos al endpoint correcto primero.

## Error de seguridad a evitar

NO retornar mensajes de error con detalles internos del sistema:
```javascript
// ❌ Expone información interna
return res.status(500).json({ error: error.message, stack: error.stack });

// ✅ Mensaje genérico al cliente
return res.status(500).json({ error: 'Error interno del servidor' });
```
