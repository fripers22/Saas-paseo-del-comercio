# Frontend Payments

Este módulo es la parte visual de pagos.
Aquí están las pantallas que ve el usuario y la lógica para mostrar planes, pagar y validar acceso.

## ¿Para qué sirve cada carpeta?

- `app/`: lógica de funcionamiento (validaciones, hooks y llamadas a API).
- `pages/`: pantallas principales del flujo de pagos.
- `components/`: piezas visuales reutilizables.
- `state/`: estado compartido de suscripción/acceso.
- `constants/`: datos fijos que usa el módulo.

## ¿Qué hace cada archivo?

### app/guards
- `subscription-guard.js`: bloquea vistas protegidas si el usuario no tiene plan activo.
- `entrepreneur-role-guard.js`: aplica reglas de acceso según rol (cliente/emprendedor).

### app/hooks
- `use-subscription-access.js`: consulta si se permite entrar a crear tienda/dashboard.
- `use-checkout.js`: controla la lógica del proceso de pago en frontend.
- `use-payment-status.js`: muestra estado actual del pago en la interfaz.

### app/services
- `payments-api.service.js`: concentra las peticiones HTTP a los endpoints de pagos.

### pages/plans
- `index.jsx`: pantalla para ver y elegir planes.

### pages/checkout
- `index.jsx`: pantalla para revisar y comenzar el pago.

### pages/subscription
- `index.jsx`: pantalla para ver estado del plan y acciones de suscripción.

### components/plans
- `plan-card.jsx`: tarjeta individual de cada plan.
- `plans-grid.jsx`: listado general de planes.

### components/checkout
- `checkout-summary.jsx`: resumen de compra antes de pagar.
- `payment-method-badges.jsx`: muestra métodos de pago disponibles.

### components/common
- `subscription-blocked-view.jsx`: mensaje/pantalla cuando el usuario no tiene acceso por plan.
- `subscription-status-badge.jsx`: etiqueta visual del estado de la suscripción.

### state
- `subscription.store.js`: guarda y comparte estado de suscripción entre pantallas/componentes.

### constants
- `payment-status.constants.js`: estados de pago que entiende la UI.
- `plan.constants.js`: datos base de los planes.
- `routes.constants.js`: rutas internas del módulo de pagos.
