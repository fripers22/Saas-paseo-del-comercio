# Backlog Critico De Arquitectura

Fuente: .github/project-context/architecture-full-audit.md

- Total CRITICAL: 162
- Total HIGH: 46

## CRITICAL

| Archivo | Categoria | Lineas | Hallazgos |
|---|---:|---:|---|
| backend/scripts/node-cache/bulk-download-cache-verification.js | script | 214 | from-outside-repository |
| backend/scripts/node-cache/diagnose-cache-system.js | script | 470 | from-outside-repository |
| backend/scripts/node-cache/measure-cache-performance.js | script | 225 | from-outside-repository |
| backend/scripts/node-cache/verify-cache-functionality.js | script | 287 | from-outside-repository |
| backend/supabase/config/database.connection.config.js | other | 206 | from-outside-repository |
| backend/supabase/config/supabase.client.config.js | other | 166 | from-outside-repository |
| backend/supabase/utils/database.utils.js | other | 427 | from-outside-repository |
| components/Filtros/FilterSidebar.jsx | other | 420 | forbidden-shared-data-import |
| components/OptimizedImage.jsx | other | 294 | from-outside-repository |
| lib/storage/ImageStorageService.js | other | 335 | from-outside-repository |
| pages/_app.jsx | other | 187 | forbidden-shared-data-import |
| pages/api/_lib/auth-helpers.js | api-route | 106 | over-limit(40) |
| pages/api/_middleware/auth.js | api-route | 176 | over-limit(40) |
| pages/api/admin/dashboard.js | api-route | 58 | over-limit(40) |
| pages/api/admin/productos.js | api-route | 335 | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/auth/logout.js | api-route | 79 | over-limit(40) |
| pages/api/cache/invalidate-footer.js | api-route | 75 | over-limit(40), error.stack-in-api |
| pages/api/cache/invalidate.js | api-route | 156 | over-limit(40), error.stack-in-api |
| pages/api/cache/stats.js | api-route | 137 | over-limit(40) |
| pages/api/cardsproductos/index.js | api-route | 245 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/contactos-empresa/create.js | api-route | 86 | over-limit(40), error.stack-in-api |
| pages/api/contactos-empresa/delete/[id].js | api-route | 78 | over-limit(40), error.stack-in-api |
| pages/api/contactos-empresa/get-all.js | api-route | 63 | over-limit(40), error.stack-in-api |
| pages/api/contactos-empresa/update/[id].js | api-route | 115 | over-limit(40), error.stack-in-api |
| pages/api/debug-tiendas.js | api-route | 141 | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/debug/buscar-tiendas.js | api-route | 95 | over-limit(40), from-outside-repository |
| pages/api/debug/debug-historico.js | api-route | 175 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/debug/diagnostico-dashboard.js | api-route | 192 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/debug/diagnostico-fechas.js | api-route | 98 | over-limit(40) |
| pages/api/debug/diagnostico-usuario.js | api-route | 151 | over-limit(40), from-outside-repository |
| pages/api/debug/estadisticas-status.js | api-route | 115 | over-limit(40), from-outside-repository |
| pages/api/debug/health.js | api-route | 113 | over-limit(40), from-outside-repository |
| pages/api/debug/investigar-productos.js | api-route | 89 | over-limit(40), from-outside-repository |
| pages/api/debug/schema-interaccion.js | api-route | 54 | over-limit(40), from-outside-repository |
| pages/api/debug/schema-usuario.js | api-route | 69 | over-limit(40), from-outside-repository |
| pages/api/debug/simular-dashboard.js | api-route | 99 | over-limit(40), error.stack-in-api |
| pages/api/debug/test-db.js | api-route | 118 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/debug/test-kpis.js | api-route | 149 | over-limit(40), from-outside-repository |
| pages/api/debug/test-tienda-trigger.js | api-route | 122 | over-limit(40), from-outside-repository |
| pages/api/debug/tracking-status.js | api-route | 94 | over-limit(40), from-outside-repository |
| pages/api/debug/vincular-usuario.js | api-route | 165 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/equipo-marketing/config.js | api-route | 99 | over-limit(40) |
| pages/api/equipo-marketing/members.js | api-route | 99 | over-limit(40) |
| pages/api/equipo-marketing/members/[id].js | api-route | 137 | over-limit(40) |
| pages/api/equipo-marketing/upload-image.js | api-route | 116 | over-limit(40) |
| pages/api/estadisticas/batch.js | api-route | 153 | over-limit(40), from-outside-repository |
| pages/api/estadisticas/historico.js | api-route | 269 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/estadisticas/kpis.js | api-route | 232 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/estadisticas/productos/top.js | api-route | 185 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/imagenes/delete.js | api-route | 97 | over-limit(40), error.stack-in-api |
| pages/api/imagenes/upload.js | api-route | 170 | over-limit(40), from-outside-repository |
| pages/api/images/proxy.js | api-route | 415 | over-limit(40) |
| pages/api/images/signed.js | api-route | 76 | over-limit(40) |
| pages/api/images/stats.js | api-route | 64 | over-limit(40) |
| pages/api/images/upload-with-variants.js | api-route | 207 | over-limit(40), from-outside-repository |
| pages/api/intro-images.js | api-route | 58 | over-limit(40) |
| pages/api/lib/getUsuarioByClerkId.js | api-route | 75 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/miembros/[id]/aceptar.js | api-route | 115 | over-limit(40), from-outside-repository |
| pages/api/miembros/[id]/rechazar.js | api-route | 115 | over-limit(40), from-outside-repository |
| pages/api/notificaciones/[id].js | api-route | 122 | over-limit(40), from-outside-repository |
| pages/api/notificaciones/index.js | api-route | 88 | over-limit(40), from-outside-repository |
| pages/api/notificaciones/stream.js | api-route | 113 | over-limit(40), from-outside-repository |
| pages/api/organizaciones/[id].js | api-route | 593 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/imagenes.js | api-route | 319 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/miembros/[memberId].js | api-route | 344 | over-limit(40), error.stack-in-api |
| pages/api/organizaciones/[id]/miembros/[memberId]/aceptar.js | api-route | 43 | over-limit(40) |
| pages/api/organizaciones/[id]/miembros/[memberId]/rechazar.js | api-route | 43 | over-limit(40) |
| pages/api/organizaciones/[id]/miembros/[memberId]/reenviar.js | api-route | 176 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/miembros/index.js | api-route | 357 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/organizaciones/[id]/tiendas-miembros.js | api-route | 182 | over-limit(40), from-outside-repository |
| pages/api/organizaciones/[id]/tiendas-publico.js | api-route | 244 | over-limit(40), from-outside-repository |
| pages/api/organizaciones/[id]/tiendas/index.js | api-route | 268 | over-limit(40), from-outside-repository |
| pages/api/organizaciones/by-anfitrion.js | api-route | 74 | over-limit(40), from-outside-repository |
| pages/api/organizaciones/index.js | api-route | 261 | over-limit(40), error.stack-in-api |
| pages/api/organizaciones/miembros/by-usuario.js | api-route | 94 | over-limit(40), from-outside-repository |
| pages/api/organizaciones/search.js | api-route | 116 | over-limit(40), error.stack-in-api |
| pages/api/organizaciones/tipos.js | api-route | 65 | over-limit(40), error.stack-in-api |
| pages/api/plazoletas/[id].js | api-route | 238 | over-limit(40), from-outside-repository |
| pages/api/plazoletas/create.js | api-route | 194 | over-limit(40), error.stack-in-api, from-outside-repository |
| pages/api/plazoletas/get-all.js | api-route | 95 | over-limit(40), error.stack-in-api |
| pages/api/products/[id].js | api-route | 195 | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/products/[id]/reviews.js | api-route | 529 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/products/[id]/suggestions.js | api-route | 269 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/products/create.js | api-route | 183 | over-limit(40), error.stack-in-api |
| pages/api/products/increment-view.js | api-route | 106 | over-limit(40), from-outside-repository |
| pages/api/products/index.js | api-route | 158 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/redes-sociales/create.js | api-route | 86 | over-limit(40), error.stack-in-api |
| pages/api/redes-sociales/delete/[id].js | api-route | 78 | over-limit(40), error.stack-in-api |
| pages/api/redes-sociales/get-all.js | api-route | 63 | over-limit(40), error.stack-in-api |
| pages/api/redes-sociales/update/[id].js | api-route | 115 | over-limit(40), error.stack-in-api |
| pages/api/search/index.js | api-route | 380 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/stats-kpis.js | api-route | 86 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id].js | api-route | 172 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id]/delete.js | api-route | 229 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id]/productos/count.js | api-route | 60 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/[id]/update.js | api-route | 406 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/tiendas/by-user.js | api-route | 190 | over-limit(40), error.stack-in-api, from-outside-repository, createClient-outside-config |
| pages/api/tiendas/check-limit.js | api-route | 62 | over-limit(40) |
| pages/api/tiendas/crear.js | api-route | 429 | over-limit(40), from-outside-repository |
| pages/api/tiendas/index.js | api-route | 198 | over-limit(40), from-outside-repository, createClient-outside-config |
| pages/api/upload/image.js | api-route | 135 | over-limit(40) |
| pages/api/upload/producto-imagen.js | api-route | 211 | over-limit(40), error.stack-in-api |
| pages/api/usuarios/[id].js | api-route | 76 | over-limit(40) |
| pages/api/usuarios/buscar.js | api-route | 133 | over-limit(40), from-outside-repository |
| pages/api/usuarios/has-role.js | api-route | 79 | over-limit(40) |
| pages/api/usuarios/is-admin.js | api-route | 123 | over-limit(40) |
| pages/api/usuarios/me.js | api-route | 80 | over-limit(40) |
| pages/api/usuarios/sync.js | api-route | 248 | over-limit(40), error.stack-in-api |
| scripts/check-usuario-schema.mjs | script | 163 | from-outside-repository, createClient-outside-config |
| scripts/data-quality/check-products-without-name.js | script | 135 | from-outside-repository, createClient-outside-config |
| scripts/diagnostics/dashboard/diagnose-estadisticas.js | script | 132 | from-outside-repository, createClient-outside-config |
| scripts/diagnostics/diagnose-estadisticas-401.js | script | 109 | from-outside-repository |
| scripts/images/migration/verify-organization-images.js | script | 106 | from-outside-repository |
| scripts/images/variants/check-image-variants.js | script | 125 | from-outside-repository, createClient-outside-config |
| scripts/images/variants/regenerate-image-variants.js | script | 360 | from-outside-repository, createClient-outside-config |
| scripts/qa/responsive-matrix.js | script | 238 | from-outside-repository |
| scripts/storage/CloudflareR2/audit/audit-storage-integration.js | script | 327 | from-outside-repository |
| scripts/storage/CloudflareR2/benchmark-image-loading.js | script | 386 | from-outside-repository |
| scripts/storage/CloudflareR2/diagnose-plazoletas-variants.js | script | 90 | from-outside-repository |
| scripts/storage/CloudflareR2/diagnose-product-edit-prefill-and-images.js | script | 170 | from-outside-repository |
| scripts/storage/CloudflareR2/regenerate-plazoleta-variants.js | script | 255 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-cache/stress-test-cache-dedup.js | script | 156 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-cache/verify-cache-invalidation-runtime.js | script | 264 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-cache/verify-image-cache-runtime.js | script | 221 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-database/estimate-r2-monthly-cost.js | script | 233 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-database/verify-db-variant-persistence.js | script | 156 | from-outside-repository, createClient-outside-config |
| scripts/storage/CloudflareR2/verify-database/verify-migrated-db-images-visibility.js | script | 224 | from-outside-repository, createClient-outside-config |
| scripts/storage/CloudflareR2/verify-database/verify-storage-url-sources.js | script | 219 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-delete/verify-image-deletion-r2-flows.js | script | 218 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-gif-principal-skip.js | script | 135 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-insert/verify-form-insert-update-r2-flows.js | script | 385 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-legacy/smoke-test-legacy-urls.js | script | 229 | from-outside-repository, createClient-outside-config |
| scripts/storage/CloudflareR2/verify-review-images-cache-flow.js | script | 159 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-server-cache-invalidation-integrity.js | script | 188 | from-outside-repository |
| scripts/storage/CloudflareR2/verify-variants-all-tables.js | script | 98 | from-outside-repository |
| scripts/update-thomas-to-maria.js | script | 72 | from-outside-repository, createClient-outside-config |
| scripts/verify-usuario-schema.mjs | script | 83 | from-outside-repository, createClient-outside-config |
| src/features/administracionBD/view/pages/AgregarProductoPage.jsx | feature-page | 672 | over-limit(180), from-outside-repository, fetch-in-view-layer |
| src/features/category/view/components/CategoryPlazaSlider.jsx | feature-component | 232 | over-limit(150), from-outside-repository |
| src/features/dashboard/hooks/useProductsRealtime.js | viewmodel-hook | 90 | supabase-in-ui-layer |
| src/features/dashboard/view/components/CreateOrganizationModal.jsx | feature-component | 812 | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/EditOrganizationModal.jsx | feature-component | 830 | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/InviteMemberModal.jsx | feature-component | 513 | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/ManageOrganizationPanel.jsx | feature-component | 485 | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/OrganizationSection.jsx | feature-component | 326 | over-limit(150), forbidden-shared-data-import |
| src/features/dashboard/view/components/ProductsSection.jsx | feature-component | 688 | over-limit(150), from-outside-repository, fetch-in-view-layer |
| src/features/dashboard/view/components/StatsSectionNew.jsx | feature-component | 835 | over-limit(150), forbidden-shared-data-import, fetch-in-view-layer |
| src/features/dashboard/view/components/organization/MemberCard.jsx | feature-component | 116 | forbidden-shared-data-import |
| src/features/dashboard/view/components/organization/MembersSection.jsx | feature-component | 198 | over-limit(150), forbidden-shared-data-import |
| src/features/dashboard/view/components/organization/OrganizationHeader.jsx | feature-component | 182 | over-limit(150), forbidden-shared-data-import |
| src/features/filtro/ProductGrid.jsx | other | 521 | from-outside-repository |
| src/features/home/view/components/ButtonsHome/PlanosModal.jsx | feature-component | 174 | over-limit(150), from-outside-repository |
| src/features/home/view/components/PlazaGrid/PlazaGrid.jsx | feature-component | 352 | over-limit(150), from-outside-repository |
| src/features/organization/view/components/Pagination.jsx | feature-component | 58 | from-outside-repository |
| src/features/products/USAGE_EXAMPLE.js | other | 208 | from-outside-repository |
| src/features/products/view/components/ProductInfo/hooks/useReviews.js | viewmodel-hook | 263 | over-limit(120), from-outside-repository, fetch-in-view-layer |
| src/features/store/view/pages/hooks/useProductForm.js | viewmodel-hook | 1072 | over-limit(120), from-outside-repository, fetch-in-view-layer |
| src/features/store/view/pages/hooks/useStoreInit.js | viewmodel-hook | 149 | over-limit(120), forbidden-shared-data-import |
| src/features/store/view/pages/hooks/useStoreSubmission.js | viewmodel-hook | 263 | over-limit(120), forbidden-shared-data-import, fetch-in-view-layer |
| src/shared/lib/getUsuarioByClerkId.js | other | 27 | from-outside-repository, createClient-outside-config |
| src/shared/utils/imageProxy.js | other | 335 | from-outside-repository |
| src/store/view/pages/DashboardCategoriesPage.jsx | other | 38 | from-outside-repository |

