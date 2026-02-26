---
name: security-audit
description: Auditoría de seguridad pre-deployment con checklist completa para validar que toda la integración de ePayco es segura
argument-hint: "[component-to-audit]"
---

# Auditoría de Seguridad ePayco Pre-Deployment

## Objetivo
Validar que la implementación de ePayco cumple con TODOS los requisitos de seguridad antes de llevar a producción.

## 1. Secretos & Variables de Entorno
- [ ] `EPAYCO_PRIVATE_KEY` NO en código frontend
- [ ] `EPAYCO_WEBHOOK_SECRET` NO en logs públicos
- [ ] `env.js` carga variables SOLO desde `.env`
- [ ] No hay secretos hardcodeados en código
- [ ] Git history limpio (no hay secrets committeados)
- [ ] `.gitignore` excluye `.env` y archivos sensibles

## 2. Autenticación & Autorización
- [ ] Endpoint checkout requiere usuario autenticado
- [ ] Webhook valida firma ePayco (no usa JWT)
- [ ] Queries de suscripción validan ownership del usuario
- [ ] Endpoints de admin separados de endpoints públicos
- [ ] No hay privilege escalation posible

## 3. Webhook Security
- [ ] Firma HMAC-SHA256 validada con `WEBHOOK_SECRET`
- [ ] `event_id_epayco` único en tabla `webhook_events`
- [ ] Eventos duplicados rechazados (idempotencia)
- [ ] Endpoint retorna 200 OK inmediatamente
- [ ] Logs sanitizados (sin secretos ni datos sensibles)

## 4. Cobertura de Estados de Pago
- [ ] `aprobado` → suscripción active, acceso granted
- [ ] `rechazado` → suscripción inactive, acceso revoked
- [ ] `pendiente` → retry logic, estado sin cambios
- [ ] `cancelado` → suscripción inactive, acceso revoked inmediatamente

## 5. Seguridad de Base de Datos
- [ ] Foreign keys activos (referential integrity)
- [ ] Timestamps (created_at, updated_at) en todas las tablas
- [ ] Tabla `webhook_events` con eventos auditados
- [ ] Soft deletes en suscripciones (no hard deletes)
- [ ] Índices en `event_id_epayco` para búsquedas rápidas

## 6. API Responses
- [ ] NO datos de tarjeta en responses
- [ ] NO claves privadas expuestas
- [ ] NO webhook secrets revelados
- [ ] NO stack traces públicos
- [ ] Errores sin IDs internos
- [ ] Rate limiting activo

## 7. Logging & Auditoría
- [ ] Eventos de pago logged con timestamps
- [ ] Webhooks guardados en tabla `webhook_events`
- [ ] Transacciones fallidas son logged
- [ ] Cambios de rol son auditados
- [ ] Sensitive data NO en logs
- [ ] Retención de logs: 90+ días

## 8. Deployment & Environment
- [ ] `EPAYCO_ENV=test` en desarrollo
- [ ] `EPAYCO_TEST_MODE=true` en desarrollo
- [ ] `EPAYCO_ENV=live` en producción
- [ ] `EPAYCO_TEST_MODE=false` en producción
- [ ] Credenciales test/live separadas
- [ ] URLs HTTPS en producción

## 9. Error Handling
- [ ] Errores en ESPAÑOL
- [ ] Mensajes útiles sin exponer detalles técnicos
- [ ] ePayco API errors no se pasan directamente
- [ ] Timeout handling con reintentos
- [ ] Alerting automático para fallos críticos

## 10. Testing Coverage
- [ ] Unit tests para domain logic
- [ ] Integration tests para use cases
- [ ] Security tests: signature validation, idempotency
- [ ] Sandbox tests: full checkout flow
- [ ] Webhook simulation tests
- [ ] Error scenario tests

## 11. Feature Flag & Rollback
- [ ] Pagos se pueden desactivar con feature flag
- [ ] Rollback plan documentado
- [ ] Datos históricos preservados
- [ ] No hay punto único de fallo

## 12. Compliance & Documentación
- [ ] AGENTS.md cumplido 100%
- [ ] Cambios documentados
- [ ] Puntos de riesgo identificados
- [ ] Runbook de operaciones

---

## Veredicto Final

**Punto de control:** Todas las casillas deben estar marcadas ✓ antes de merge a main.

- [ ] ✅ TODO PASSED → GO TO PRODUCTION
- [ ] ❌ ALGÚN ITEM FAILED → FIX ANTES DE DEPLOY

**Responsable:** Code review por humano OBLIGATORIO antes de producción.
