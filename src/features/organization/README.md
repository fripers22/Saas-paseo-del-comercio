# Feature Organization

## Proposito
Centralizar la gestion de organizaciones y miembros con arquitectura por capas.
Los endpoints de organizaciones en pages/api ya funcionan como thin controllers y delegan la logica al feature.

## Estructura

```
src/features/organization/
├── domain/
├── application/
│   ├── services/
│   └── use-cases/
├── infrastructure/
│   └── repositories/
├── view/
└── viewmodel/
```

## Responsabilidades Por Capa

- domain: constantes y contratos de dominio.
- application/use-cases: orquestacion de flujo API (validacion de reglas, delegacion, respuesta de negocio).
- application/services: validaciones y mapeos reutilizables.
- infrastructure/repositories: acceso a datos, storage, cache y notificaciones legacy.
- view/viewmodel: UI y estado del cliente.

## Endpoints Cubiertos En Actividad 9

- GET/POST /api/organizaciones
- GET/PUT/DELETE /api/organizaciones/[id]
- GET /api/organizaciones/search
- GET /api/organizaciones/tipos
- GET /api/organizaciones/by-anfitrion
- GET /api/organizaciones/miembros/by-usuario
- GET/POST /api/organizaciones/[id]/imagenes
- GET /api/organizaciones/[id]/tiendas
- GET /api/organizaciones/[id]/tiendas-publico
- GET /api/organizaciones/[id]/tiendas-miembros
- GET/POST /api/organizaciones/[id]/miembros
- GET/PUT/DELETE /api/organizaciones/[id]/miembros/[memberId]
- PUT /api/organizaciones/[id]/miembros/[memberId]/aceptar
- PUT /api/organizaciones/[id]/miembros/[memberId]/rechazar
- POST /api/organizaciones/[id]/miembros/[memberId]/reenviar

## Dependencias De Entrada/Salida

- Entrada: requests HTTP de pages/api/organizaciones/**.
- Salida: respuestas JSON estables para dashboard y organization viewmodel.
- Integraciones internas: backend/supabase/services/organizacion, modelos legacy, cache de organizaciones e image cache, storage de imagenes.

## Limites Del Modulo

- No usar Supabase directo en view ni viewmodel.
- No agregar logica de negocio en pages/api/organizaciones/**.
- No exponer error.stack ni detalles internos en respuestas API.

## Deuda Tecnica Pendiente

- El use case fetch-organization-from-api.use-case.js aun supera el limite recomendado (archivo legacy de cliente).
- Hay documentacion historica del feature pendiente de consolidacion/eliminacion en siguientes iteraciones.

1. **Reemplazar datos mockeados** en `useOrganizationViewModel.js`
2. **Crear servicio API** en `src/services/organizationService.js`
3. **Actualizar las consultas** a Supabase si es necesario
4. **Mantener la misma estructura de datos** para compatibilidad

## 📝 Notas Importantes

- Todos los estilos son inline con CSS-in-JS (styled-jsx)
- Los componentes son totalmente responsive
- El viewmodel usa datos mockeados para desarrollo
- La paginación recarga automáticamente al cambiar página
- Los enlaces de redes sociales abren en nueva pestaña

## ✅ Checklist de Implementación

- ✅ Estructura de carpetas
- ✅ Hook viewmodel con datos mockeados
- ✅ Componente Banner
- ✅ Componente Logo
- ✅ Componente Description + Social
- ✅ Componente Store Card
- ✅ Componente Grid
- ✅ Componente Pagination
- ✅ Página principal (OrganizationPage)
- ✅ Página dinámica Next.js
- ✅ Estilos responsive
- ✅ Manejo de errores y estados

## 🎯 Próximos Pasos

1. Prueba la vista en `/organizacion/paseo-del-comercio`
2. Personaliza los datos mockeados según tu necesidad
3. Agrega más organizaciones a `MOCK_ORGANIZATIONS`
4. Integra con backend cuando esté listo
5. Agrega navegación desde otras vistas
