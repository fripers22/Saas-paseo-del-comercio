# Auditoria Completa Por Archivo

Fecha: 2026-04-12T02:10:51.413Z UTC

Cobertura: .github, backend, components, docs, lib, pages, public, scripts, src, styles, __tests__.

## Resumen
- Total archivos auditados: 1174
- CRITICAL: 162
- HIGH: 46
- MEDIUM: 9
- OK: 481
- N/A: 476

## Detalle por archivo

| Archivo | Categoria | Lineas | Severidad | Hallazgos |
|---|---:|---:|---|---|
| .github/agent-tooling/README.md | other |  | N/A | - |
| .github/agent-tooling/config/dependency-cruiser.cjs | other | 56 | OK | - |
| .github/agent-tooling/config/jscpd.json | other |  | N/A | - |
| .github/agent-tooling/config/knip.json | other |  | N/A | - |
| .github/agent-tooling/config/semgrep.yml | other |  | N/A | - |
| .github/agent-tooling/reports/jscpd/.gitkeep | other |  | N/A | - |
| .github/agent-tooling/reports/jscpd/jscpd-report.json | other |  | N/A | - |
| .github/agents/refactorizacion-arquitectura.agent.md | other |  | N/A | - |
| .github/copilot-instructions.md | other |  | N/A | - |
| .github/instructions/api-routes.instructions.md | other |  | N/A | - |
| .github/instructions/feature-modules.instructions.md | other |  | N/A | - |
| .github/project-context/architecture-current-state.md | other |  | N/A | - |
| .github/project-context/architecture-full-audit.md | other |  | N/A | - |
| .github/project-context/architecture-path-inventory.md | other |  | N/A | - |
| .github/prompts/audit-feature.prompt.md | other |  | N/A | - |
| .github/prompts/create-feature-module.prompt.md | other |  | N/A | - |
| .github/prompts/refactor-api-route.prompt.md | other |  | N/A | - |
| .github/prompts/solid-review.prompt.md | other |  | N/A | - |
| .github/skills/api-route-refactoring/SKILL.md | other |  | N/A | - |
| .github/skills/dead-code-detector/SKILL.md | other |  | N/A | - |
| .github/skills/feature-module-creator/SKILL.md | other |  | N/A | - |
| .github/skills/naming-conventions/SKILL.md | other |  | N/A | - |
| .github/skills/service-layer-extraction/SKILL.md | other |  | N/A | - |
| .github/skills/solid-principles-checker/SKILL.md | other |  | N/A | - |
| .github/skills/task-completion-validator/SKILL.md | other |  | N/A | - |
| .github/tasks/TAREA-01-completar-features-mvvm.md | other |  | N/A | - |
| .github/tasks/TAREA-02-refactorizar-api-routes.md | other |  | N/A | - |
| .github/tasks/TAREA-03-consolidar-capa-datos.md | other |  | N/A | - |
| __tests__/cache.test.js | other | 209 | OK | - |
| __tests__/data-mapping.test.js | other | 163 | OK | - |
| __tests__/introduction-transitions.test.js | other | 8 | OK | - |
| __tests__/services.test.js | other | 153 | OK | - |
| backend/.env.example | other |  | N/A | - |
| backend/.env.local | other |  | N/A | - |
| backend/ESTRUCTURA.md | other |  | N/A | - |
| backend/README.md | other |  | N/A | - |
| backend/cache/CacheKeyBuilder.js | other | 195 | OK | - |
| backend/cache/CacheManager.js | other | 243 | OK | - |
| backend/cache/imageStorageCache.js | other | 203 | OK | - |
| backend/cache/variantImageCache.js | other | 208 | OK | - |
| backend/cloudflare_r2/config.js | other | 129 | OK | - |
| backend/epayco/README.md | other |  | N/A | - |
| backend/epayco/application/dto/access-check.dto.js | other | 1 | OK | - |
| backend/epayco/application/dto/create-checkout.dto.js | other | 1 | OK | - |
| backend/epayco/application/dto/webhook-event.dto.js | other | 1 | OK | - |
| backend/epayco/application/use-cases/cancel-subscription.use-case.js | other | 1 | OK | - |
| backend/epayco/application/use-cases/create-checkout.use-case.js | other | 1 | OK | - |
| backend/epayco/application/use-cases/handle-webhook.use-case.js | other | 1 | OK | - |
| backend/epayco/application/use-cases/sync-subscription-status.use-case.js | other | 1 | OK | - |
| backend/epayco/domain/entities/payment.entity.js | other | 1 | OK | - |
| backend/epayco/domain/entities/subscription.entity.js | other | 1 | OK | - |
| backend/epayco/domain/services/subscription-access.service.js | other | 1 | OK | - |
| backend/epayco/domain/value-objects/payment-status.vo.js | other | 1 | OK | - |
| backend/epayco/domain/value-objects/plan-cycle.vo.js | other | 1 | OK | - |
| backend/epayco/infrastructure/config/env.js | other | 1 | OK | - |
| backend/epayco/infrastructure/persistence/payment-events.repository.js | other | 1 | OK | - |
| backend/epayco/infrastructure/persistence/payments.repository.js | other | 1 | OK | - |
| backend/epayco/infrastructure/persistence/sql/001_epayco_user_subscription_schema.sql | other |  | N/A | - |
| backend/epayco/infrastructure/persistence/sql/README_AJUSTES_BD_PASARELA.md | other |  | N/A | - |
| backend/epayco/infrastructure/persistence/subscriptions.repository.js | other | 1 | OK | - |
| backend/epayco/infrastructure/providers/epayco-client.js | other | 1 | OK | - |
| backend/epayco/infrastructure/providers/epayco-signature.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/access-check.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/checkout-confirm.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/checkout-create.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/health.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/index.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/plans.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/subscription-cancel.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/subscription-current.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/adapters/nextjs/webhook.adapter.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/controllers/access.controller.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/controllers/checkout.controller.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/controllers/subscription.controller.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/controllers/webhook.controller.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/middlewares/auth.middleware.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/middlewares/idempotency.middleware.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/middlewares/subscription-guard.middleware.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/routes/access.routes.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/routes/checkout.routes.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/routes/subscription.routes.js | other | 1 | OK | - |
| backend/epayco/interfaces/http/routes/webhook.routes.js | other | 1 | OK | - |
| backend/epayco/shared/constants/payment-status.constants.js | other | 1 | OK | - |
| backend/epayco/shared/constants/plan.constants.js | other | 1 | OK | - |
| backend/epayco/shared/constants/roles.constants.js | other | 1 | OK | - |
| backend/epayco/shared/errors/payment.errors.js | other | 1 | OK | - |
| backend/epayco/shared/utils/dates.js | other | 1 | OK | - |
| backend/epayco/shared/utils/money.js | other | 1 | OK | - |
| backend/migrations/create-interaccion-table.js | other | 155 | OK | - |
| backend/node-cache/CACHE_ARCHITECTURE.md | other |  | N/A | - |
| backend/node-cache/QUICKSTART.md | other |  | N/A | - |
| backend/node-cache/UnifiedImageCache.js | other | 1 | OK | - |
| backend/node-cache/dataCache.js | other | 359 | OK | - |
| backend/node-cache/imageCache.js | other | 151 | OK | - |
| backend/scripts/node-cache/README.md | script |  | N/A | - |
| backend/scripts/node-cache/bulk-download-cache-verification.js | script | 214 | CRITICAL | from-outside-repository |
| backend/scripts/node-cache/diagnose-cache-system.js | script | 470 | CRITICAL | from-outside-repository |
| backend/scripts/node-cache/measure-cache-performance.js | script | 225 | CRITICAL | from-outside-repository |
| backend/scripts/node-cache/verify-cache-functionality.js | script | 287 | CRITICAL | from-outside-repository |
| backend/scripts/security/security_audit.sh | script |  | N/A | - |
| backend/scripts/sql/diagnostics/DIAGNOSTICO_ESTADISTICAS.sql | script |  | N/A | - |
| backend/scripts/sql/setup/SETUP_INTERACCION_TABLE.sql | script |  | N/A | - |
| backend/scripts/sql/setup/SETUP_TIENDA_TRIGGERS.sql | script |  | N/A | - |
| backend/scripts/sql/triggers/VERIFICAR_TRIGGERS.sql | script |  | N/A | - |
| backend/scripts/storage/r2/test-r2-connection.js | script | 135 | OK | - |
| backend/storage/image-config.js | other | 133 | OK | - |
| backend/storage/image-processor.js | other | 221 | OK | - |
| backend/supabase/README.md | other |  | N/A | - |
| backend/supabase/config/database.connection.config.js | other | 206 | CRITICAL | from-outside-repository |
| backend/supabase/config/supabase.client.config.js | other | 166 | CRITICAL | from-outside-repository |
| backend/supabase/config/validation.limits.js | other | 102 | OK | - |
| backend/supabase/migrations/001_add_image_variants.sql | other |  | N/A | - |
| backend/supabase/migrations/002_backup_before_migration.sql | other |  | N/A | - |
| backend/supabase/migrations/003_add_firebase_user_id_column.sql | other |  | N/A | - |
| backend/supabase/models/ORGANIZACION_COMPLETA.md | other |  | N/A | - |
| backend/supabase/models/README.md | other |  | N/A | - |
| backend/supabase/models/categoria/Categoria.model.js | other | 141 | OK | - |
| backend/supabase/models/categoria/README.md | other |  | N/A | - |
| backend/supabase/models/contacto-empresa/ContactoEmpresa.model.js | other | 162 | OK | - |
| backend/supabase/models/equipo_marketing/EquipoMarketing.model.js | other | 157 | OK | - |
| backend/supabase/models/equipo_marketing/EquipoMarketingConfig.model.js | other | 119 | OK | - |
| backend/supabase/models/estadisticas/ACTUALIZACION_MODELOS.md | other |  | N/A | - |
| backend/supabase/models/estadisticas/EstadisticasDiarias.model.js | other | 272 | OK | - |
| backend/supabase/models/estadisticas/README.md | other |  | N/A | - |
| backend/supabase/models/estadisticas/index.js | other | 22 | OK | - |
| backend/supabase/models/etiquetas/EtiquetaProducto.model.js | other | 38 | OK | - |
| backend/supabase/models/etiquetas/EtiquetaTienda.model.js | other | 65 | OK | - |
| backend/supabase/models/etiquetas/README.md | other |  | N/A | - |
| backend/supabase/models/horario/Horario.model.js | other | 156 | OK | - |
| backend/supabase/models/horario/README.md | other |  | N/A | - |
| backend/supabase/models/imagenes/ImagenPlazoleta.model.js | other | 48 | OK | - |
| backend/supabase/models/imagenes/ImagenProductos.model.js | other | 45 | OK | - |
| backend/supabase/models/imagenes/ImagenTienda.model.js | other | 65 | OK | - |
| backend/supabase/models/imagenes/ImagenValoracionProducto.model.js | other | 165 | OK | - |
| backend/supabase/models/imagenes/README.md | other |  | N/A | - |
| backend/supabase/models/index.js | other | 62 | OK | - |
| backend/supabase/models/notificacion/Notificacion.model.js | other | 498 | OK | - |
| backend/supabase/models/notificacion/README.md | other |  | N/A | - |
| backend/supabase/models/organizacion/ImagenOrganizacion.model.js | other | 301 | OK | - |
| backend/supabase/models/organizacion/MiembroOrganizacion.model.js | other | 268 | OK | - |
| backend/supabase/models/organizacion/Organizacion.model.js | other | 318 | OK | - |
| backend/supabase/models/organizacion/README.md | other |  | N/A | - |
| backend/supabase/models/plazoleta/Plazoleta.model.js | other | 187 | OK | - |
| backend/supabase/models/plazoleta/README.md | other |  | N/A | - |
| backend/supabase/models/producto/Caracteristicas.model.js | other | 60 | OK | - |
| backend/supabase/models/producto/Product.model.js | other | 452 | OK | - |
| backend/supabase/models/producto/README.md | other |  | N/A | - |
| backend/supabase/models/redes-sociales/RedesSociales.model.js | other | 162 | OK | - |
| backend/supabase/models/roles/README.md | other |  | N/A | - |
| backend/supabase/models/roles/Roles.model.js | other | 190 | OK | - |
| backend/supabase/models/tienda/README.md | other |  | N/A | - |
| backend/supabase/models/tienda/Store.model.js | other | 341 | OK | - |
| backend/supabase/models/usuario/README.md | other |  | N/A | - |
| backend/supabase/models/usuario/Usuario.model.js | other | 275 | OK | - |
| backend/supabase/models/valoraciones/README.md | other |  | N/A | - |
| backend/supabase/models/valoraciones/ValoracionProducto.model.js | other | 64 | OK | - |
| backend/supabase/services/contactos-empresa.service.js | other | 162 | OK | - |
| backend/supabase/services/equipo_marketing/equipoMarketing.service.js | other | 244 | OK | - |
| backend/supabase/services/organizacion/README.md | other |  | N/A | - |
| backend/supabase/services/organizacion/miembro.service.js | other | 224 | OK | - |
| backend/supabase/services/organizacion/organizacion.service.js | other | 593 | OK | - |
| backend/supabase/services/plazoletas.service.js | other | 271 | OK | - |
| backend/supabase/services/products.service.js | other | 965 | OK | - |
| backend/supabase/services/redes-sociales.service.js | other | 162 | OK | - |
| backend/supabase/services/store.service.js | other | 76 | OK | - |
| backend/supabase/services/stores.service.js | other | 350 | OK | - |
| backend/supabase/utils/database.utils.js | other | 427 | CRITICAL | from-outside-repository |
| components/AdminRoute.jsx | other | 94 | HIGH | fetch-in-view-layer |
| components/Filtros/FilterSidebar.jsx | other | 420 | CRITICAL | forbidden-shared-data-import |
| components/Filtros/ProductGrid.jsx | other | 110 | OK | - |
| components/Filtros/StoresCarousel.jsx | other | 238 | OK | - |
| components/ImageLoader.jsx | other | 1 | OK | - |
| components/OptimizedImage.jsx | other | 294 | CRITICAL | from-outside-repository |
| components/ProtectedRoute.jsx | other | 73 | OK | - |
| docs/PROXY_OPTIMIZATION_GUIDE.md | docs |  | N/A | - |
| docs/analysis/cards/CARD-STYLES-ANALYSIS.md | docs |  | N/A | - |
| docs/analysis/cards/CONSOLIDATION_SUMMARY.md | docs |  | N/A | - |
| docs/analysis/estadisticas/DIAGNOSTICO_ESTADISTICAS_README.md | docs |  | N/A | - |
| docs/analysis/kpis/DIAGNOSTICO_KPIS_CERO.md | docs |  | N/A | - |
| docs/analysis/reports/card-styles-report.json | docs |  | N/A | - |
| docs/docker/DOCKER-README.md | docs |  | N/A | - |
| docs/docker/QUICKSTART-DOCKER.md | docs |  | N/A | - |
| docs/docker/SUMMARY-DOCKER.md | docs |  | N/A | - |
| docs/frontend/debug/DEBUG-DROPDOWN-SPACING.md | docs |  | N/A | - |
| docs/frontend/debug/DROPDOWN-DEBUG-GUIDE.md | docs |  | N/A | - |
| docs/frontend/mobile/MOBILE_MODAL_SPECS.md | docs |  | N/A | - |
| docs/frontend/responsive/PROBLEMA_RESPONSIVE_HOME.md | docs |  | N/A | - |
| docs/getting-started/COMIENZA_AQUI.md | docs |  | N/A | - |
| docs/guia-flujo-imagenes-r2-hibrido.md | docs |  | N/A | - |
| docs/project/GUIA_ARCHIVOS.md | docs |  | N/A | - |
| docs/project/LOGS_REFERENCE.md | docs |  | N/A | - |
| docs/project/RESUMEN_IMPLEMENTACION.md | docs |  | N/A | - |
| docs/project/SETUP_INSTRUCCIONES.md | docs |  | N/A | - |
| docs/security/SERVER_SEGURIDAD.md | docs |  | N/A | - |
| docs/security/security_checklist.md | docs |  | N/A | - |
| docs/tracking/STATUS_TRACKING_SYSTEM.md | docs |  | N/A | - |
| docs/tracking/TRACKING_DIAGNOSTICO.md | docs |  | N/A | - |
| docs/tracking/TRACKING_SOLUCION.md | docs |  | N/A | - |
| lib/logger.js | other | 110 | OK | - |
| lib/navigation.js | other | 131 | OK | - |
| lib/storage/ImageStorageService.js | other | 335 | CRITICAL | from-outside-repository |
| lib/storage/adapters/CloudflareR2Adapter.js | other | 702 | OK | - |
| lib/storage/config.js | other | 150 | OK | - |
| lib/supabaseClient.js | other | 37 | OK | - |
| pages/404.jsx | other | 177 | OK | - |
| pages/_app.jsx | other | 187 | CRITICAL | forbidden-shared-data-import |
| pages/_document.jsx | other | 19 | OK | - |
| pages/_error.jsx | other | 363 | OK | - |
| pages/admin/agregar-producto.jsx | other | 19 | OK | - |
| pages/admin/crear-plazoleta.jsx | other | 21 | OK | - |
| pages/admin/equipo-marketing.jsx | other | 21 | OK | - |
| pages/admin/gestionar-contactos.jsx | other | 21 | OK | - |
| pages/admin/gestionar-redes-sociales.jsx | other | 21 | OK | - |
| pages/api/_lib/auth-helpers.js | api-route | 106 | CRITICAL | over-limit(40) |
| pages/api/_middleware/auth.js | api-route | 176 | CRITICAL | over-limit(40) |
| pages/api/admin/dashboard.js | api-route | 58 | CRITICAL | over-limit(40) |
| pages/api/admin/productos.js | api-route | 335 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/auth/logout.js | api-route | 79 | CRITICAL | over-limit(40) |
| pages/api/cache/invalidate-footer.js | api-route | 75 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/cache/invalidate.js | api-route | 156 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/cache/stats.js | api-route | 137 | CRITICAL | over-limit(40) |
| pages/api/cardsproductos/index.js | api-route | 245 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/categorias/index.js | api-route | 39 | HIGH | error.stack-in-api |
| pages/api/contactos-empresa/create.js | api-route | 86 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/contactos-empresa/delete/[id].js | api-route | 78 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/contactos-empresa/get-all.js | api-route | 63 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/contactos-empresa/update/[id].js | api-route | 115 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/debug-tiendas.js | api-route | 141 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/debug/buscar-tiendas.js | api-route | 95 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/debug-historico.js | api-route | 175 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/debug/diagnostico-dashboard.js | api-route | 192 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/debug/diagnostico-fechas.js | api-route | 98 | CRITICAL | over-limit(40) |
| pages/api/debug/diagnostico-usuario.js | api-route | 151 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/estadisticas-status.js | api-route | 115 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/health.js | api-route | 113 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/investigar-productos.js | api-route | 89 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/schema-interaccion.js | api-route | 54 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/schema-usuario.js | api-route | 69 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/simular-dashboard.js | api-route | 99 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/debug/test-db.js | api-route | 118 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/debug/test-kpis.js | api-route | 149 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/test-tienda-trigger.js | api-route | 122 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/tracking-status.js | api-route | 94 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/debug/vincular-usuario.js | api-route | 165 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/equipo-marketing/config.js | api-route | 99 | CRITICAL | over-limit(40) |
| pages/api/equipo-marketing/members.js | api-route | 99 | CRITICAL | over-limit(40) |
| pages/api/equipo-marketing/members/[id].js | api-route | 137 | CRITICAL | over-limit(40) |
| pages/api/equipo-marketing/upload-image.js | api-route | 116 | CRITICAL | over-limit(40) |
| pages/api/estadisticas/batch.js | api-route | 153 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/estadisticas/historico.js | api-route | 269 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/estadisticas/kpis.js | api-route | 232 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/estadisticas/productos/top.js | api-route | 185 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/etiquetas/index.js | api-route | 36 | OK | - |
| pages/api/horarios/index.js | api-route | 36 | OK | - |
| pages/api/imagenes/delete.js | api-route | 97 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/imagenes/index.js | api-route | 36 | OK | - |
| pages/api/imagenes/upload.js | api-route | 170 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/images/proxy.js | api-route | 415 | CRITICAL | over-limit(40) |
| pages/api/images/signed.js | api-route | 76 | CRITICAL | over-limit(40) |
| pages/api/images/stats.js | api-route | 64 | CRITICAL | over-limit(40) |
| pages/api/images/upload-with-variants.js | api-route | 207 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/intro-images.js | api-route | 58 | CRITICAL | over-limit(40) |
| pages/api/lib/getUsuarioByClerkId.js | api-route | 75 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/miembros/[id]/aceptar.js | api-route | 115 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/miembros/[id]/rechazar.js | api-route | 115 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/notificaciones/[id].js | api-route | 122 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/notificaciones/index.js | api-route | 88 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/notificaciones/stream.js | api-route | 113 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/organizaciones/[id].js | api-route | 593 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/imagenes.js | api-route | 319 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/miembros/[memberId].js | api-route | 344 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/organizaciones/[id]/miembros/[memberId]/aceptar.js | api-route | 43 | CRITICAL | over-limit(40) |
| pages/api/organizaciones/[id]/miembros/[memberId]/rechazar.js | api-route | 43 | CRITICAL | over-limit(40) |
| pages/api/organizaciones/[id]/miembros/[memberId]/reenviar.js | api-route | 176 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/miembros/index.js | api-route | 357 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/tiendas-miembros.js | api-route | 182 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/organizaciones/[id]/tiendas-publico.js | api-route | 244 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/organizaciones/[id]/tiendas/index.js | api-route | 268 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/organizaciones/by-anfitrion.js | api-route | 74 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/organizaciones/index.js | api-route | 261 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/organizaciones/miembros/by-usuario.js | api-route | 94 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/organizaciones/search.js | api-route | 116 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/organizaciones/tipos.js | api-route | 65 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/payments/epayco/README.md | api-route |  | N/A | - |
| pages/api/payments/epayco/_bridge/access-check.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/checkout-confirm.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/checkout-create.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/health.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/index.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/plans.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/subscription-cancel.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/subscription-current.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/_bridge/webhook.bridge.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/access/check.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/checkout/confirm.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/checkout/create.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/health.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/plans/index.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/subscription/cancel.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/subscription/current.js | api-route | 1 | OK | - |
| pages/api/payments/epayco/webhook/index.js | api-route | 1 | OK | - |
| pages/api/plazoletas/[id].js | api-route | 238 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/plazoletas/create.js | api-route | 194 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/plazoletas/get-all.js | api-route | 95 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/products/[id].js | api-route | 195 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/products/[id]/reviews.js | api-route | 529 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/products/[id]/suggestions.js | api-route | 269 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/products/create.js | api-route | 183 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/products/increment-view.js | api-route | 106 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/products/index.js | api-route | 158 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/redes-sociales/create.js | api-route | 86 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/redes-sociales/delete/[id].js | api-route | 78 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/redes-sociales/get-all.js | api-route | 63 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/redes-sociales/update/[id].js | api-route | 115 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/search/index.js | api-route | 380 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/stats-kpis.js | api-route | 86 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/test-stats.js | api-route | 4 | OK | - |
| pages/api/test.js | api-route | 11 | OK | - |
| pages/api/tiendas/[id].js | api-route | 172 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id]/delete.js | api-route | 229 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id]/productos/count.js | api-route | 60 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id]/update.js | api-route | 406 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/by-user.js | api-route | 190 | CRITICAL | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/tiendas/check-limit.js | api-route | 62 | CRITICAL | over-limit(40) |
| pages/api/tiendas/crear.js | api-route | 429 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/tiendas/index.js | api-route | 198 | CRITICAL | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/upload/image.js | api-route | 135 | CRITICAL | over-limit(40) |
| pages/api/upload/producto-imagen.js | api-route | 211 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/api/usuarios/[id].js | api-route | 76 | CRITICAL | over-limit(40) |
| pages/api/usuarios/buscar.js | api-route | 133 | CRITICAL | over-limit(40), from-outside-repository |
| pages/api/usuarios/has-role.js | api-route | 79 | CRITICAL | over-limit(40) |
| pages/api/usuarios/is-admin.js | api-route | 123 | CRITICAL | over-limit(40) |
| pages/api/usuarios/me.js | api-route | 80 | CRITICAL | over-limit(40) |
| pages/api/usuarios/sync.js | api-route | 248 | CRITICAL | over-limit(40), error.stack-in-api |
| pages/crear-producto.jsx | other | 6 | OK | - |
| pages/crear-tienda.jsx | other | 265 | HIGH | fetch-in-view-layer |
| pages/dashboard/index.jsx | other | 35 | OK | - |
| pages/filtros.js | other | 3 | OK | - |
| pages/index-fixed.jsx.backup | other |  | MEDIUM | legacy-backup-file |
| pages/index.jsx | other | 81 | OK | - |
| pages/index.jsx.backup | other |  | MEDIUM | legacy-backup-file |
| pages/login.jsx | other | 259 | OK | - |
| pages/organizacion/[organizacionId].jsx | other | 48 | OK | - |
| pages/organizaciones.jsx | other | 64 | OK | - |
| pages/plazoleta/[plazoletaId].jsx | other | 34 | OK | - |
| pages/producto/[id].jsx | other | 240 | HIGH | fetch-in-view-layer |
| pages/registro.jsx | other | 14 | OK | - |
| pages/robots.txt.js | other | 21 | OK | - |
| pages/sitemap.xml.js | other | 35 | OK | - |
| pages/store/[storeId].jsx | other | 14 | OK | - |
| pages/tienda/[storeId].jsx | other | 14 | OK | - |
| public/assets/IconsButtonsHome/computadora.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/concesionario.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/deportes.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/esmalte.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/juguetes.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/llave.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/lupa.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/medicina.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/muebles.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/pizza.svg | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/plano1.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/plano2.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/planos.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/ropa.avif | public-asset |  | N/A | - |
| public/assets/IconsButtonsHome/tienda.avif | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/difuminada2.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/fachada.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/fachadamobile.avif | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/interior-mobile.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/interior.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/intro/desktop/dron.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/intro/desktop/transeunte.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/intro/mobile/dron.png | public-asset |  | N/A | - |
| public/assets/ImagesBackgroundHome/intro/mobile/transeunte.png | public-asset |  | N/A | - |
| public/assets/StoreLogos/default-logo.svg | public-asset |  | N/A | - |
| public/assets/StoreLogos/dona-marta-logo.svg | public-asset |  | N/A | - |
| public/assets/StoreLogos/tienda-prueba-logo.svg | public-asset |  | N/A | - |
| public/assets/animations/calendar.gif | public-asset |  | N/A | - |
| public/assets/backgrounds/back1.avif | public-asset |  | N/A | - |
| public/assets/backgrounds/default-banner.jpg | public-asset |  | N/A | - |
| public/assets/backgrounds/doña.jpg | public-asset |  | N/A | - |
| public/assets/backgrounds/doña_marta.png | public-asset |  | N/A | - |
| public/assets/backgrounds/fachada_con_png.png | public-asset |  | N/A | - |
| public/assets/backgrounds/fachada_dentro.png | public-asset |  | N/A | - |
| public/assets/backgrounds/fachada_mobile.png | public-asset |  | N/A | - |
| public/assets/brand-icons/D_NQ_NP_604745-CBT81963794470_022025-O.webp | public-asset |  | N/A | - |
| public/assets/brand-icons/abajo.png | public-asset |  | N/A | - |
| public/assets/brand-icons/adidas.png | public-asset |  | N/A | - |
| public/assets/brand-icons/apple.png | public-asset |  | N/A | - |
| public/assets/brand-icons/arriba.png | public-asset |  | N/A | - |
| public/assets/brand-icons/bajar.png | public-asset |  | N/A | - |
| public/assets/brand-icons/bucks .png | public-asset |  | N/A | - |
| public/assets/brand-icons/col.webp | public-asset |  | N/A | - |
| public/assets/brand-icons/colo.png | public-asset |  | N/A | - |
| public/assets/brand-icons/comidaback.avif | public-asset |  | N/A | - |
| public/assets/brand-icons/default.png | public-asset |  | N/A | - |
| public/assets/brand-icons/dominocs.png | public-asset |  | N/A | - |
| public/assets/brand-icons/istockphoto-2056360687-612x612.jpg | public-asset |  | N/A | - |
| public/assets/brand-icons/lg.png | public-asset |  | N/A | - |
| public/assets/brand-icons/mac.png | public-asset |  | N/A | - |
| public/assets/brand-icons/nike.png | public-asset |  | N/A | - |
| public/assets/brand-icons/omega.jfif | public-asset |  | N/A | - |
| public/assets/brand-icons/puma.png | public-asset |  | N/A | - |
| public/assets/brand-icons/reebok.png | public-asset |  | N/A | - |
| public/assets/brand-icons/samsung.png | public-asset |  | N/A | - |
| public/assets/brand-icons/sony.png | public-asset |  | N/A | - |
| public/assets/brand-icons/starito.png | public-asset |  | N/A | - |
| public/assets/brand-icons/sub.png | public-asset |  | N/A | - |
| public/assets/brand-icons/subir.png | public-asset |  | N/A | - |
| public/assets/categories/automotriz.png | public-asset |  | N/A | - |
| public/assets/categories/belleza.jpeg | public-asset |  | N/A | - |
| public/assets/categories/comidas.png | public-asset |  | N/A | - |
| public/assets/categories/deportes.jpeg | public-asset |  | N/A | - |
| public/assets/categories/hogar.jpeg | public-asset |  | N/A | - |
| public/assets/categories/juguetes.png | public-asset |  | N/A | - |
| public/assets/categories/moda.png | public-asset |  | N/A | - |
| public/assets/categories/salud.jpeg | public-asset |  | N/A | - |
| public/assets/categories/servicios.jpeg | public-asset |  | N/A | - |
| public/assets/categories/tecnologia.png | public-asset |  | N/A | - |
| public/assets/equipo/fabian.png | public-asset |  | N/A | - |
| public/assets/equipo/gmail.webp | public-asset |  | N/A | - |
| public/assets/equipo/ig.jpg | public-asset |  | N/A | - |
| public/assets/equipo/ig.png | public-asset |  | N/A | - |
| public/assets/equipo/maria.jpeg | public-asset |  | N/A | - |
| public/assets/equipo/miguel.jpeg | public-asset |  | N/A | - |
| public/assets/equipo/sofia.jpeg | public-asset |  | N/A | - |
| public/assets/equipo/wsp.avif | public-asset |  | N/A | - |
| public/assets/equipo/wsp.png | public-asset |  | N/A | - |
| public/assets/facades/README.md | public-asset |  | N/A | - |
| public/assets/facades/fachada_tienda.png | public-asset |  | N/A | - |
| public/assets/facades/fachada_tienda_mobile.png | public-asset |  | N/A | - |
| public/assets/facades/placeholder-tecnologia.svg | public-asset |  | N/A | - |
| public/assets/fondocards/fautos.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fbelleza.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fcomidas.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fdeportes.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fhogar.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fjuguetes.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fropa.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fsalud.avif | public-asset |  | N/A | - |
| public/assets/fondocards/fservicios.avif | public-asset |  | N/A | - |
| public/assets/fondocards/ftecnologia.avif | public-asset |  | N/A | - |
| public/assets/fonts/optima/Optima Medium 550.ttf | public-asset |  | N/A | - |
| public/assets/loading/cargando.gif | public-asset |  | N/A | - |
| public/assets/logo/logo-paseo.jpeg | public-asset |  | N/A | - |
| public/assets/logo/logo.jpeg | public-asset |  | N/A | - |
| public/assets/redes_sociales/facebook.png | public-asset |  | N/A | - |
| public/assets/redes_sociales/gmail-real.svg | public-asset |  | N/A | - |
| public/assets/redes_sociales/gmail.svg | public-asset |  | N/A | - |
| public/assets/redes_sociales/instagram.png | public-asset |  | N/A | - |
| public/assets/redes_sociales/instagram.svg | public-asset |  | N/A | - |
| public/assets/redes_sociales/tiktok.png | public-asset |  | N/A | - |
| public/assets/redes_sociales/whatsapp.png | public-asset |  | N/A | - |
| public/assets/redes_sociales/whatsapp.svg | public-asset |  | N/A | - |
| public/clean-cache.js | public-asset | 49 | OK | - |
| public/favicon.ico | public-asset |  | N/A | - |
| public/favicon.ico.backup | public-asset |  | MEDIUM | legacy-backup-file |
| public/favicon.jpeg | public-asset |  | N/A | - |
| public/manual.pdf | public-asset |  | N/A | - |
| scripts/cache/check-server-cache.js | script | 124 | OK | - |
| scripts/cache/clear-all-cache.js | script | 39 | OK | - |
| scripts/check-usuario-schema.mjs | script | 163 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/data-quality/check-products-without-name.js | script | 135 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/diagnostics/dashboard/debug-dashboard.js | script | 134 | OK | - |
| scripts/diagnostics/dashboard/diagnose-estadisticas-simple.js | script | 32 | OK | - |
| scripts/diagnostics/dashboard/diagnose-estadisticas.js | script | 132 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/diagnostics/diagnose-estadisticas-401.js | script | 109 | CRITICAL | from-outside-repository |
| scripts/diagnostics/diagnose-firebase-field-vs-estadisticas.js | script | 75 | OK | - |
| scripts/diagnostics/diagnose-sync-infinite-loop-root-cause.js | script | 77 | OK | - |
| scripts/diagnostics/general/diagnostic-console.js | script | 167 | OK | - |
| scripts/diagnostics/home/diagnose-cards.js | script | 1 | OK | - |
| scripts/diagnostics/home/diagnose-header-buttons.js | script | 1 | OK | - |
| scripts/diagnostics/verify-estadisticas-first-load-race.js | script | 100 | OK | - |
| scripts/images/migration/make-images-public.js | script | 108 | OK | - |
| scripts/images/migration/migrate-existing-images.js | script | 1 | OK | - |
| scripts/images/migration/verify-organization-images.js | script | 106 | CRITICAL | from-outside-repository |
| scripts/images/variants/check-image-variants.js | script | 125 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/images/variants/regenerate-image-variants.js | script | 360 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/images/variants/test-service-variants.js | script | 1 | OK | - |
| scripts/monitoring/README-MONITOR.md | script |  | N/A | - |
| scripts/ops/deploy.sh | script |  | N/A | - |
| scripts/qa/generate-architecture-full-audit.cjs | script | 135 | OK | - |
| scripts/qa/responsive-matrix.js | script | 238 | CRITICAL | from-outside-repository |
| scripts/qa/run-semgrep.mjs | script | 49 | OK | - |
| scripts/setup-env.js | script | 47 | OK | - |
| scripts/sql/images/inspect-image-tables.sql | script |  | N/A | - |
| scripts/storage/CloudflareR2/README.md | script |  | N/A | - |
| scripts/storage/CloudflareR2/audit/audit-storage-integration.js | script | 327 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/benchmark-image-loading.js | script | 386 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/diagnose-plazoletas-variants.js | script | 90 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/diagnose-product-edit-prefill-and-images.js | script | 170 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/regenerate-plazoleta-variants.js | script | 255 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/simulate-full-upload-flow.js | script | 210 | OK | - |
| scripts/storage/CloudflareR2/test-generate-variants.js | script | 117 | OK | - |
| scripts/storage/CloudflareR2/verify-browser-cache-busting-scope.js | script | 122 | OK | - |
| scripts/storage/CloudflareR2/verify-cache-busting-crud-coverage.js | script | 157 | OK | - |
| scripts/storage/CloudflareR2/verify-cache/stress-test-cache-dedup.js | script | 156 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-cache/verify-cache-form-flows.js | script | 144 | OK | - |
| scripts/storage/CloudflareR2/verify-cache/verify-cache-invalidation-endpoints.js | script | 91 | OK | - |
| scripts/storage/CloudflareR2/verify-cache/verify-cache-invalidation-runtime.js | script | 264 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-cache/verify-cache-risk-factors.js | script | 135 | OK | - |
| scripts/storage/CloudflareR2/verify-cache/verify-image-cache-runtime.js | script | 221 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-database/estimate-r2-monthly-cost.js | script | 233 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-database/verify-db-variant-persistence.js | script | 156 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/storage/CloudflareR2/verify-database/verify-migrated-db-images-visibility.js | script | 224 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/storage/CloudflareR2/verify-database/verify-storage-url-sources.js | script | 219 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-delete/verify-image-deletion-r2-flows.js | script | 218 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-edit/verify-edit-migrated-images-url-impact.js | script | 189 | OK | - |
| scripts/storage/CloudflareR2/verify-frontend/verify-image-proxy-frontend-flow.js | script | 146 | OK | - |
| scripts/storage/CloudflareR2/verify-gif-principal-skip.js | script | 135 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-hybrid/verify-hybrid-url-rendering.js | script | 325 | OK | - |
| scripts/storage/CloudflareR2/verify-insert/integration-test-variants.js | script | 183 | OK | - |
| scripts/storage/CloudflareR2/verify-insert/verify-form-insert-update-r2-flows.js | script | 385 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-insert/verify-variant-generation.js | script | 236 | OK | - |
| scripts/storage/CloudflareR2/verify-integrity/verify-zero-legacy-cleanup.js | script | 185 | OK | - |
| scripts/storage/CloudflareR2/verify-legacy/smoke-test-legacy-urls.js | script | 229 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/storage/CloudflareR2/verify-phases/verify-phase-2-completion.js | script | 401 | OK | - |
| scripts/storage/CloudflareR2/verify-phases/verify-phase-3-completion.js | script | 360 | OK | - |
| scripts/storage/CloudflareR2/verify-phases/verify-phase-4-completion.js | script | 134 | OK | - |
| scripts/storage/CloudflareR2/verify-phases/verify-phase-6-completion.js | script | 167 | OK | - |
| scripts/storage/CloudflareR2/verify-product-variants-preservation.js | script | 80 | OK | - |
| scripts/storage/CloudflareR2/verify-review-images-cache-flow.js | script | 159 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-server-cache-invalidation-integrity.js | script | 188 | CRITICAL | from-outside-repository |
| scripts/storage/CloudflareR2/verify-variants-all-tables.js | script | 98 | CRITICAL | from-outside-repository |
| scripts/storage/shared/legacy-source-client.js | script | 36 | OK | - |
| scripts/testing/load-test-proxy.js | script | 289 | OK | - |
| scripts/update-thomas-to-maria.js | script | 72 | CRITICAL | from-outside-repository, createClient-outside-config |
| scripts/validate-auth-support.js | script | 244 | OK | - |
| scripts/validate-auth-support.mjs | script | 249 | OK | - |
| scripts/verify-usuario-schema.mjs | script | 83 | CRITICAL | from-outside-repository, createClient-outside-config |
| src/features/administracionBD/README.md | other |  | N/A | - |
| src/features/administracionBD/index.js | other | 10 | OK | - |
| src/features/administracionBD/view/index.js | other | 12 | OK | - |
| src/features/administracionBD/view/pages/AgregarPlazoletaPage.jsx | feature-page | 1167 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/administracionBD/view/pages/AgregarProductoPage.jsx | feature-page | 672 | CRITICAL | over-limit(180), from-outside-repository, fetch-in-view-layer |
| src/features/administracionBD/view/pages/AgregarProductoPage.module.css | feature-page |  | N/A | - |
| src/features/administracionBD/view/pages/GestionarContactosPage.jsx | feature-page | 801 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx | feature-page | 744 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/ai/README.md | other |  | N/A | - |
| src/features/auth/README.md | other |  | N/A | - |
| src/features/auth/view/index.js | other | 4 | OK | - |
| src/features/auth/view/pages/LoginPage.css | feature-page |  | N/A | - |
| src/features/auth/view/pages/LoginPage.jsx | feature-page | 1 | OK | - |
| src/features/auth/view/pages/RegisterPage.css | feature-page |  | N/A | - |
| src/features/auth/view/pages/RegisterPage.jsx | feature-page | 161 | OK | - |
| src/features/catalog/README.md | other |  | N/A | - |
| src/features/category/index.js | other | 6 | OK | - |
| src/features/category/view/CategoryView.jsx | other | 4 | OK | - |
| src/features/category/view/components/CategoryHeader/CategoryHeader.css | feature-component |  | N/A | - |
| src/features/category/view/components/CategoryHeader/CategoryHeader.jsx | feature-component | 68 | OK | - |
| src/features/category/view/components/CategoryHeader/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/CategoryPlazaSlider.jsx | feature-component | 232 | CRITICAL | over-limit(150), from-outside-repository |
| src/features/category/view/components/CategoryPlazaSlider.module.css | feature-component |  | N/A | - |
| src/features/category/view/components/ProductCard/ProductCard.css | feature-component |  | N/A | - |
| src/features/category/view/components/ProductCard/ProductCard.jsx | feature-component | 138 | OK | - |
| src/features/category/view/components/ProductCard/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/ProductsGrid/ProductsGrid.css | feature-component |  | N/A | - |
| src/features/category/view/components/ProductsGrid/ProductsGrid.jsx | feature-component | 53 | OK | - |
| src/features/category/view/components/ProductsGrid/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/ProductsSlider/ProductsSlider.css | feature-component |  | N/A | - |
| src/features/category/view/components/ProductsSlider/ProductsSlider.jsx | feature-component | 71 | OK | - |
| src/features/category/view/components/ProductsSlider/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/StarRating/StarRating.css | feature-component |  | N/A | - |
| src/features/category/view/components/StarRating/StarRating.jsx | feature-component | 29 | OK | - |
| src/features/category/view/components/StarRating/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/StoreCard/StoreCard.css | feature-component |  | N/A | - |
| src/features/category/view/components/StoreCard/StoreCard.jsx | feature-component | 75 | OK | - |
| src/features/category/view/components/StoreCard/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/StoreShowcase/StoreShowcase.jsx | feature-component | 241 | HIGH | over-limit(150) |
| src/features/category/view/components/StoreShowcase/StoreShowcase.module.css | feature-component |  | N/A | - |
| src/features/category/view/components/StoreShowcase/index.js | feature-component | 2 | OK | - |
| src/features/category/view/components/StoresCatalog/StoresCatalog.jsx | feature-component | 38 | OK | - |
| src/features/category/view/components/StoresCatalog/StoresCatalog.module.css | feature-component |  | N/A | - |
| src/features/category/view/components/StoresCatalog/index.js | feature-component | 2 | OK | - |
| src/features/category/view/pages/CategoryPage.css | feature-page |  | N/A | - |
| src/features/category/view/pages/CategoryPage.jsx | feature-page | 305 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/category/view/pages/CategoryPage.utils.js | feature-page | 123 | OK | - |
| src/features/category/view/pages/CategoryScrollbar.css | feature-page |  | N/A | - |
| src/features/category/view/pages/index.js | feature-page | 2 | OK | - |
| src/features/category/viewmodel/useCategoryViewModel.js | viewmodel-hook | 178 | HIGH | over-limit(120) |
| src/features/dashboard/hooks/useOrganizationData.js | viewmodel-hook | 242 | HIGH | over-limit(120) |
| src/features/dashboard/hooks/useProductsRealtime.js | viewmodel-hook | 90 | CRITICAL | supabase-in-ui-layer |
| src/features/dashboard/hooks/useResponsive.js | viewmodel-hook | 33 | OK | - |
| src/features/dashboard/view/components/CreateOrganizationModal.jsx | feature-component | 812 | CRITICAL | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/CreateOrganizationModal.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/DashboardStarRating.jsx | feature-component | 29 | OK | - |
| src/features/dashboard/view/components/EditOrganizationModal.jsx | feature-component | 830 | CRITICAL | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/EditOrganizationModal.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/FunctionalDashboard.jsx | feature-component | 51 | OK | - |
| src/features/dashboard/view/components/InviteMemberModal.jsx | feature-component | 513 | CRITICAL | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/InviteMemberModal.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/ManageOrganizationPanel.jsx | feature-component | 485 | CRITICAL | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/ManageOrganizationPanel.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/OrganizationSection.jsx | feature-component | 326 | CRITICAL | over-limit(150), forbidden-shared-data-import |
| src/features/dashboard/view/components/PoliciesModal.jsx | feature-component | 203 | HIGH | over-limit(150) |
| src/features/dashboard/view/components/PoliciesModal.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/ProductModal.jsx | feature-component | 65 | OK | - |
| src/features/dashboard/view/components/ProductsSection.jsx | feature-component | 688 | CRITICAL | over-limit(150), from-outside-repository, fetch-in-view-layer |
| src/features/dashboard/view/components/StatsSectionNew.jsx | feature-component | 835 | CRITICAL | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/StoreInfoSection.jsx | feature-component | 295 | HIGH | over-limit(150), fetch-in-view-layer |
| src/features/dashboard/view/components/StoreInfoSection.jsx.backup | feature-component |  | MEDIUM | legacy-backup-file |
| src/features/dashboard/view/components/SubscriptionSection.jsx | feature-component | 23 | OK | - |
| src/features/dashboard/view/components/index.js | feature-component | 20 | OK | - |
| src/features/dashboard/view/components/organization/AssociatedStoresSection.jsx | feature-component | 129 | OK | - |
| src/features/dashboard/view/components/organization/AssociatedStoresSection.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/organization/MemberCard.jsx | feature-component | 116 | CRITICAL | forbidden-shared-data-import |
| src/features/dashboard/view/components/organization/MemberCard.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/organization/MembersSection.jsx | feature-component | 198 | CRITICAL | over-limit(150), forbidden-shared-data-import |
| src/features/dashboard/view/components/organization/MembersSection.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/organization/MobileActionButtons.jsx | feature-component | 122 | OK | - |
| src/features/dashboard/view/components/organization/OrganizationActionsMenu.jsx | feature-component | 100 | OK | - |
| src/features/dashboard/view/components/organization/OrganizationActionsMenu.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/organization/OrganizationHeader.jsx | feature-component | 182 | CRITICAL | over-limit(150), forbidden-shared-data-import |
| src/features/dashboard/view/components/organization/OrganizationHeader.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/organization/PendingInvitationsCollapsible.jsx | feature-component | 97 | OK | - |
| src/features/dashboard/view/components/organization/PendingInvitationsCollapsible.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/organization/shared.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreActionsMenu.jsx | feature-component | 78 | OK | - |
| src/features/dashboard/view/components/store/StoreActionsMenu.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreContactInfo.jsx | feature-component | 43 | OK | - |
| src/features/dashboard/view/components/store/StoreContactInfo.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreDeleteModal.jsx | feature-component | 99 | OK | - |
| src/features/dashboard/view/components/store/StoreDeleteModal.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreDescription.jsx | feature-component | 38 | OK | - |
| src/features/dashboard/view/components/store/StoreDescription.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreHeader.jsx | feature-component | 146 | OK | - |
| src/features/dashboard/view/components/store/StoreHeader.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreLocation.jsx | feature-component | 53 | OK | - |
| src/features/dashboard/view/components/store/StoreLocation.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreSchedule.jsx | feature-component | 101 | OK | - |
| src/features/dashboard/view/components/store/StoreSchedule.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreSocialMedia.jsx | feature-component | 104 | OK | - |
| src/features/dashboard/view/components/store/StoreSocialMedia.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/components/store/StoreTags.jsx | feature-component | 72 | OK | - |
| src/features/dashboard/view/components/store/StoreTags.module.css | feature-component |  | N/A | - |
| src/features/dashboard/view/pages/categorias.jsx | feature-page | 11 | OK | - |
| src/features/dashboard/view/pages/crear-producto.jsx | feature-page | 10 | OK | - |
| src/features/dashboard/view/pages/enlaces.jsx | feature-page | 11 | OK | - |
| src/features/dashboard/view/pages/estadisticas.jsx | feature-page | 11 | OK | - |
| src/features/dashboard/view/pages/productos.jsx | feature-page | 68 | OK | - |
| src/features/equipo_marketing/components/ConfiguracionForm.jsx | other | 232 | OK | - |
| src/features/equipo_marketing/components/ContactFloatingButton.jsx | other | 37 | OK | - |
| src/features/equipo_marketing/components/ContactHookModal.jsx | other | 100 | OK | - |
| src/features/equipo_marketing/components/ContactModal.jsx | other | 120 | OK | - |
| src/features/equipo_marketing/components/CrearMiembroForm.jsx | other | 388 | OK | - |
| src/features/equipo_marketing/components/MarketingTeamLeft.jsx | other | 74 | OK | - |
| src/features/equipo_marketing/components/MarketingTeamRight.jsx | other | 117 | OK | - |
| src/features/equipo_marketing/components/TeamMemberCard.jsx | other | 102 | OK | - |
| src/features/equipo_marketing/hooks/useEquipoMarketing.js | viewmodel-hook | 322 | HIGH | over-limit(120) |
| src/features/equipo_marketing/pages/AdminEquipoMarketingPage.jsx | other | 240 | OK | - |
| src/features/equipo_marketing/styles/AdminEquipo.module.css | other |  | N/A | - |
| src/features/equipo_marketing/styles/ContactModal.module.css | other |  | N/A | - |
| src/features/filtro/FilterSidebar.jsx | other | 618 | OK | - |
| src/features/filtro/FilterSidebar.jsx.backup | other |  | MEDIUM | legacy-backup-file |
| src/features/filtro/Filtros.jsx | other | 301 | OK | - |
| src/features/filtro/ProductGrid.jsx | other | 521 | CRITICAL | from-outside-repository |
| src/features/filtro/StoresCarousel.jsx | other | 431 | OK | - |
| src/features/filtro/index.jsx | other | 658 | OK | - |
| src/features/home/view/HomeView.jsx | other | 3 | OK | - |
| src/features/home/view/components/Badges/ColombiaBadge.jsx | feature-component | 54 | OK | - |
| src/features/home/view/components/ButtonsHome/AttentionButton.css | feature-component |  | N/A | - |
| src/features/home/view/components/ButtonsHome/AttentionButton.jsx | feature-component | 39 | OK | - |
| src/features/home/view/components/ButtonsHome/AttentionPopover.jsx | feature-component | 1 | OK | - |
| src/features/home/view/components/ButtonsHome/FloatingPlanosButton.css | feature-component |  | N/A | - |
| src/features/home/view/components/ButtonsHome/FloatingPlanosButton.jsx | feature-component | 22 | OK | - |
| src/features/home/view/components/ButtonsHome/MobileCycleButton/MobileCycleButton.css | feature-component |  | N/A | - |
| src/features/home/view/components/ButtonsHome/MobileCycleButton/MobileCycleButton.jsx | feature-component | 13 | OK | - |
| src/features/home/view/components/ButtonsHome/MobileCycleButton/index.js | feature-component | 2 | OK | - |
| src/features/home/view/components/ButtonsHome/PlanoInteractiveButton/PlanoInteractiveButton.css | feature-component |  | N/A | - |
| src/features/home/view/components/ButtonsHome/PlanoInteractiveButton/PlanoInteractiveButton.jsx | feature-component | 52 | OK | - |
| src/features/home/view/components/ButtonsHome/PlanoInteractiveButton/index.js | feature-component | 2 | OK | - |
| src/features/home/view/components/ButtonsHome/PlanosModal.css | feature-component |  | N/A | - |
| src/features/home/view/components/ButtonsHome/PlanosModal.jsx | feature-component | 174 | CRITICAL | over-limit(150), from-outside-repository |
| src/features/home/view/components/ButtonsHome/PlazaMarker.jsx | feature-component | 81 | OK | - |
| src/features/home/view/components/ButtonsHome/plazas.config.js | feature-component | 1 | OK | - |
| src/features/home/view/components/ElevatorSystem/DesktopElevatorIndicator.jsx | feature-component | 183 | HIGH | over-limit(150) |
| src/features/home/view/components/ElevatorSystem/MobileElevatorOverlay.jsx | feature-component | 102 | OK | - |
| src/features/home/view/components/FacadeFullScreenHome/DarkRipple.jsx | feature-component | 45 | OK | - |
| src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.css | feature-component |  | N/A | - |
| src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.jsx | feature-component | 172 | HIGH | over-limit(150) |
| src/features/home/view/components/FacadeFullScreenHome/RefPoint.jsx | feature-component | 46 | OK | - |
| src/features/home/view/components/FloorNavigation/FloorNavigationBar.jsx | feature-component | 62 | OK | - |
| src/features/home/view/components/FloorNavigation/MobileFloorButtons.jsx | feature-component | 153 | HIGH | over-limit(150) |
| src/features/home/view/components/IntroductionView.jsx | feature-component | 153 | HIGH | over-limit(150) |
| src/features/home/view/components/IntroductionView.module.css | feature-component |  | N/A | - |
| src/features/home/view/components/MobileBottomDock/MobileBottomDock.jsx | feature-component | 23 | OK | - |
| src/features/home/view/components/MobileBottomDock/index.js | feature-component | 2 | OK | - |
| src/features/home/view/components/ModalsHome/MiniInfoCard.css | feature-component |  | N/A | - |
| src/features/home/view/components/ModalsHome/MiniInfoCard.jsx | feature-component | 34 | OK | - |
| src/features/home/view/components/ModalsHome/WelcomeSplashModal.css | feature-component |  | N/A | - |
| src/features/home/view/components/ModalsHome/WelcomeSplashModal.jsx | feature-component | 24 | OK | - |
| src/features/home/view/components/PlazaCard/PlazaCard.css | feature-component |  | N/A | - |
| src/features/home/view/components/PlazaCard/PlazaCard.jsx | feature-component | 268 | HIGH | over-limit(150) |
| src/features/home/view/components/PlazaCard/index.js | feature-component | 2 | OK | - |
| src/features/home/view/components/PlazaGrid/PlazaGrid.css | feature-component |  | N/A | - |
| src/features/home/view/components/PlazaGrid/PlazaGrid.dark.css | feature-component |  | N/A | - |
| src/features/home/view/components/PlazaGrid/PlazaGrid.jsx | feature-component | 352 | CRITICAL | over-limit(150), from-outside-repository |
| src/features/home/view/components/PlazaGrid/index.js | feature-component | 2 | OK | - |
| src/features/home/view/components/SearchHome/SearchBar.css | feature-component |  | N/A | - |
| src/features/home/view/components/SearchHome/SearchBar.jsx | feature-component | 87 | OK | - |
| src/features/home/view/components/SearchHome/SearchResultsModal.css | feature-component |  | N/A | - |
| src/features/home/view/components/SearchHome/SearchResultsModal.jsx | feature-component | 81 | OK | - |
| src/features/home/view/components/WelcomeModal.jsx | feature-component | 91 | OK | - |
| src/features/home/view/components/WelcomeModal.module.css | feature-component |  | N/A | - |
| src/features/home/view/config/introConfig.js | other | 94 | OK | - |
| src/features/home/view/data/plazaButtons.js | other | 162 | OK | - |
| src/features/home/view/data/plazaCategories.js | other | 104 | OK | - |
| src/features/home/view/hooks/useDeviceDetection.js | viewmodel-hook | 51 | OK | - |
| src/features/home/view/hooks/useImagePreloader.js | viewmodel-hook | 180 | HIGH | over-limit(120) |
| src/features/home/view/pages/FloorNavButtons.module.css | feature-page |  | N/A | - |
| src/features/home/view/pages/HomePage.css | feature-page |  | N/A | - |
| src/features/home/view/pages/HomePage.jsx | feature-page | 401 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/home/view/pages/HomePage.jsx.backup | feature-page |  | MEDIUM | legacy-backup-file |
| src/features/home/view/pages/HomePage.jsx.old-refactor | feature-page |  | N/A | - |
| src/features/home/view/pages/HomePage/HomePageGlobalStyles.module.css | feature-page |  | N/A | - |
| src/features/home/view/pages/HomePage/constants/index.js | feature-page | 2 | OK | - |
| src/features/home/view/pages/HomePage/constants/transitionConstants.js | feature-page | 8 | OK | - |
| src/features/home/view/pages/HomePage/hooks/index.js | viewmodel-hook | 6 | OK | - |
| src/features/home/view/pages/HomePage/hooks/useElevatorTransition.js | viewmodel-hook | 110 | OK | - |
| src/features/home/view/pages/HomePage/hooks/useFloorButtonLogic.js | viewmodel-hook | 96 | OK | - |
| src/features/home/view/pages/HomePage/hooks/useHeaderHeightSync.js | viewmodel-hook | 32 | OK | - |
| src/features/home/view/pages/HomePage/hooks/useOrganizationsFetch.js | viewmodel-hook | 47 | HIGH | fetch-in-view-layer |
| src/features/home/view/pages/HomePage/hooks/useResponsiveBreakpoints.js | viewmodel-hook | 134 | HIGH | over-limit(120) |
| src/features/home/view/pages/HomePage/hooks/useResponsiveDetection.js | viewmodel-hook | 88 | OK | - |
| src/features/home/view/pages/HomePage/hooks/useViewportMeta.js | viewmodel-hook | 36 | OK | - |
| src/features/home/view/pages/HomePage/utils/dataHelpers.js | feature-page | 23 | OK | - |
| src/features/home/view/pages/HomePage/utils/imageHelpers.js | feature-page | 20 | OK | - |
| src/features/home/view/pages/HomePage/utils/index.js | feature-page | 4 | OK | - |
| src/features/home/view/pages/HomePage/utils/styleHelpers.js | feature-page | 303 | HIGH | over-limit(180) |
| src/features/home/view/pages/homepage-base.css | feature-page |  | N/A | - |
| src/features/home/view/pages/homepage-desktop.css | feature-page |  | N/A | - |
| src/features/home/view/pages/homepage-mobile.css | feature-page |  | N/A | - |
| src/features/home/viewmodel/hooks/useMobileCardSize.js | viewmodel-hook | 1 | OK | - |
| src/features/home/viewmodel/hooks/useResponsiveZoomOrigin.js | viewmodel-hook | 42 | OK | - |
| src/features/home/viewmodel/hooks/useSearchDropdown.js | viewmodel-hook | 28 | OK | - |
| src/features/home/viewmodel/useHomeViewModel.js | viewmodel-hook | 47 | OK | - |
| src/features/invoicing/README.md | other |  | N/A | - |
| src/features/logistics/README.md | other |  | N/A | - |
| src/features/organization/EJEMPLOS.md | other |  | N/A | - |
| src/features/organization/ESTRUCTURA_VISUAL.js | other | 317 | OK | - |
| src/features/organization/GUIA_PRUEBA.md | other |  | N/A | - |
| src/features/organization/IMPLEMENTACION_COMPLETADA.md | other |  | N/A | - |
| src/features/organization/MIGRACION_CSS_MODULES.md | other |  | N/A | - |
| src/features/organization/PREVIEW_VISUAL.js | other | 292 | OK | - |
| src/features/organization/README.md | other |  | N/A | - |
| src/features/organization/REFERENCIA_RAPIDA.md | other |  | N/A | - |
| src/features/organization/index.js | other | 12 | OK | - |
| src/features/organization/view/components/DescriptionSocialSection.jsx | feature-component | 111 | OK | - |
| src/features/organization/view/components/DescriptionSocialSection.module.css | feature-component |  | N/A | - |
| src/features/organization/view/components/OrganizationBanner.jsx | feature-component | 52 | OK | - |
| src/features/organization/view/components/OrganizationBanner.module.css | feature-component |  | N/A | - |
| src/features/organization/view/components/OrganizationLogo.jsx | feature-component | 40 | OK | - |
| src/features/organization/view/components/OrganizationLogo.module.css | feature-component |  | N/A | - |
| src/features/organization/view/components/Pagination.jsx | feature-component | 58 | CRITICAL | from-outside-repository |
| src/features/organization/view/components/Pagination.module.css | feature-component |  | N/A | - |
| src/features/organization/view/components/StoreCard.jsx | feature-component | 73 | OK | - |
| src/features/organization/view/components/StoreCard.module.css | feature-component |  | N/A | - |
| src/features/organization/view/components/StoresGrid.jsx | feature-component | 44 | OK | - |
| src/features/organization/view/components/StoresGrid.module.css | feature-component |  | N/A | - |
| src/features/organization/view/pages/OrganizationPage.jsx | feature-page | 215 | HIGH | over-limit(180) |
| src/features/organization/view/pages/OrganizationPage.module.css | feature-page |  | N/A | - |
| src/features/organization/viewmodel/useOrganizationViewModel.js | viewmodel-hook | 274 | HIGH | over-limit(120) |
| src/features/payments/README.md | other |  | N/A | - |
| src/features/products/README.md | other |  | N/A | - |
| src/features/products/USAGE_EXAMPLE.js | other | 208 | CRITICAL | from-outside-repository |
| src/features/products/constants/mobileDimensions.js | other | 427 | OK | - |
| src/features/products/data/index.js | other | 14 | OK | - |
| src/features/products/index.js | other | 18 | OK | - |
| src/features/products/view/components/ProductDetailModal/ProductDetailModal.css | feature-component |  | N/A | - |
| src/features/products/view/components/ProductDetailModal/ProductDetailModal.jsx | feature-component | 755 | HIGH | over-limit(150), fetch-in-view-layer |
| src/features/products/view/components/ProductGallery/ProductGallery.css | feature-component |  | N/A | - |
| src/features/products/view/components/ProductGallery/ProductGallery.jsx | feature-component | 272 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/ProductInfo.css | feature-component |  | N/A | - |
| src/features/products/view/components/ProductInfo/ProductInfo.jsx | feature-component | 417 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/ProductInfo.jsx.backup | feature-component |  | MEDIUM | legacy-backup-file |
| src/features/products/view/components/ProductInfo/components/ImageGalleryModal.jsx | feature-component | 165 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/InfoTab.jsx | feature-component | 247 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/LoginModal.jsx | feature-component | 124 | OK | - |
| src/features/products/view/components/ProductInfo/components/PriceDisplay.jsx | feature-component | 73 | OK | - |
| src/features/products/view/components/ProductInfo/components/ProductTabs.jsx | feature-component | 62 | OK | - |
| src/features/products/view/components/ProductInfo/components/ReviewCard.jsx | feature-component | 98 | OK | - |
| src/features/products/view/components/ProductInfo/components/ReviewForm.jsx | feature-component | 299 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/ReviewList.jsx | feature-component | 132 | OK | - |
| src/features/products/view/components/ProductInfo/components/ReviewStats.jsx | feature-component | 77 | OK | - |
| src/features/products/view/components/ProductInfo/components/ShareButton.jsx | feature-component | 73 | OK | - |
| src/features/products/view/components/ProductInfo/components/SocialLinks.jsx | feature-component | 152 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/StockIndicator.jsx | feature-component | 77 | OK | - |
| src/features/products/view/components/ProductInfo/components/StoreCard.jsx | feature-component | 218 | HIGH | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/WhatsAppButton.jsx | feature-component | 77 | OK | - |
| src/features/products/view/components/ProductInfo/constants/iconMap.js | feature-component | 62 | OK | - |
| src/features/products/view/components/ProductInfo/hooks/useReviews.js | viewmodel-hook | 263 | CRITICAL | over-limit(120), from-outside-repository, fetch-in-view-layer |
| src/features/products/view/components/ProductInfo/index.js | feature-component | 15 | OK | - |
| src/features/products/view/components/ProductInfo/utils/formatters.js | feature-component | 79 | OK | - |
| src/features/products/viewmodel/useProductModal.js | viewmodel-hook | 87 | OK | - |
| src/features/shared/components/LoadingTransition.jsx | other | 7 | OK | - |
| src/features/store/services/imageUploadService.js | other | 354 | OK | - |
| src/features/store/utils/categoryHelper.js | other | 81 | OK | - |
| src/features/store/view/pages/CreateProductPage.css | feature-page |  | N/A | - |
| src/features/store/view/pages/CreateProductPage.jsx | feature-page | 195 | HIGH | over-limit(180) |
| src/features/store/view/pages/CreateProductPage.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/CreateStorePage.css | feature-page |  | N/A | - |
| src/features/store/view/pages/CreateStorePage.jsx | feature-page | 839 | HIGH | over-limit(180) |
| src/features/store/view/pages/CreateStorePage.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/REFACTORING_CREAR_TIENDA_DESKTOP.md | feature-page |  | N/A | - |
| src/features/store/view/pages/StorePage.css | feature-page |  | N/A | - |
| src/features/store/view/pages/StorePage.jsx | feature-page | 842 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/store/view/pages/components/BasicInfoSection.jsx | feature-page | 147 | OK | - |
| src/features/store/view/pages/components/BasicInfoSection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/BasicInfoSection1.jsx | feature-page | 63 | OK | - |
| src/features/store/view/pages/components/BusinessDaysSection.jsx | feature-page | 86 | OK | - |
| src/features/store/view/pages/components/ColorPicker.jsx | feature-page | 139 | OK | - |
| src/features/store/view/pages/components/ContactInfoSection.jsx | feature-page | 98 | OK | - |
| src/features/store/view/pages/components/ContactInfoSection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/CustomDetailsSection.jsx | feature-page | 122 | OK | - |
| src/features/store/view/pages/components/CustomDetailsSection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/DaySelector.jsx | feature-page | 65 | OK | - |
| src/features/store/view/pages/components/FormActions.jsx | feature-page | 44 | OK | - |
| src/features/store/view/pages/components/FormActions.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/HoursConfig.jsx | feature-page | 78 | OK | - |
| src/features/store/view/pages/components/HoursSummary.jsx | feature-page | 78 | OK | - |
| src/features/store/view/pages/components/IconPicker.jsx | feature-page | 145 | OK | - |
| src/features/store/view/pages/components/ImageUpload.jsx | feature-page | 202 | HIGH | over-limit(180) |
| src/features/store/view/pages/components/ImagesSection.jsx | feature-page | 102 | OK | - |
| src/features/store/view/pages/components/ImagesSection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/LocationSection.jsx | feature-page | 115 | OK | - |
| src/features/store/view/pages/components/LocationSection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/PhoneInput.jsx | feature-page | 246 | HIGH | over-limit(180) |
| src/features/store/view/pages/components/PhoneInput.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/ProductFormHeader.jsx | feature-page | 57 | OK | - |
| src/features/store/view/pages/components/ProductFormHeader.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/ProductModal/ProductModal.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/ProductModal/ProductModal.jsx | feature-page | 668 | HIGH | over-limit(180), fetch-in-view-layer |
| src/features/store/view/pages/components/ProductModal/index.js | feature-page | 2 | OK | - |
| src/features/store/view/pages/components/SimpleTagsSection.jsx | feature-page | 97 | OK | - |
| src/features/store/view/pages/components/SimpleTagsSection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/SocialMediaInputs.jsx | feature-page | 150 | OK | - |
| src/features/store/view/pages/components/StoreGallerySection.jsx | feature-page | 104 | OK | - |
| src/features/store/view/pages/components/StoreProducts/StoreProducts.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/StoreProducts/StoreProducts.jsx | feature-page | 103 | OK | - |
| src/features/store/view/pages/components/StoreProducts/index.js | feature-page | 2 | OK | - |
| src/features/store/view/pages/components/StoreStand/StoreStand.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/StoreStand/StoreStand.jsx | feature-page | 268 | HIGH | over-limit(180) |
| src/features/store/view/pages/components/StoreStand/index.js | feature-page | 2 | OK | - |
| src/features/store/view/pages/components/SummarySection.jsx | feature-page | 109 | OK | - |
| src/features/store/view/pages/components/SummarySection.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/SummarySection1.jsx | feature-page | 110 | OK | - |
| src/features/store/view/pages/components/TagCreator.jsx | feature-page | 70 | OK | - |
| src/features/store/view/pages/components/TagSystem.jsx | feature-page | 77 | OK | - |
| src/features/store/view/pages/components/TagsList.jsx | feature-page | 36 | OK | - |
| src/features/store/view/pages/components/ThemeToggleButton.jsx | feature-page | 36 | OK | - |
| src/features/store/view/pages/components/_form-sections.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/_image-upload.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/_social-inputs.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/_summary.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/_tags.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/_theme-toggle.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/business-days.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/header.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/modals/ClearFormModal.jsx | feature-page | 26 | OK | - |
| src/features/store/view/pages/components/modals/ErrorModal.jsx | feature-page | 51 | OK | - |
| src/features/store/view/pages/components/modals/ModalBase.module.css | feature-page |  | N/A | - |
| src/features/store/view/pages/components/modals/SecurityModal.jsx | feature-page | 26 | OK | - |
| src/features/store/view/pages/components/modals/SuccessModal.jsx | feature-page | 29 | OK | - |
| src/features/store/view/pages/constants/colors.js | feature-page | 96 | OK | - |
| src/features/store/view/pages/constants/icons.js | feature-page | 418 | HIGH | over-limit(180) |
| src/features/store/view/pages/createstore-base.css | feature-page |  | N/A | - |
| src/features/store/view/pages/createstore-components-styles.css | feature-page |  | N/A | - |
| src/features/store/view/pages/createstore-design-improvements.css | feature-page |  | N/A | - |
| src/features/store/view/pages/createstore-fixes.css | feature-page |  | N/A | - |
| src/features/store/view/pages/createstore-header.css | feature-page |  | N/A | - |
| src/features/store/view/pages/createstore-responsive.css | feature-page |  | N/A | - |
| src/features/store/view/pages/hooks/useBusinessDays.js | viewmodel-hook | 138 | HIGH | over-limit(120) |
| src/features/store/view/pages/hooks/useFileUpload.js | viewmodel-hook | 165 | HIGH | over-limit(120), fetch-in-view-layer |
| src/features/store/view/pages/hooks/useProductForm.js | viewmodel-hook | 1072 | CRITICAL | over-limit(120), from-outside-repository, fetch-in-view-layer |
| src/features/store/view/pages/hooks/useStoreAuth.js | viewmodel-hook | 109 | HIGH | fetch-in-view-layer |
| src/features/store/view/pages/hooks/useStoreForm.js | viewmodel-hook | 20 | OK | - |
| src/features/store/view/pages/hooks/useStoreInit.js | viewmodel-hook | 149 | CRITICAL | over-limit(120), forbidden-shared-data-import |
| src/features/store/view/pages/hooks/useStoreModals.js | viewmodel-hook | 66 | OK | - |
| src/features/store/view/pages/hooks/useStoreSubmission.js | viewmodel-hook | 263 | CRITICAL | over-limit(120), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/store/view/pages/hooks/useStoreValidation.js | viewmodel-hook | 149 | HIGH | over-limit(120) |
| src/features/store/view/pages/hooks/useTags.js | viewmodel-hook | 94 | OK | - |
| src/features/store/viewmodel/useStoreViewModel.js | viewmodel-hook | 99 | OK | - |
| src/index.css | other |  | N/A | - |
| src/lib/navigation.js | other | 66 | OK | - |
| src/pages/Home.jsx | other | 3 | OK | - |
| src/payments/README.md | other |  | N/A | - |
| src/payments/app/guards/entrepreneur-role-guard.js | other | 1 | OK | - |
| src/payments/app/guards/subscription-guard.js | other | 1 | OK | - |
| src/payments/app/hooks/use-checkout.js | other | 1 | OK | - |
| src/payments/app/hooks/use-payment-status.js | other | 1 | OK | - |
| src/payments/app/hooks/use-subscription-access.js | other | 1 | OK | - |
| src/payments/app/services/payments-api.service.js | other | 1 | OK | - |
| src/payments/components/checkout/checkout-summary.jsx | other | 1 | OK | - |
| src/payments/components/checkout/payment-method-badges.jsx | other | 1 | OK | - |
| src/payments/components/common/subscription-blocked-view.jsx | other | 1 | OK | - |
| src/payments/components/common/subscription-status-badge.jsx | other | 1 | OK | - |
| src/payments/components/plans/plan-card.jsx | other | 1 | OK | - |
| src/payments/components/plans/plans-grid.jsx | other | 1 | OK | - |
| src/payments/constants/payment-status.constants.js | other | 1 | OK | - |
| src/payments/constants/plan.constants.js | other | 1 | OK | - |
| src/payments/constants/routes.constants.js | other | 1 | OK | - |
| src/payments/pages/checkout/index.jsx | other | 1 | OK | - |
| src/payments/pages/plans/index.jsx | other | 1 | OK | - |
| src/payments/pages/subscription/index.jsx | other | 1 | OK | - |
| src/payments/state/subscription.store.js | other | 1 | OK | - |
| src/public/assets/IconsButtonsHome/computadora.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/concesionario.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/deportes.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/esmalte.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/juguetes.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/llave.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/lupa.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/medicina.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/muebles.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/pizza.svg | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/plano1.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/plano2.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/planos.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/ropa.avif | other |  | N/A | - |
| src/public/assets/IconsButtonsHome/tienda.avif | other |  | N/A | - |
| src/public/assets/ImagesBackgroundHome/difuminada2.png | other |  | N/A | - |
| src/public/assets/ImagesBackgroundHome/fachada.avif | other |  | N/A | - |
| src/public/assets/ImagesBackgroundHome/fachadamobile.avif | other |  | N/A | - |
| src/public/assets/ImagesBackgroundHome/interior-mobile.avif | other |  | N/A | - |
| src/public/assets/ImagesBackgroundHome/interior.avif | other |  | N/A | - |
| src/public/assets/Redes_Sociales/facebook.png | other |  | N/A | - |
| src/public/assets/Redes_Sociales/instagram.png | other |  | N/A | - |
| src/public/assets/Redes_Sociales/tiktok.png | other |  | N/A | - |
| src/public/assets/Redes_Sociales/whatsapp.png | other |  | N/A | - |
| src/public/assets/StoreLogos/default-logo.svg | other |  | N/A | - |
| src/public/assets/StoreLogos/dona-marta-logo.svg | other |  | N/A | - |
| src/public/assets/StoreLogos/tienda-prueba-logo.svg | other |  | N/A | - |
| src/public/assets/backgrounds/back1.avif | other |  | N/A | - |
| src/public/assets/backgrounds/default-banner.jpg | other |  | N/A | - |
| src/public/assets/backgrounds/doña.jpg | other |  | N/A | - |
| src/public/assets/backgrounds/doña_marta.png | other |  | N/A | - |
| src/public/assets/backgrounds/fachada_con_png.png | other |  | N/A | - |
| src/public/assets/backgrounds/fachada_dentro.png | other |  | N/A | - |
| src/public/assets/backgrounds/fachada_mobile.png | other |  | N/A | - |
| src/public/assets/brand-icons/D_NQ_NP_604745-CBT81963794470_022025-O.webp | other |  | N/A | - |
| src/public/assets/brand-icons/adidas.png | other |  | N/A | - |
| src/public/assets/brand-icons/apple.png | other |  | N/A | - |
| src/public/assets/brand-icons/bajar.png | other |  | N/A | - |
| src/public/assets/brand-icons/bucks .png | other |  | N/A | - |
| src/public/assets/brand-icons/col.webp | other |  | N/A | - |
| src/public/assets/brand-icons/colo.png | other |  | N/A | - |
| src/public/assets/brand-icons/comidaback.avif | other |  | N/A | - |
| src/public/assets/brand-icons/default.png | other |  | N/A | - |
| src/public/assets/brand-icons/dominocs.png | other |  | N/A | - |
| src/public/assets/brand-icons/istockphoto-2056360687-612x612.jpg | other |  | N/A | - |
| src/public/assets/brand-icons/lg.png | other |  | N/A | - |
| src/public/assets/brand-icons/mac.png | other |  | N/A | - |
| src/public/assets/brand-icons/nike.png | other |  | N/A | - |
| src/public/assets/brand-icons/puma.png | other |  | N/A | - |
| src/public/assets/brand-icons/reebok.png | other |  | N/A | - |
| src/public/assets/brand-icons/samsung.png | other |  | N/A | - |
| src/public/assets/brand-icons/sony.png | other |  | N/A | - |
| src/public/assets/brand-icons/starito.png | other |  | N/A | - |
| src/public/assets/brand-icons/sub.png | other |  | N/A | - |
| src/public/assets/brand-icons/subir.png | other |  | N/A | - |
| src/public/assets/categories/automotriz.png | other |  | N/A | - |
| src/public/assets/categories/belleza.jpeg | other |  | N/A | - |
| src/public/assets/categories/comidas.png | other |  | N/A | - |
| src/public/assets/categories/deportes.jpeg | other |  | N/A | - |
| src/public/assets/categories/hogar.jpeg | other |  | N/A | - |
| src/public/assets/categories/juguetes.png | other |  | N/A | - |
| src/public/assets/categories/moda.png | other |  | N/A | - |
| src/public/assets/categories/salud.jpeg | other |  | N/A | - |
| src/public/assets/categories/servicios.jpeg | other |  | N/A | - |
| src/public/assets/categories/tecnologia.png | other |  | N/A | - |
| src/public/assets/facades/README.md | other |  | N/A | - |
| src/public/assets/facades/fachada_tienda.png | other |  | N/A | - |
| src/public/assets/facades/fachada_tienda_mobile.png | other |  | N/A | - |
| src/public/assets/facades/placeholder-tecnologia.svg | other |  | N/A | - |
| src/public/assets/fondocards/fautos.avif | other |  | N/A | - |
| src/public/assets/fondocards/fbelleza.avif | other |  | N/A | - |
| src/public/assets/fondocards/fcomidas.avif | other |  | N/A | - |
| src/public/assets/fondocards/fdeportes.avif | other |  | N/A | - |
| src/public/assets/fondocards/fhogar.avif | other |  | N/A | - |
| src/public/assets/fondocards/fjuguetes.avif | other |  | N/A | - |
| src/public/assets/fondocards/fropa.avif | other |  | N/A | - |
| src/public/assets/fondocards/fsalud.avif | other |  | N/A | - |
| src/public/assets/fondocards/fservicios.avif | other |  | N/A | - |
| src/public/assets/fondocards/ftecnologia.avif | other |  | N/A | - |
| src/public/assets/loading/cargando.gif | other |  | N/A | - |
| src/public/favicon.ico | other |  | N/A | - |
| src/public/uploads/productos/producto_12_1_1768593444880.jpg | other |  | N/A | - |
| src/public/uploads/productos/producto_13_1_1768595669031.jpg | other |  | N/A | - |
| src/public/uploads/productos/producto_14_1_1768597174083.png | other |  | N/A | - |
| src/public/uploads/productos/producto_15_1_1768597388632.png | other |  | N/A | - |
| src/public/uploads/productos/producto_17_1_1768679948278.png | other |  | N/A | - |
| src/public/uploads/productos/producto_18_1_1768686818826.png | other |  | N/A | - |
| src/public/uploads/productos/producto_19_1_1768687723355.jpg | other |  | N/A | - |
| src/services/organizationService.js | other | 561 | OK | - |
| src/shared/README.md | other |  | N/A | - |
| src/shared/components/Footer/Footer.css | other |  | N/A | - |
| src/shared/components/Footer/Footer.jsx | other | 114 | OK | - |
| src/shared/components/Footer/index.js | other | 3 | OK | - |
| src/shared/components/Header/CategoryDropdown/CategoryDropdown.css | other |  | N/A | - |
| src/shared/components/Header/CategoryDropdown/CategoryDropdown.jsx | other | 319 | OK | - |
| src/shared/components/Header/CategoryDropdown/index.js | other | 2 | OK | - |
| src/shared/components/Header/Header.css | other |  | N/A | - |
| src/shared/components/Header/Header.jsx | other | 797 | OK | - |
| src/shared/components/Header/LogoutButton.jsx | other | 106 | OK | - |
| src/shared/components/Header/header-base.css | other |  | N/A | - |
| src/shared/components/Header/header-buttons.css | other |  | N/A | - |
| src/shared/components/Header/header-desktop-stability.css | other |  | N/A | - |
| src/shared/components/Header/header-logo.css | other |  | N/A | - |
| src/shared/components/Header/header-responsive.css | other |  | N/A | - |
| src/shared/components/Header/header-search-history.css | other |  | N/A | - |
| src/shared/components/Header/header-search.css | other |  | N/A | - |
| src/shared/components/Header/index.js | other | 3 | OK | - |
| src/shared/components/LazyComponents.css | other |  | N/A | - |
| src/shared/components/LazyComponents.jsx | other | 58 | OK | - |
| src/shared/components/Modal/Modal.css | other |  | N/A | - |
| src/shared/components/Modal/Modal.jsx | other | 145 | OK | - |
| src/shared/components/Modal/ProfessionalModal.jsx | other | 332 | OK | - |
| src/shared/components/Modal/README_PROFESSIONAL_MODAL.md | other |  | N/A | - |
| src/shared/components/Modal/index.js | other | 4 | OK | - |
| src/shared/components/Notifications/NotificationBell.jsx | other | 846 | OK | - |
| src/shared/components/Notifications/NotificationBell.jsx.backup | other |  | MEDIUM | legacy-backup-file |
| src/shared/components/Notifications/NotificationBell.module.css | other |  | N/A | - |
| src/shared/components/Notifications/README.md | other |  | N/A | - |
| src/shared/components/Notifications/index.js | other | 3 | OK | - |
| src/shared/components/Toast/Toast.jsx | other | 144 | OK | - |
| src/shared/components/Toast/Toast.module.css | other |  | N/A | - |
| src/shared/components/Toast/index.js | other | 3 | OK | - |
| src/shared/context/ContactosEmpresaContext.jsx | other | 144 | OK | - |
| src/shared/context/HeaderThemeContext.jsx | other | 56 | OK | - |
| src/shared/context/LoadingContext.jsx | other | 160 | OK | - |
| src/shared/context/PlazoletasContext.jsx | other | 71 | OK | - |
| src/shared/context/RedesSocialesContext.jsx | other | 94 | OK | - |
| src/shared/context/ThemeContext.jsx | other | 54 | OK | - |
| src/shared/context/useFlexibleTheme.js | other | 12 | OK | - |
| src/shared/data/BannerTienda/index.js | other | 121 | OK | - |
| src/shared/data/BannerTienda/service.js | other | 90 | OK | - |
| src/shared/data/CardsProductos/README.md | other |  | N/A | - |
| src/shared/data/CardsProductos/index.js | other | 169 | OK | - |
| src/shared/data/CardsProductos/service.js | other | 91 | OK | - |
| src/shared/data/ContactoEmpresa/contactData.js | other | 56 | OK | - |
| src/shared/data/ContactoEmpresa/service.js | other | 94 | OK | - |
| src/shared/data/CrearOrganizacion/README.md | other |  | N/A | - |
| src/shared/data/CrearOrganizacion/USAGE_EXAMPLE.js | other | 413 | OK | - |
| src/shared/data/CrearOrganizacion/organizationFormData.js | other | 645 | OK | - |
| src/shared/data/CreateProduct/productData.js | other | 288 | OK | - |
| src/shared/data/CreateStore/storeData.js | other | 798 | OK | - |
| src/shared/data/Filtro/filtros.js | other | 267 | OK | - |
| src/shared/data/Filtro/index.js | other | 85 | OK | - |
| src/shared/data/GestionOrganizacion/README.md | other |  | N/A | - |
| src/shared/data/GestionOrganizacion/index.js | other | 17 | OK | - |
| src/shared/data/GestionOrganizacion/manageOrganizationData.js | other | 571 | OK | - |
| src/shared/data/Login/EXAMPLES.js | other | 409 | OK | - |
| src/shared/data/Login/README.md | other |  | N/A | - |
| src/shared/data/Login/UserSyncProvider.js | other | 86 | OK | - |
| src/shared/data/Login/index.js | other | 217 | OK | - |
| src/shared/data/Login/useAuthUser.js | other | 136 | OK | - |
| src/shared/data/ModalProductos/README.md | other |  | N/A | - |
| src/shared/data/ModalProductos/fallbackData.js | other | 191 | OK | - |
| src/shared/data/ModalProductos/index.js | other | 102 | OK | - |
| src/shared/data/Plazoletas/README.md | other |  | N/A | - |
| src/shared/data/Plazoletas/categories.js | other | 197 | OK | - |
| src/shared/data/Plazoletas/categoryIcons.js | other | 67 | OK | - |
| src/shared/data/Plazoletas/service.js | other | 64 | OK | - |
| src/shared/data/RedesSociales/service.js | other | 94 | OK | - |
| src/shared/data/RedesSociales/socialData.js | other | 87 | OK | - |
| src/shared/data/Tienda/README.md | other |  | N/A | - |
| src/shared/data/Tienda/index.js | other | 63 | OK | - |
| src/shared/data/Tienda/storeHelpers.js | other | 278 | OK | - |
| src/shared/data/Tienda/storeService.js | other | 336 | OK | - |
| src/shared/data/Tienda/storeTypes.js | other | 232 | OK | - |
| src/shared/data/USAGE_EXAMPLES.md | other |  | N/A | - |
| src/shared/data/estadisticas/README.md | other |  | N/A | - |
| src/shared/data/estadisticas/estadisticasService.js | other | 720 | OK | - |
| src/shared/data/estadisticas/index.js | other | 33 | OK | - |
| src/shared/data/index.js | other | 141 | OK | - |
| src/shared/data/organizaciones/README.md | other |  | N/A | - |
| src/shared/data/organizaciones/index.js | other | 336 | OK | - |
| src/shared/data/perfil.js | other | 122 | OK | - |
| src/shared/data/products.js | other | 26 | OK | - |
| src/shared/data/stores.js | other | 41 | OK | - |
| src/shared/data/tracking/README.md | other |  | N/A | - |
| src/shared/data/tracking/trackingService.js | other | 224 | OK | - |
| src/shared/data/users.js | other | 36 | OK | - |
| src/shared/docs/CACHE_INVALIDATION_ARCHITECTURE.js | other | 386 | OK | - |
| src/shared/examples/CacheInvalidationExample.js | other | 184 | OK | - |
| src/shared/hooks/useMutationWithCache.js | other | 122 | OK | - |
| src/shared/hooks/useTracking.js | other | 216 | OK | - |
| src/shared/lib/getUsuarioByClerkId.js | other | 27 | CRITICAL | from-outside-repository, createClient-outside-config |
| src/shared/styles/Pagination.css | other |  | N/A | - |
| src/shared/styles/animationes.css | other |  | N/A | - |
| src/shared/styles/animations.css | other |  | N/A | - |
| src/shared/styles/containers.css | other |  | N/A | - |
| src/shared/styles/design-system-utils.js | other | 176 | OK | - |
| src/shared/styles/design-system.css | other |  | N/A | - |
| src/shared/styles/design-system.css.backup | other |  | MEDIUM | legacy-backup-file |
| src/shared/styles/themes.css | other |  | N/A | - |
| src/shared/utils/cacheInvalidation.js | other | 146 | OK | - |
| src/shared/utils/clerk-error-handler-safe.js | other | 477 | OK | - |
| src/shared/utils/clerk-error-handler.js | other | 443 | OK | - |
| src/shared/utils/clientImageCache.js | other | 386 | OK | - |
| src/shared/utils/imageCompression.js | other | 181 | OK | - |
| src/shared/utils/imageProxy.js | other | 335 | CRITICAL | from-outside-repository |
| src/shared/utils/tracking/TrackingBatch.js | other | 281 | OK | - |
| src/shared/utils/whatsappHelpers.js | other | 255 | OK | - |
| src/store/data/api.js | other | 40 | OK | - |
| src/store/data/dashboardData.js | other | 291 | OK | - |
| src/store/data/dynamicStats.js | other | 581 | OK | - |
| src/store/data/index.js | other | 7 | OK | - |
| src/store/data/organizationData.js | other | 876 | OK | - |
| src/store/data/productStats.json | other |  | N/A | - |
| src/store/data/products.json | other |  | N/A | - |
| src/store/data/sheinCategories.js | other | 69 | OK | - |
| src/store/data/sheinProducts.js | other | 169 | OK | - |
| src/store/view/components/AddProductButton.css | other |  | N/A | - |
| src/store/view/components/AddProductButton.jsx | other | 16 | OK | - |
| src/store/view/components/BottomNavigation.css | other |  | N/A | - |
| src/store/view/components/BottomNavigation.jsx | other | 87 | OK | - |
| src/store/view/components/CreateProductModal.css | other |  | N/A | - |
| src/store/view/components/CreateProductModal.jsx | other | 1015 | OK | - |
| src/store/view/components/Dashboard.css | other |  | N/A | - |
| src/store/view/components/DashboardHeader.css | other |  | N/A | - |
| src/store/view/components/DashboardHeader.jsx | other | 47 | OK | - |
| src/store/view/components/DashboardOptimized.css | other |  | N/A | - |
| src/store/view/components/DashboardProductModal.css | other |  | N/A | - |
| src/store/view/components/DashboardProducts.css | other |  | N/A | - |
| src/store/view/components/DashboardResponsiveHeader.css | other |  | N/A | - |
| src/store/view/components/DashboardResponsiveHeader.jsx | other | 132 | OK | - |
| src/store/view/components/DashboardStats.css | other |  | N/A | - |
| src/store/view/components/DashboardStats.jsx | other | 271 | OK | - |
| src/store/view/components/DashboardSubscription.css | other |  | N/A | - |
| src/store/view/components/DashboardTheme.css | other |  | N/A | - |
| src/store/view/components/ProductActions.css | other |  | N/A | - |
| src/store/view/components/ProfileImageUploader.css | other |  | N/A | - |
| src/store/view/components/ProfileImageUploader.jsx | other | 196 | OK | - |
| src/store/view/components/SellerProductsGrid.jsx | other | 191 | OK | - |
| src/store/view/components/SidebarDashboard.css | other |  | N/A | - |
| src/store/view/components/SidebarDashboard.jsx | other | 379 | OK | - |
| src/store/view/components/SidebarDashboardDrawer.css | other |  | N/A | - |
| src/store/view/components/css/layout.css | other |  | N/A | - |
| src/store/view/components/css/products.css | other |  | N/A | - |
| src/store/view/components/css/variables.css | other |  | N/A | - |
| src/store/view/components/dashboard/CategoryFilter/CategoryFilter.css | other |  | N/A | - |
| src/store/view/components/dashboard/CategoryFilter/CategoryFilter.jsx | other | 31 | OK | - |
| src/store/view/components/dashboard/CategoryFilter/index.js | other | 1 | OK | - |
| src/store/view/components/dashboard/DashboardHeader/DashboardHeader.css | other |  | N/A | - |
| src/store/view/components/dashboard/DashboardHeader/DashboardHeader.jsx | other | 162 | OK | - |
| src/store/view/components/dashboard/DashboardHeader/index.js | other | 2 | OK | - |
| src/store/view/components/dashboard/DashboardSearchBar.jsx | other | 51 | OK | - |
| src/store/view/components/dashboard/ProductModal/ProductModal.css | other |  | N/A | - |
| src/store/view/components/dashboard/ProductModal/ProductModal.jsx | other | 1 | OK | - |
| src/store/view/components/dashboard/ProductModal/ProductModal.module.css | other |  | N/A | - |
| src/store/view/components/dashboard/ProductsGrid/ProductsGrid.css | other |  | N/A | - |
| src/store/view/components/dashboard/ProductsGrid/ProductsGrid.jsx | other | 1 | OK | - |
| src/store/view/components/dashboard/ProductsGrid/ProductsGrid.module.css | other |  | N/A | - |
| src/store/view/components/dashboard/SocialLinks/SocialLinks.css | other |  | N/A | - |
| src/store/view/components/dashboard/SocialLinks/SocialLinks.jsx | other | 44 | OK | - |
| src/store/view/components/dashboard/SocialLinks/index.js | other | 1 | OK | - |
| src/store/view/components/dashboard/ThemeToggle/ThemeToggle.css | other |  | N/A | - |
| src/store/view/components/dashboard/ThemeToggle/ThemeToggle.jsx | other | 86 | OK | - |
| src/store/view/components/dashboard/ThemeToggle/index.js | other | 2 | OK | - |
| src/store/view/data/dashboardData.js | other | 21 | OK | - |
| src/store/view/pages/DashboardCategoriesPage.jsx | other | 38 | CRITICAL | from-outside-repository |
| src/store/view/pages/DashboardHomePageOptimized.jsx | other | 540 | OK | - |
| src/store/view/pages/DashboardLinksPage.jsx | other | 11 | OK | - |
| src/store/view/pages/DashboardProductsPage.css | other |  | N/A | - |
| src/store/view/pages/DashboardProductsPage.jsx | other | 99 | OK | - |
| src/store/view/pages/SellerDashboard.jsx | other | 181 | OK | - |
| styles/README-FORM-STYLES.md | other |  | N/A | - |
| styles/form-styles-global.css | other |  | N/A | - |
| styles/globals.css | other |  | N/A | - |
| styles/guide-system-global.css | other |  | N/A | - |
| styles/theme-variables.css | other |  | N/A | - |
| styles/themes.css | other |  | N/A | - |