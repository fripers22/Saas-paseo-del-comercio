# API Payments ePayco

Este módulo es la puerta de entrada HTTP para pagos.
Recibe peticiones desde frontend y las pasa al backend de pagos sin mezclar responsabilidades.

## ¿Para qué sirve cada carpeta?

- `plans/`: responde información de planes disponibles.
- `checkout/`: recibe peticiones para crear y confirmar pagos.
- `webhook/`: recibe avisos automáticos de ePayco.
- `subscription/`: consulta estado de suscripción y permite cancelación.
- `access/`: valida si un usuario puede entrar a secciones protegidas.
- `_bridge/`: puente interno para conectar endpoint con lógica backend.

## ¿Qué hace cada endpoint?

- `plans/index.js`: entrega planes disponibles para mostrar en frontend.
- `checkout/create.js`: inicia el proceso de pago.
- `checkout/confirm.js`: confirma resultado después del pago.
- `webhook/index.js`: recibe cambios de estado enviados por ePayco.
- `subscription/current.js`: consulta plan/suscripción actual del usuario.
- `subscription/cancel.js`: cancela la renovación (sin reembolso).
- `access/check.js`: decide si hay acceso a dashboard y crear tienda.
- `health.js`: confirma que el módulo de pagos está operativo.

## ¿Qué hace cada bridge?

- `_bridge/index.js`: punto central para exportar bridges.
- `_bridge/plans.bridge.js`: conecta endpoint de planes con backend.
- `_bridge/checkout-create.bridge.js`: conecta creación de checkout con backend.
- `_bridge/checkout-confirm.bridge.js`: conecta confirmación con backend.
- `_bridge/webhook.bridge.js`: conecta webhook con backend.
- `_bridge/subscription-current.bridge.js`: conecta consulta de suscripción con backend.
- `_bridge/subscription-cancel.bridge.js`: conecta cancelación con backend.
- `_bridge/access-check.bridge.js`: conecta validación de acceso con backend.
- `_bridge/health.bridge.js`: conecta endpoint de salud con backend.

## Estado temporal actual

Los endpoints de esta carpeta están en modo mantenimiento temporal y responden `503`.
Motivo: se detectó corrupción masiva en handlers y adapters del módulo `backend/epayco` (archivos vacíos o reemplazados con contenido ajeno).

Mientras se restaura el backend de pagos, esta capa solo expone respuestas controladas para evitar errores de compilación y rutas rotas en runtime.

## Flujo simple

1. El frontend llama un endpoint en `pages/api/payments/epayco`.
2. Ese endpoint pasa la petición al archivo correspondiente en `_bridge`.
3. El bridge la envía al módulo backend en `backend/epayco`.
4. El backend aplica reglas de negocio y devuelve la respuesta.

## Restauración pendiente (obligatoria)

- Rehidratar adapters de `backend/epayco/interfaces/http/adapters/nextjs/**`.
- Rehidratar controladores y use-cases del módulo `backend/epayco`.
- Reemplazar handlers `503` por thin controllers funcionales por endpoint.
- Validar con `npm run build` y `npm run arch:scan:phase2` al cierre.

## Por desarrollar

- Aplicar filtro global de visibilidad pública por suscripción activa en endpoints de catálogo y búsqueda.
- Alcance inicial propuesto:
	- `pages/api/tiendas/index.js`
	- `pages/api/tiendas/[id].js`
	- `pages/api/cardsproductos/index.js`
	- `pages/api/search/index.js`
- Regla funcional esperada:
	- Si la suscripción del usuario no está activa, su tienda y productos no deben aparecer en vistas públicas.
- Nota de arquitectura:
	- La suscripción seguirá siendo por `usuario_id`.
	- `tienda.suscripcion_activa` se usará solo como cache derivado para lectura/visibilidad.
