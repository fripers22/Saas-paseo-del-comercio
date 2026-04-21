# Equipo Marketing

## Proposito
Restaurar el boton flotante y modal de contacto de marketing en Home con el mismo comportamiento visual esperado por negocio.

## Estructura
- `view/components/`: componentes de UI del boton y modal.
- `view/styles/`: estilos del modal y boton flotante.
- `viewmodel/`: hook de estado para abrir/cerrar modal y cargar datos de API.

## Dependencias
- `src/shared/context/ThemeContext` para modo claro/oscuro.
- API interna legacy: `/api/equipo-marketing/members` y `/api/equipo-marketing/config`.

## API publica del feature
- `useEquipoMarketing` en `viewmodel/useEquipoMarketing.js`.
- `ContactFloatingButton` y `ContactModal` en `view/components/`.

## Limites
- No contiene acceso directo a Supabase.
- No define logica de negocio de pagos ni catalogo.

## Deuda tecnica pendiente
- Migrar el feature completo a estructura Clean Architecture (domain/application/infrastructure/viewmodel/view).
- Reemplazar API legacy por controllers thin con casos de uso.
