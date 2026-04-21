---
name: solid-review
description: Revisa un archivo específico o una carpeta completa y verifica el cumplimiento de los 5 principios SOLID. Genera un reporte con violaciones encontradas y cómo corregirlas.
argument-hint: "[ruta del archivo o carpeta a revisar]"
---

Haz una revisión SOLID del archivo o carpeta `{{TARGET_PATH}}`.

## Instrucciones para el agente

### Paso 1: Leer el código

Leer el archivo o todos los archivos en la carpeta especificada. Si es una carpeta, priorizar en este orden:
1. Archivos en `view/` (componentes)
2. Archivos en `viewmodel/` (hooks)
3. Archivos en `application/` (use-cases)
4. Archivos en `infrastructure/` (repositories)

### Paso 2: Evaluar cada principio

Para cada archivo revisado, verificar:

**S — Single Responsibility**
- ¿El archivo tiene más de una responsabilidad?
- ¿Tiene más de 150 líneas de código real?
- ¿Mezcla acceso a datos con lógica de UI?

**O — Open/Closed**
- ¿Hay `if/else` o `switch` que crecería con nuevas funcionalidades?
- ¿Las constantes están centralizadas o dispersas?

**L — Liskov Substitution**
- ¿Las funciones retornan siempre la misma forma de datos?
- ¿Hay casos donde retorna `null`, `undefined` o una estructura diferente sin aviso?

**I — Interface Segregation**
- ¿Los componentes reciben más props de las que usan?
- ¿Los hooks retornan más valores de los que el caller necesita?

**D — Dependency Inversion**
- ¿El archivo importa `createClient` de Supabase directamente?
- ¿Los use-cases tienen imports directos de la BD?
- ¿Los componentes importan repositorios o servicios directamente?

### Paso 3: Generar reporte

```
## Revisión SOLID: {{TARGET_PATH}}

### S — Single Responsibility
- ✅ / ❌ [archivo]: [observación]

### O — Open/Closed
- ✅ / ❌ [archivo]: [observación]

### L — Liskov Substitution
- ✅ / ❌ [archivo]: [observación]

### I — Interface Segregation
- ✅ / ❌ [archivo]: [observación]

### D — Dependency Inversion
- ✅ / ❌ [archivo]: [observación]

### Correcciones prioritarias
1. [Corrección más urgente con ejemplo de código]
2. [Segunda corrección]
...

### Puntuación SOLID: X/5 principios respetados
```

### Paso 4: Si se pide, aplicar correcciones

Aplicar solo las correcciones acordadas explícitamente. No refactorizar más allá de lo revisado.
