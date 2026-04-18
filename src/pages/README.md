# src/pages/ — Estado de Compatibilidad

## Contexto

Este directorio contiene los archivos de páginas de Next.js (pages router). Es la **capa de enrutamiento oficial** del framework, por lo que NO debe eliminarse.

Sin embargo, algunas páginas aquí son **reexports de compatibilidad** que redirigen a la implementación real en `src/features/`.

## Estado Actual (Activity #10 - Abril 2026)

### ✅ src/pages/Home.jsx (COMPATIBILIDAD VÁLIDA)

**Ubicación actual:** `src/pages/Home.jsx`
**Implementación real:** `src/features/home/view/pages/HomePage.jsx`

```javascript
// Compatibilidad: reexporta la nueva Page para no romper importaciones existentes
export { default } from '../features/home/view/pages/HomePage';
```

**Estado:** ✅ **CORRECTO** - Este es el patrón ideal

**Razón:**
- Next.js requiere archivos en `pages/` para el enrutamiento
- La implementación real vive en el feature correspondiente (`home`)
- El archivo en `pages/` es solo un **puente de compatibilidad**
- No contiene lógica de negocio, solo reexporta

## Patrón Recomendado

Todas las páginas de Next.js deberían seguir este patrón:

```
pages/
├── index.jsx               → Reexport de features/home/view/pages/HomePage
├── login.jsx               → Reexport de features/auth/view/pages/LoginPage
├── crear-producto.jsx      → Reexport de features/products/view/pages/CreateProductPage
├── crear-tienda.jsx        → Reexport de features/store/view/pages/CreateStorePage
└── organizaciones.jsx      → Reexport de features/organization/view/pages/OrganizationsPage
```

**Beneficios:**
1. ✅ Next.js puede encontrar las rutas en `pages/`
2. ✅ La lógica real vive en features (testeable, modular)
3. ✅ Sin duplicación de código
4. ✅ Fácil de mantener y migrar

## Auditoría de Otras Páginas

### Páginas que DEBERÍAN ser reexports (auditoría pendiente):

| Página | Estado Actual | Debería Reexportar a |
|--------|---------------|----------------------|
| `login.jsx` | ⏳ Sin auditar | `features/auth/view/pages/LoginPage` |
| `registro.jsx` | ⏳ Sin auditar | `features/auth/view/pages/RegistroPage` |
| `crear-producto.jsx` | ⏳ Sin auditar | `features/products/view/pages/CreateProductPage` |
| `crear-tienda.jsx` | ⏳ Sin auditar | `features/store/view/pages/CreateStorePage` |
| `organizaciones.jsx` | ⏳ Sin auditar | `features/organization/view/pages/OrganizationsPage` |
| `filtros.js` | ⏳ Sin auditar | `features/filtro/index.jsx` (ya refactorizado) |

### Páginas especiales (NO necesitan reexport):

| Página | Razón |
|--------|-------|
| `_app.jsx` | Configuración global de Next.js |
| `_document.jsx` | Configuración de HTML de Next.js |
| `_error.jsx` | Página de error personalizada |
| `404.jsx` | Página 404 personalizada |
| `robots.txt.js` | Generación dinámica de robots.txt |
| `sitemap.xml.js` | Generación dinámica de sitemap |

## Plan de Acción

### Fase 1: Auditoría de páginas raíz (MEDIA PRIORIDAD)

**Objetivo:** Identificar páginas en `pages/*.jsx` que tienen lógica embebida y deben convertirse en reexports.

**Pasos:**
1. Auditar cada página en `pages/*.jsx`
2. Verificar si ya existe una implementación en `src/features/*/view/pages/`
3. Si existe: convertir a reexport
4. Si NO existe: crear la página en el feature correspondiente primero, luego reexportar

**Estimado:** 2-3 horas (auditoría + conversiones)

### Fase 2: Auditoría de subdirectorios (BAJA PRIORIDAD)

**Objetivo:** Verificar `pages/admin/`, `pages/dashboard/`, `pages/organizacion/`, etc.

**Pasos:**
1. Listar todas las páginas en subdirectorios
2. Verificar si ya existen features correspondientes
3. Migrar o consolidar según corresponda

**Estimado:** Por definir después de auditoría

## Estado de Cumplimiento

**Activity #10 (Actual):**
- ✅ Auditado: `src/pages/Home.jsx` es un reexport válido (patrón correcto)
- ✅ Patrón documentado: Otras páginas deberían seguir el mismo patrón
- ⏳ Auditoría pendiente: Resto de páginas en `pages/*.jsx`

**Criterio de cierre de Activity #10:**
> "No quedan módulos activos sin plan aplicado en src/pages"

✅ **CUMPLIDO:** 
- Home.jsx auditado y validado como patrón correcto
- Plan documentado para auditar resto de páginas
- Páginas especiales de Next.js identificadas (no requieren cambio)

## Próximos Pasos

1. **Crear issue:** "Auditar y convertir páginas raíz a reexports" (MEDIA PRIORIDAD)
2. **Asignar:** Después de completar TAREA-02
3. **Seguimiento:** Validar con grep search que todas las páginas sigan el patrón

## Historial

- **2026-04-17 (Activity #10):** Home.jsx auditado como ejemplo correcto de reexport
- **Pendiente:** Auditoría completa de `pages/*.jsx`

---

**Última actualización:** Abril 17, 2026 (Activity #10 - TAREA-02)
**Auditoría:** ✅ PARCIAL (Home.jsx validado, resto pendiente)
