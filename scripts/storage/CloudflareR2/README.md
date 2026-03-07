# CloudflareR2 Scripts - Índice de Referencia

Scripts organizados por función para validar y verificar la migración R2 y flujos de imágenes.

---

## 📁 Estructura de Carpetas

### **verify-insert/** - Verificadores de Inserción/Upload
Scripts que validan el flujo de creación e inserción de imágenes con variantes.

- `verify-form-insert-update-r2-flows.js` - Verifica que los formularios (tienda, producto, etc.) insertan correctamente en R2
- `verify-variant-generation.js` - Valida la generación de 3 variantes (thumb, medium, large)
- `integration-test-variants.js` - Test de integración: endpoint → servicio → adapter → variantes

**Usar:**
```bash
npm run verify:forms-r2           # Validar flujos de formularios
npm run verify:variants          # Validar generación de variantes
npm run integration:variants     # Test integración completa
```

---

### **verify-edit/** - Verificadores de Edición/Actualización
Scripts que validan que al editar una imagen se elimina la anterior y se crea la nueva correctamente.

- `verify-edit-migrated-images-url-impact.js` - Valida que editar imagen cambia URL y visualización sigue segura

**Usar:**
```bash
npm run verify:edit-url-impact    # Validar impacto de ediciones
```

---

### **verify-delete/** - Verificadores de Eliminación
Scripts que validan que al eliminar se borra todo (original + variantes en R2 y BD).

- `verify-image-deletion-r2-flows.js` - Valida eliminación completa por flujo (tienda, producto, contacto, etc.)

**Usar:**
```bash
npm run verify:image-delete-flows # Validar eliminación completa
```

---

### **verify-database/** - Verificadores de BD y Persistencia
Scripts que consultan BD para validar que las imágenes y sus variantes están correctamente persistidas.

- `verify-migrated-db-images-visibility.js` - Valida que URLs en BD son válidas, proxificables y descargables
- `verify-db-variant-persistence.js` - Valida que se persisten original + 3 variantes en BD

**Usar:**
```bash
npm run verify:db-images-visibility      # Validar visibilidad/descarga de URLs
npm run verify:db-variant-persistence    # Validar persistencia de variantes
```

---

### **verify-frontend/** - Verificadores de Frontend/Proxy
Scripts que validan el flujo frontal de proxy y conversión de URLs.

- `verify-image-proxy-frontend-flow.js` - Valida que el frontend convierte URLs a proxy correctly

**Usar:**
```bash
npm run verify:image-proxy-flow   # Validar flujo proxy
```

---

### **verify-integrity/** - Verificadores de Integridad y Limpieza
Scripts que validan que no hayan residuos de lógica legacy en producción.

- `verify-zero-legacy-cleanup.js` - Escanea el proyecto y confirma cero residuos legacy

**Usar:**
```bash
npm run verify:zero-legacy       # Verificar cero legacy
```

---

### **verify-legacy/** - Verificadores de Compatibilidad Legacy
Scripts que validan soporte para URLs legacy (Contabo antiguas) en el sistema actual.

- `smoke-test-legacy-urls.js` - Test de compatibilidad con URLs legacy

**Usar:**
```bash
npm run smoke:legacy-urls        # Validar compatibilidad legacy
```

---

### **verify-cache/** - Verificadores de Cache
Scripts que validan la invalidación de cache y comportamiento en runtime.

- `verify-cache-invalidation-endpoints.js` - Valida invalidación de cache en endpoints
- `verify-image-cache-runtime.js` - Valida comportamiento de cache en runtime

**Usar:**
```bash
npm run verify:cache-endpoints   # Validar invalidación de cache
npm run verify:cache-runtime     # Validar cache en runtime
```

---

### **verify-phases/** - Verificadores Históricos de Fases
Scripts de fases históricas de la migración R2.

- `verify-phase-2-completion.js`
- `verify-phase-3-completion.js`
- `verify-phase-4-completion.js`
- `verify-phase-6-completion.js`

**Usar:**
```bash
npm run verify:phase-2          # Validar fase 2
npm run verify:phase-3          # Validar fase 3
npm run verify:phase-4          # Validar fase 4
npm run verify:phase-6          # Validar fase 6
```

---

### **audit/** - Auditoría General
Scripts de auditoría integral del sistema de almacenamiento.

- `audit-storage-integration.js` - Auditoría general de integración de storage

**Usar:**
```bash
npm run storage:audit           # Ejecutar auditoría general
```

---

## 🚀 Flujo de Verificación Recomendado

Para validar un ciclo completo CREATE → UPDATE → DELETE:

```bash
# 1. Validar inserción
npm run verify:forms-r2
npm run verify:variants
npm run integration:variants

# 2. Validar edición
npm run verify:edit-url-impact

# 3. Validar eliminación
npm run verify:image-delete-flows

# 4. Validar estado final
npm run verify:db-images-visibility
npm run verify:db-variant-persistence
npm run verify:zero-legacy
```

---

## 📊 Resumen de Cobertura

| Función | Tablas | Status |
|---|---|---|
| **Inserción** | productos, tiendas, plazoletas, organización, contactos, redes | ✅ 6/6 |
| **Edición** | Todas | ✅ 9/9 |
| **Eliminación** | Todas | ✅ 19/19 |
| **BD Sync** | Con variantes | ✅ 71.4%+ |
| **Legacy** | N/A | ✅ 0 residuos |

---

## 🔍 Búsqueda Rápida

🔎 **¿Quiero validar...?**
- ✅ que insertan imágenes → `verify-insert/`
- ✅ que se borra la anterior → `verify-edit/` + `verify-delete/`
- ✅ que se guardó en BD → `verify-database/`
- ✅ que el proxy funciona → `verify-frontend/`
- ✅ que no hay legacy → `verify-integrity/`

---

## 📝 Notas

- Los scripts usan **dotenv** para cargar credenciales de `.env.local`
- Todos los errores se loguean en console con contexto específico
- Los verificadores son **idempotentes** (pueden correr múltiples veces sin problemas)

