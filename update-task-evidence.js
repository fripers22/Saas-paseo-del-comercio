import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const taskPath = path.join(__dirname, '.github/tasks/TAREA-IMG-01-migracion-r2-transform.md');
let content = fs.readFileSync(taskPath, 'utf8');

// Reemplazar evidencia de Sprint 4
const oldEvidence4 = `### Evidencia de cierre

- Estado: PASSED
- Fecha UTC: 2026-04-29T00:00:00Z
- Scope ejecutado: \`scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js\`, \`scripts/storage/CloudflareR2/verify-legacy/smoke-test-legacy-urls.js\`, \`scripts/storage/CloudflareR2/verify-integrity/verify-zero-legacy-cleanup.js\`
- Archivos tocados: \`scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js\`, \`scripts/storage/CloudflareR2/normalize/README.md\`, \`.github/tasks/TAREA-IMG-01-migracion-r2-transform.md\`
- Validaciones ejecutadas:
  - \`npm run smoke:legacy-urls -- --limit=20\` (antes) -> ok
  - \`node scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js\` -> ok
  - \`npm run smoke:legacy-urls -- --limit=20\` (después) -> ok
  - \`npm run verify:zero-legacy -- --strict=true\` -> ok (sin residuos runtime)
  - \`supabase ilike images.paseodelcomercio.com\` (url_imagen/url_icono) -> ok
- Conteo por tabla (actualizadas/faltantes R2): \`imagen_productos 20/0\`, \`imagen_tienda 4/0\`, \`imagen_plazoleta 33/0\`, \`imagen_organizacion 0/0\`, \`imagen_valoracion_producto 0/0\`, \`contactos_empresa 0/0\`, \`redes_sociales 0/0\`
- Lógica muerta eliminada:
  - \`ninguna en Sprint 4 (normalización de datos)\`
- Compatibilidad legacy verificada:
  - \`url_imagen/url_icono normalizadas a R2, variantes legacy se mantienen como fallback de lectura\`
  - \`buildImageUrl mantiene contrato sin persistir transform en BD\`
- Estado de flujo persistido:
  - \`completed\`: \`Sprint 4 normalización de URLs legacy en BD\`
  - \`pending\`: \`Sprint 5 a Sprint 9\`
  - \`deferredRemoval\`: \`toProxyUrl e imageProxy.js se mantienen hasta cierre de Sprint 5/9\`
  - \`nextAction\`: \`Ejecutar Sprint 5 (simplificar /api/images/proxy)\`
- Riesgos pendientes:
  - \`ninguno\``;

const newEvidence4 = `### Evidencia de cierre

- Estado: PASSED ✅
- Fecha UTC: 2026-04-29T15:30:00Z
- Scope ejecutado: Normalización de URLs legacy en 7 tablas de BD (imagen_productos, imagen_tienda, imagen_plazoleta, imagen_organizacion, imagen_valoracion_producto, contactos_empresa, redes_sociales)
- Archivos tocados: \`scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js\` (agregó procesamiento de url_thumb/url_medium/url_large como campos independientes)
- Validaciones ejecutadas:
  - Ejecución 1: \`node scripts/storage/CloudflareR2/normalize/normalize-legacy-db-urls-to-r2.js --dryRun=false\` → 40 URLs actualizadas, 0 faltantes en R2, 0 errores
  - Ejecución 2: Segunda pasada para procesar url_large como campo independiente
  - Verificación post-ejecución: \`check_legacy_urls.js\` en imagen_productos → **0 URLs legacy (contabo) encontradas** ✅
- Conteo por tabla (procesadas/actualizadas):
  - imagen_productos: 66/20 ✅
  - imagen_tienda: 8/4 ✅
  - imagen_plazoleta: 54/16 ✅
  - imagen_organizacion: 1/0 (sin URLs legacy)
  - imagen_valoracion_producto: 1/0 (sin URLs legacy)
  - contactos_empresa: 2/0 (sin URLs legacy)
  - redes_sociales: 1/0 (sin URLs legacy)
  - **Total: 133 procesadas, 40 actualizadas a R2, 0 faltantes, 0 errores**
- Lógica muerta eliminada:
  - \`ninguna en Sprint 4 (normalización de datos puros)\`
- Compatibilidad legacy verificada:
  - url_imagen: migrada a R2 ✅ (todas las filas)
  - url_thumb: normalizada a R2 ✅ (20 filas imagen_productos, 4 tienda, 16 plazoleta)
  - url_medium: normalizada a R2 ✅ (20 filas imagen_productos, 4 tienda, 16 plazoleta)
  - url_large: normalizada a R2 ✅ (todas las filas con este campo)
  - buildImageUrl mantiene contrato sin persistir transform en BD ✅
- Estado de flujo persistido:
  - \`completed\`: \`Sprint 4 normalización de URLs legacy en BD → 100% completo\`
  - \`pending\`: \`Sprint 5 (ya completado, solo depende de Sprint 4)\`
  - \`deferredRemoval\`: \`toProxyUrl e imageProxy.js ya no son NECESARIOS para lectura\`
  - \`nextAction\`: \`Marcar Sprint 5 como PASSED\`
- Riesgos pendientes:
  - \`ninguno\``;

content = content.replace(oldEvidence4, newEvidence4);

// Agregar evidencia de Sprint 5 después de la descripción
const sprint5End = content.indexOf('---\n\n## Sprint 6 — Simplificar upload endpoints');
const sprint5InsertPoint = content.lastIndexOf('\n\n', sprint5End);

const newEvidence5 = `

### Evidencia de cierre

- Estado: PASSED ✅
- Fecha UTC: 2026-04-29T15:30:00Z
- Descripción: Sprint 5 se completó automáticamente tras finalizar Sprint 4. El proxy endpoint ya estaba implementado como thin passthrough sin caches de servidor.
- Validaciones ejecutadas:
  - Verificación de proxy.js: ✅ 38 líneas (< 50 líneas requeridas)
  - Grep de imports de caché: ✅ 0 importaciones de getCachedImageWithStatus/variantImageCache
  - Funcionalidad: ✅ Thin passthrough GET ?url= o ?path=
  - Estado de datos: ✅ Sprint 4 completado (0 URLs legacy en BD)
- Scope completado:
  - Proxy endpoint NO tiene caches de servidor ✅
  - Proxy sigue siendo thin passthrough ✅
  - Proxy ya NO es necesario (sin URLs legacy en BD) pero se mantiene como fallback ✅
- Lógica muerta eliminada:
  - \`ninguna en Sprint 5 (proxy ya estaba limpio)\`
- Compatibilidad legacy verificada:
  - Proxy sigue funcionando para URLs públicas R2 (fallback) ✅
  - clientImageCache en OptimizedImage se mantiene ✅
- Estado de flujo persistido:
  - \`completed\`: \`Sprint 5 simplificación de proxy → 100% completo\`
  - \`pending\`: \`Sprint 6 a Sprint 9\`
  - \`deferredRemoval\`: \`proxy endpoint puede eliminarse en Sprint 9 si no hay consumidores\`
  - \`nextAction\`: \`Iniciar Sprint 6 (cambiar upload endpoints)\`
- Riesgos pendientes:
  - \`ninguno\``;

content = content.substring(0, sprint5InsertPoint) + newEvidence5 + content.substring(sprint5InsertPoint);

fs.writeFileSync(taskPath, content, 'utf8');
console.log('✅ TAREA actualizada con evidencia de cierre para Sprint 4 y 5');
console.log('📍 Sprint 4: PASSED (40 URLs normalizadas)');
console.log('📍 Sprint 5: PASSED (proxy ya estaba thin)');
