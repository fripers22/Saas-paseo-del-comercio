# Feature: Debug

Feature transicional para endpoints de diagnostico movidos desde pages/api hacia una ubicacion de repositorios permitida.

## Proposito

Centralizar endpoints de debug sin mantener queries directas en controllers de pages/api.

## Responsabilidades por capa

- `infrastructure/repositories/`: implementaciones actuales de endpoints debug.
- `pages/api/debug/**` y `pages/api/debug-tiendas.js`: wrappers delgados que delegan a este feature.

## Dependencias de entrada y salida

- Entrada: requests HTTP de rutas debug en `pages/api/debug/**`.
- Salida: respuestas JSON de diagnostico para operacion interna.

## Limites explicitos

- No agregar logica de UI en este feature.
- No importar este feature desde `view/` ni `viewmodel/`.
- No mover aqui reglas de negocio de dominio productivo; solo diagnostico.

## Deuda tecnica pendiente

- Definir si estos endpoints se mantienen solo en desarrollo o se eliminan gradualmente.
- Evaluar extraccion de validaciones comunes para reducir repeticion entre handlers debug.
