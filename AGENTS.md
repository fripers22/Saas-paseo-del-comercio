# AGENTS.md - Pasarela de Pagos

Este documento limita el alcance del agente a la integracion de pagos con maxima seguridad y eficiencia.

## Estructura y alcance obligatorio

Regla: antes de implementar, leer los archivos de documentacion dentro de cada estructura para entender el proposito de cada carpeta y archivo.

### Backend (dominio de pagos)
Ruta base: `backend/epayco/`
- `domain/`: entidades, value objects y reglas puras.
- `application/`: casos de uso (checkout, webhook, suscripcion).
- `infrastructure/`: cliente ePayco, firma, repositorios, env.
- `interfaces/`: controladores, rutas y adapters Next.js.

Regla: todo comportamiento de negocio vive en `domain/` y `application/`. No poner logica en adapters ni en endpoints.

### API (Next.js)
Ruta base: `pages/api/payments/epayco/`
- Endpoints directos: `checkout/`, `webhook/`, `subscription/`, `access/`, `plans/`, `health.js`.
- Puente interno: `_bridge/` para delegar al backend `backend/epayco`.

Regla: los endpoints solo validan entrada y delegan al bridge. No contener logica de negocio.

### Frontend (UI y flujo)
Ruta base: `src/payments/`
- `app/services/`: llamadas HTTP a la API de pagos.
- `app/hooks/`: control de flujo de checkout y acceso.
- `pages/`: pantallas de planes, checkout y suscripcion.
- `components/`: UI reutilizable.
- `state/`: estado de suscripcion.

Regla: el frontend nunca maneja llaves privadas ni secretos. Solo usa endpoints internos.

## Configuracion obligatoria

Variables en `.env.example`, `backend/.env.example`, `.env.docker`, `.env.production.example`:
- `EPAYCO_PUBLIC_KEY`, `EPAYCO_PRIVATE_KEY`, `EPAYCO_P_CUST_ID_CLIENTE`, `EPAYCO_P_KEY`
- `EPAYCO_WEBHOOK_SECRET`
- `EPAYCO_API_BASE_URL`, `EPAYCO_CHECKOUT_BASE_URL`
- `EPAYCO_RESPONSE_URL`, `EPAYCO_CONFIRMATION_URL`
- `EPAYCO_ENV`, `EPAYCO_TEST_MODE`

Regla: nunca exponer secretos en frontend. Solo `PUBLIC_KEY` si el flujo lo requiere y es publico.

## Intervencion esperada del agente

- Implementar flujo de checkout hospedado o tokenizacion oficial.
- Validar firmas de webhook y asegurar idempotencia.
- Guardar eventos de webhook para auditoria y conciliacion.
- Actualizar estado de pago y suscripcion solo desde el backend.
- Proveer endpoints de salud y verificacion basica.

## Reglas obligatorias para pasarela de pagos (ePayco)

### Principios minimos
- Usar checkout hospedado o tokenizacion oficial; nunca manejar datos de tarjeta directamente.
- Validar firma de webhook en servidor y registrar cada evento (idempotencia obligatoria).
- No exponer llaves en frontend, logs o respuestas API.
- No activar produccion sin pasar por sandbox con casos de prueba completos.

### Checklist antes de merge
- Firmas de webhook verificadas y testeadas.
- Idempotencia comprobada (reintentos no duplican cobros).
- Estados de pago cubiertos: aprobado, rechazado, pendiente, cancelado.
- Manejo de errores con mensajes claros y sin filtrar datos sensibles.
- Auditoria activa: guardar trazas y payloads necesarios para conciliacion.

### Pruebas de seguridad constantes
- Ejecutar pruebas de integracion en sandbox en cada cambio de pagos.
- Simular reintentos y eventos duplicados de webhook.
- Verificar que variables sensibles no se imprimen en logs.
- Verificar que endpoints de pagos solo aceptan HTTPS en produccion.

### Reglas de despliegue
- Produccion requiere revision humana adicional (no solo IA).
- Cambios en pagos se activan con feature flag o release controlado.
- Mantener rollback plan documentado (revert rapido ante fallos).
