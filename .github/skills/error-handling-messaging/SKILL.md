---
name: error-handling-messaging
description: Maneja errores con mensajes claros en español, sin exponer datos sensibles ni detalles técnicos internos.
argument-hint: "[error-type]"
---

# Manejo de Errores y Mensajería

## Descripción
Crear estrategia consistente de errores que sea segura, clara y útil para el usuario.

## Cuándo usar
- En todos los endpoints de pago
- En controladores y use cases
- En respuestas al frontend

## Implementación

### Ubicación
- **Archivo:** `backend/epayco/shared/errors/payment.errors.js`
- **Middleware:** `backend/epayco/interfaces/http/middlewares/error.middleware.js`

### Principios
- ✓ Mensajes en ESPAÑOL
- ✓ Descriptivos y útiles
- ✗ NO stack traces públicos
- ✗ NO IDs internos
- ✗ NO detalles técnicos
- ✗ NO datos de tarjeta/usuario

### Tipos de errores

**Validación (400)**
```
"El plan seleccionado no es válido"
"La cantidad debe ser mayor a 0"
"El usuario no está autenticado"
"Falta información requerida"
```

**Autenticación (401)**
```
"Debes iniciar sesión para continuar"
"Tu sesión ha expirado"
```

**Autorización (403)**
```
"No tienes permiso para acceder a esto"
"Necesitas una suscripción activa"
```

**Negocio (402)**
```
"Tu pago fue rechazado"
"Verifica tus datos e intenta de nuevo"
"Ya tienes una suscripción activa"
```

**Sistema (500)**
```
"Hubo un error procesando tu pago"
"Por favor intenta más tarde"
"contáctanos si el problema persiste"
```

**ePayco Error (502)**
```
"No pudimos conectar con el procesador de pagos"
"Por favor intenta más tarde"
```

**Timeout (504)**
```
"El proceso está tardando"
"Reintentaremos en unos momentos"
```

### Pseudocódigo
```javascript
class PaymentError extends Error {
  constructor(code, userMessage, internalDetails = {}) {
    super(userMessage);
    this.code = code;
    this.userMessage = userMessage;
    this.internalDetails = internalDetails;
  }
}

// Middleware de error
function errorHandler(err, req, res, next) {
  console.error('[INTERNAL]', err);
  
  const statusCode = err.statusCode || 500;
  const response = {
    error: err.code,
    message: err.userMessage,
    // NO incluir: stack, internal details, card data
  };
  
  res.status(statusCode).json(response);
}
```

## Validaciones de seguridad
- ✓ Logs internos contienen detalles completos
- ✓ Responses públicas NOT contienen detalles
- ✓ No exponer números de tarjeta
- ✓ No exponer IDs internos (user_id, subscription_id)
- ✓ Errores de ePayco no se pasan directamente

## Tests requeridos
- Errores retornan status code correcto
- Mensajes son en español
- No hay stack traces en responses
- No hay datos sensibles en responses
- Log interno contiene detalles completos