## HIGH

| Archivo | Categoria | Lineas | Hallazgos |
|---|---:|---:|---|
| components/AdminRoute.jsx | other | 94 | fetch-in-view-layer |
| pages/api/categorias/index.js | api-route | 39 | error.stack-in-api |
| pages/crear-tienda.jsx | other | 265 | fetch-in-view-layer |
| pages/producto/[id].jsx | other | 240 | fetch-in-view-layer |
| src/features/administracionBD/view/pages/AgregarPlazoletaPage.jsx | feature-page | 1167 | over-limit(180), fetch-in-view-layer |
| src/features/administracionBD/view/pages/GestionarContactosPage.jsx | feature-page | 801 | over-limit(180), fetch-in-view-layer |
| src/features/administracionBD/view/pages/GestionarRedesSocialesPage.jsx | feature-page | 744 | over-limit(180), fetch-in-view-layer |
| src/features/category/view/components/StoreShowcase/StoreShowcase.jsx | feature-component | 241 | over-limit(150) |
| src/features/category/view/pages/CategoryPage.jsx | feature-page | 305 | over-limit(180), fetch-in-view-layer |
| src/features/category/viewmodel/useCategoryViewModel.js | viewmodel-hook | 178 | over-limit(120) |
| src/features/dashboard/hooks/useOrganizationData.js | viewmodel-hook | 242 | over-limit(120) |
| src/features/dashboard/view/components/PoliciesModal.jsx | feature-component | 203 | over-limit(150) |
| src/features/dashboard/view/components/StoreInfoSection.jsx | feature-component | 295 | over-limit(150), fetch-in-view-layer |
| src/features/equipo_marketing/hooks/useEquipoMarketing.js | viewmodel-hook | 322 | over-limit(120) |
| src/features/home/view/components/ElevatorSystem/DesktopElevatorIndicator.jsx | feature-component | 183 | over-limit(150) |
| src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.jsx | feature-component | 172 | over-limit(150) |
| src/features/home/view/components/FloorNavigation/MobileFloorButtons.jsx | feature-component | 153 | over-limit(150) |
| src/features/home/view/components/IntroductionView.jsx | feature-component | 153 | over-limit(150) |
| src/features/home/view/components/PlazaCard/PlazaCard.jsx | feature-component | 268 | over-limit(150) |
| src/features/home/view/hooks/useImagePreloader.js | viewmodel-hook | 180 | over-limit(120) |
| src/features/home/view/pages/HomePage.jsx | feature-page | 401 | over-limit(180), fetch-in-view-layer |
| src/features/home/view/pages/HomePage/hooks/useOrganizationsFetch.js | viewmodel-hook | 47 | fetch-in-view-layer |
| src/features/home/view/pages/HomePage/hooks/useResponsiveBreakpoints.js | viewmodel-hook | 134 | over-limit(120) |
| src/features/home/view/pages/HomePage/utils/styleHelpers.js | feature-page | 303 | over-limit(180) |
| src/features/organization/view/pages/OrganizationPage.jsx | feature-page | 215 | over-limit(180) |
| src/features/organization/viewmodel/useOrganizationViewModel.js | viewmodel-hook | 274 | over-limit(120) |
| src/features/products/view/components/ProductDetailModal/ProductDetailModal.jsx | feature-component | 755 | over-limit(150), fetch-in-view-layer |
| src/features/products/view/components/ProductGallery/ProductGallery.jsx | feature-component | 272 | over-limit(150) |
| src/features/products/view/components/ProductInfo/ProductInfo.jsx | feature-component | 417 | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/ImageGalleryModal.jsx | feature-component | 165 | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/InfoTab.jsx | feature-component | 247 | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/ReviewForm.jsx | feature-component | 299 | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/SocialLinks.jsx | feature-component | 152 | over-limit(150) |
| src/features/products/view/components/ProductInfo/components/StoreCard.jsx | feature-component | 218 | over-limit(150) |
| src/features/store/view/pages/CreateProductPage.jsx | feature-page | 195 | over-limit(180) |
| src/features/store/view/pages/CreateStorePage.jsx | feature-page | 839 | over-limit(180) |
| src/features/store/view/pages/StorePage.jsx | feature-page | 842 | over-limit(180), fetch-in-view-layer |
| src/features/store/view/pages/components/ImageUpload.jsx | feature-page | 202 | over-limit(180) |
| src/features/store/view/pages/components/PhoneInput.jsx | feature-page | 246 | over-limit(180) |
| src/features/store/view/pages/components/ProductModal/ProductModal.jsx | feature-page | 668 | over-limit(180), fetch-in-view-layer |
| src/features/store/view/pages/components/StoreStand/StoreStand.jsx | feature-page | 268 | over-limit(180) |
| src/features/store/view/pages/constants/icons.js | feature-page | 418 | over-limit(180) |
| src/features/store/view/pages/hooks/useBusinessDays.js | viewmodel-hook | 138 | over-limit(120) |
| src/features/store/view/pages/hooks/useFileUpload.js | viewmodel-hook | 165 | over-limit(120), fetch-in-view-layer |
| src/features/store/view/pages/hooks/useStoreAuth.js | viewmodel-hook | 109 | fetch-in-view-layer |
| src/features/store/view/pages/hooks/useStoreValidation.js | viewmodel-hook | 149 | over-limit(120) |
