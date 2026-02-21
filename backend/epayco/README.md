# Backend ePayco (pagos)

Este módulo es el “cerebro” de pagos en el servidor.
Aquí se decide qué pasa cuando alguien paga, cancela o cuando llega una notificación de ePayco.

## ¿Para qué sirve cada carpeta?

- `domain/`: reglas del negocio. Aquí vive la lógica importante de pagos y suscripciones.
- `application/`: pasos que ejecuta el sistema (crear pago, cancelar, validar acceso, etc.).
- `infrastructure/`: conexión con el mundo real (ePayco, base de datos, variables de entorno).
- `interfaces/`: puertas de entrada HTTP (lo que recibe peticiones de la app/API).
- `shared/`: cosas reutilizables (constantes, errores comunes, utilidades).

## ¿Qué hace cada archivo?

### domain/entities
- `payment.entity.js`: representa un pago dentro del sistema.
- `subscription.entity.js`: representa una suscripción activa, vencida o cancelada.

### domain/value-objects
- `payment-status.vo.js`: lista de estados válidos de un pago (ej: pendiente, aprobado, fallido).
- `plan-cycle.vo.js`: define ciclos permitidos del plan (mensual, trimestral, anual).

### domain/services
- `subscription-access.service.js`: decide si un usuario puede entrar a zonas protegidas según su plan.

### application/use-cases
- `create-checkout.use-case.js`: crea la operación inicial para pagar un plan.
- `handle-webhook.use-case.js`: procesa lo que ePayco notifica automáticamente.
- `cancel-subscription.use-case.js`: marca la suscripción para no renovar (sin quitar tiempo ya pagado).
- `sync-subscription-status.use-case.js`: actualiza estado de suscripción y rol del usuario.

### application/dto
- `create-checkout.dto.js`: formato esperado para pedir creación de checkout.
- `webhook-event.dto.js`: formato esperado de los datos que llegan por webhook.
- `access-check.dto.js`: formato esperado para verificar permisos de acceso.

### infrastructure/providers
- `epayco-client.js`: archivo que hará las llamadas directas a ePayco.
- `epayco-signature.js`: validará que los avisos realmente vienen de ePayco.

### infrastructure/persistence
- `subscriptions.repository.js`: lecturas/escrituras de suscripciones en base de datos.
- `payments.repository.js`: lecturas/escrituras de pagos en base de datos.
- `payment-events.repository.js`: guarda eventos recibidos (útil para trazabilidad e idempotencia).

### infrastructure/config
- `env.js`: centraliza variables de entorno de pagos (llaves, URLs, modo).

### interfaces/http/controllers
- `checkout.controller.js`: recibe peticiones de checkout y las envía al caso de uso.
- `webhook.controller.js`: recibe notificaciones automáticas de ePayco.
- `subscription.controller.js`: atiende consulta/cancelación de suscripción.
- `access.controller.js`: revisa si el usuario tiene acceso por su plan.

### interfaces/http/routes
- `checkout.routes.js`: rutas de creación/confirmación de pago.
- `webhook.routes.js`: ruta para webhook.
- `subscription.routes.js`: rutas de suscripción.
- `access.routes.js`: rutas para validar acceso.

### interfaces/http/middlewares
- `auth.middleware.js`: comprueba que la petición venga de usuario autenticado.
- `idempotency.middleware.js`: evita procesar dos veces el mismo evento.
- `subscription-guard.middleware.js`: bloquea acciones si no hay plan activo.

### interfaces/http/adapters/nextjs
- `index.js`: punto de exportación de adapters para endpoints Next.js.
- `plans.adapter.js`: conecta endpoint de planes con lógica backend.
- `checkout-create.adapter.js`: conecta endpoint de crear checkout.
- `checkout-confirm.adapter.js`: conecta endpoint de confirmación.
- `webhook.adapter.js`: conecta endpoint webhook.
- `subscription-current.adapter.js`: conecta endpoint de suscripción actual.
- `subscription-cancel.adapter.js`: conecta endpoint de cancelación.
- `access-check.adapter.js`: conecta endpoint de validación de acceso.
- `health.adapter.js`: conecta endpoint de verificación básica de salud.

### shared/constants
- `payment-status.constants.js`: estados estándar de pago para todo el módulo.
- `plan.constants.js`: planes y ciclos permitidos.
- `roles.constants.js`: roles usados en la lógica (cliente/emprendedor).

### shared/errors
- `payment.errors.js`: mensajes/errores comunes para manejar fallos de forma uniforme.

### shared/utils
- `money.js`: ayuda con montos, conversiones y formato.
- `dates.js`: ayuda con fechas de inicio, fin y vencimiento de suscripciones.

## Por desarrollar

- Implementar regla global de visibilidad pública por suscripción activa del usuario.
- Objetivo funcional:
	- Si la suscripción del usuario no está activa, su tienda y productos no deben aparecer en vistas públicas.
- Alcance técnico inicial (coordinado con capa API):
	- Filtrado en endpoints públicos de tiendas, productos y búsqueda.
	- Uso de `tienda.suscripcion_activa` como cache derivado para lectura eficiente.
- Restricción de arquitectura:
	- La suscripción se mantiene por `usuario_id` (no por tienda).
