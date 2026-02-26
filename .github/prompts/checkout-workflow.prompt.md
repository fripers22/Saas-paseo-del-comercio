---
name: checkout-workflow
description: Implementa el flujo completo de checkout hospedado de ePayco sin manejar datos de tarjeta directamente
argument-hint: "[plan-id] [implementation-details]"
---

# Flujo de Checkout ePayco

## Objetivo
Crear un checkout seguro que redirija al usuario a ePayco sin exponer credenciales ni datos de tarjeta.

## Ubicación de implementación
- **Use case:** `backend/epayco/application/use-cases/create-checkout.use-case.js`
- **Bridge:** `pages/api/payments/epayco/_bridge/checkout-create.bridge.js`
- **Endpoint:** `pages/api/payments/epayco/checkout/create.js`
- **Frontend service:** `src/payments/app/services/payments-api.service.js`

## Requisitos previos
1. Usuario debe estar autenticado (JWT válido)
2. Plan debe existir en tabla `planes_suscripcion`
3. Usuario NO debe tener suscripción activa para ese plan
4. Usar `EPAYCO_PUBLIC_KEY` y `EPAYCO_PRIVATE_KEY` correctamente

## Implementación: Pasos clave
1. ✓ Validar entrada (planId, userId)
2. ✓ Carrgar plan de BD y verificar disponibilidad
3. ✓ Generar `checkout_id` único e idempotente
4. ✓ Guardar checkout en BD con status `created`
5. ✓ Llamar ePayco SDK para generar URL de checkout hospedado
6. ✓ Retornar URL al frontend
7. ✓ Registrar evento en auditoria

## Validaciones de seguridad
- [ ] EPAYCO_PRIVATE_KEY NUNCA en frontend
- [ ] Amount validado contra precio del plan
- [ ] UserId verificado contra JWT token
- [ ] No guardar datos de tarjeta en backend
- [ ] Redirect URL es HTTPS y válida

## Tests obligatorios
- [ ] Checkout exitoso con plan válido
- [ ] Plan inválido → error 400
- [ ] Usuario no autenticado → error 401
- [ ] Idempotencia: misma request 2x = mismo checkout_id
- [ ] URL de redirección es válida (apunta a ePayco)

## Referencia de AGENTS.md
Consulta [AGENTS.md](/AGENTS.md) para ver todas las reglas obligatorias.
