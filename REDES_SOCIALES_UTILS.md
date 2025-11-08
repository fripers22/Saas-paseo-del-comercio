# Utilidades de Redes Sociales - Documentación

## 📋 Descripción

Este documento describe las utilidades implementadas para manejar enlaces de redes sociales (Instagram y Facebook) en el formulario de creación de tienda.

## ✨ Funcionalidades

### 1. **Instagram**

#### Entrada del usuario
- El usuario ingresa **solo su nombre de usuario** (sin @)
- Ejemplo: `mitienda` en lugar de `@mitienda`

#### Generación automática de URL
- Se genera automáticamente: `https://instagram.com/mitienda`
- Vista previa en tiempo real
- Validación del formato de usuario

#### Validación
- Acepta letras, números, puntos y guiones bajos
- Longitud: 1-30 caracteres
- Se limpia automáticamente el símbolo @ si el usuario lo ingresa

### 2. **Facebook**

#### Entrada del usuario
- El usuario ingresa **solo su nombre de usuario o página**
- Ejemplo: `mitienda` en lugar de `facebook.com/mitienda`

#### Generación automática de URL
- Se genera automáticamente: `https://facebook.com/mitienda`
- Vista previa en tiempo real
- Validación del formato de usuario

#### Validación
- Acepta letras, números, puntos y guiones
- Longitud mínima: 5 caracteres
- Si el usuario ingresa una URL completa, se extrae automáticamente el usuario

## 🛠️ Funciones Implementadas

### `formatters.ts`

```typescript
// Instagram
limpiarUsuarioInstagram(usuario: string): string
generarUrlInstagram(usuario: string): string
validarUsuarioInstagram(usuario: string): boolean

// Facebook
limpiarUsuarioFacebook(input: string): string
generarUrlFacebook(input: string): string
validarUsuarioFacebook(input: string): boolean
```

## 📝 Ejemplos de Uso

### Instagram

```typescript
// Entrada: "@mitienda"
limpiarUsuarioInstagram("@mitienda")  // "mitienda"
generarUrlInstagram("@mitienda")      // "https://instagram.com/mitienda"
validarUsuarioInstagram("mitienda")   // true

// Entrada: "mi.tienda_oficial"
generarUrlInstagram("mi.tienda_oficial")  // "https://instagram.com/mi.tienda_oficial"
```

### Facebook

```typescript
// Entrada: "mitienda"
generarUrlFacebook("mitienda")  // "https://facebook.com/mitienda"

// Entrada: "facebook.com/mitienda"
limpiarUsuarioFacebook("facebook.com/mitienda")  // "mitienda"
generarUrlFacebook("facebook.com/mitienda")      // "https://facebook.com/mitienda"

// Entrada: "https://www.facebook.com/mitienda"
limpiarUsuarioFacebook("https://www.facebook.com/mitienda")  // "mitienda"
```

## 🎨 Interfaz de Usuario

### Vista Previa en Tiempo Real

Ambos campos muestran una vista previa de la URL generada:

**Instagram** (fondo morado):
```
Vista previa:
https://instagram.com/mitienda
Prueba el enlace para verificar que funciona correctamente
```

**Facebook** (fondo azul):
```
Vista previa:
https://facebook.com/mitienda
Prueba el enlace para verificar que funciona correctamente
```

### Indicaciones para el Usuario

- **Instagram**: "Ingresa solo tu nombre de usuario (sin @)"
- **Facebook**: "Ingresa tu nombre de usuario o página"

## 🔄 Flujo de Validación

1. Usuario ingresa texto en el campo
2. Se ejecuta validación en tiempo real (useEffect)
3. Si es válido:
   - Se genera URL automáticamente
   - Se muestra vista previa con enlace clickeable
4. Si es inválido:
   - No se muestra vista previa
   - No se genera error (campo opcional)

## 📊 Base de Datos

### Campos en tabla `tienda`

- `instagram` (VARCHAR 100, NULLABLE) ✅ Ya existe
- `facebook` (VARCHAR 100, NULLABLE) ✅ Ya existe

**No se requieren migraciones** - Los campos ya estaban implementados.

## 🔒 Comportamiento

### Campos Opcionales
- Ambos campos son opcionales
- Si no se llenan, no se muestra vista previa
- No generan errores de validación

### Guardado en BD
- Se guarda el **usuario limpio** (sin @, sin URL completa)
- Ejemplo: Si ingresa "@mitienda", se guarda "mitienda"
- Si ingresa "facebook.com/mitienda", se guarda "mitienda"

## ✅ Testing

### Casos de Prueba - Instagram

| Entrada | Limpio | URL Generada | Válido |
|---------|--------|--------------|--------|
| `@mitienda` | `mitienda` | `https://instagram.com/mitienda` | ✅ |
| `mitienda` | `mitienda` | `https://instagram.com/mitienda` | ✅ |
| `mi.tienda_123` | `mi.tienda_123` | `https://instagram.com/mi.tienda_123` | ✅ |
| `a` | `a` | `https://instagram.com/a` | ✅ |
| `usuario_muy_largo_mas_de_30_caracteres` | - | - | ❌ |

### Casos de Prueba - Facebook

| Entrada | Limpio | URL Generada | Válido |
|---------|--------|--------------|--------|
| `mitienda` | `mitienda` | `https://facebook.com/mitienda` | ✅ |
| `facebook.com/mitienda` | `mitienda` | `https://facebook.com/mitienda` | ✅ |
| `https://www.facebook.com/mitienda` | `mitienda` | `https://facebook.com/mitienda` | ✅ |
| `mi-tienda.oficial` | `mi-tienda.oficial` | `https://facebook.com/mi-tienda.oficial` | ✅ |
| `abc` | `abc` | - | ❌ (< 5 caracteres) |

## 🔗 Compatibilidad

- Similar a la implementación de WhatsApp
- Usa el mismo patrón de validación en tiempo real
- Vista previa consistente con el diseño existente

## 📌 Notas Importantes

1. **No afecta funcionalidades existentes** - Los campos ya existían en BD y backend
2. **Solo mejora UX** - Facilita el ingreso de datos y valida en tiempo real
3. **Retrocompatible** - URLs completas existentes se procesan correctamente
4. **Opcional** - No genera errores si se deja vacío
