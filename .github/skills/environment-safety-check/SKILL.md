---
name: environment-safety-check
description: Verifica que secretos (PRIVATE_KEY, WEBHOOK_SECRET) NO se expongan en logs, responses ni frontend. Solo variables públicas en frontend.
argument-hint: "[env-file]"
---

# Chequeo de Seguridad de Variables de Entorno

## Descripción
Validar que todas las variables de entorno sensibles se cargan correctamente y NUNCA se exponen en el cliente o logs.

## Cuándo usar
- En startup del backend
- En verificación pre-deployment
- En auditoría de seguridad

## Implementación

### Ubicación
- **Archivo principal:** `backend/epayco/infrastructure/config/env.js`
- **Verificación:** ejecutar al iniciar la aplicación

### Variables requeridas (NO en frontend)
```
EPAYCO_PRIVATE_KEY
EPAYCO_WEBHOOK_SECRET
EPAYCO_P_KEY
```

### Variables seguras para frontend
```
NEXT_PUBLIC_EPAYCO_PUBLIC_KEY (solo si checkout hosted lo requiere)
```

### Pseudocódigo
```javascript
function validateEnvironment() {
  const REQUIRED_SECRET_VARS = [
    'EPAYCO_PRIVATE_KEY',
    'EPAYCO_WEBHOOK_SECRET',
    'EPAYCO_P_CUST_ID_CLIENTE'
  ];
  
  const FORBIDDEN_IN_FRONTEND = [
    'EPAYCO_PRIVATE_KEY',
    'EPAYCO_WEBHOOK_SECRET',
    'EPAYCO_P_KEY'
  ];
  
  // 1. Validar que existen
  for (const varName of REQUIRED_SECRET_VARS) {
    if (!process.env[varName]) {
      throw new Error(`Missing ${varName}`);
    }
  }
  
  // 2. Validar que frontend NO tiene secretos
  for (const varName of FORBIDDEN_IN_FRONTEND) {
    if (process.env[`NEXT_PUBLIC_${varName}`]) {
      throw new Error(`${varName} expuesto en frontend!`);
    }
  }
}
```

## Validaciones de seguridad
- ✓ Todas las variables están cargadas
- ✓ No hay secretos en `process.env` con prefijo `NEXT_PUBLIC_`
- ✓ Logs NO contienen valores de secretos
- ✓ Error si alguna validación falla (fail-fast)

## Tests requeridos
- Todas las variables requeridas presentes
- No hay PRIVATE_KEY en frontend
- No hay WEBHOOK_SECRET en logs
- Error si falta variable crítica
