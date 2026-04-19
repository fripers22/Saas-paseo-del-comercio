# Feature: Auth

Gestiona autenticacion, sincronizacion de usuario y estado de sesion.

## Capas

- `domain/`: entidades puras de autenticacion.
- `application/use-cases/`: casos de uso de login, logout, sincronizacion de usuario y autorizacion para API.
- `infrastructure/repositories/`: acceso a datos y proveedores de autenticacion.
- `view/`: pantallas de login y registro.
- `viewmodel/`: hooks de estado para UI de autenticacion.

## Endpoints relacionados

- `pages/api/usuarios/sync`: sincroniza usuario de Clerk con tabla `usuario`.
- `pages/api/usuarios/me`: consulta usuario autenticado.
- `pages/api/usuarios/[id]`: consulta perfil publico de usuario por ID.
- `pages/api/usuarios/has-role`: valida rol solicitado para el usuario actual.
- `pages/api/usuarios/is-admin`: valida rol admin desde sesion Clerk en cookies.
- `pages/api/_lib/auth-helpers`: adaptador de autorizacion que delega a use-cases del feature auth.

## Limites

- La logica de negocio de sincronizacion no debe vivir en API routes.
- El acceso a Supabase debe quedar en `infrastructure/repositories/`.
- Las respuestas HTTP se construyen solo en el controlador de `pages/api/`.
