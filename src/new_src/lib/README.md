# lib/ - Utilidades y Herramientas

Funciones helper reutilizables en toda la aplicación.

## 🎯 Qué va aquí

- Formateo de fechas, precios, textos
- Validaciones comunes
- Transformaciones de datos
- Helpers de UI

## ❌ Qué NO va aquí

- Lógica específica de una vista (va en `components/<vista>/hooks/`)
- Llamadas a APIs (van en `components/<vista>/*.service.js`)
- Componentes React (van en `components/<vista>/`)

## 📝 Ejemplos Típicos

```javascript
// lib/formatters.js
export function formatPrice(amount) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP'
  }).format(amount);
}

// lib/validators.js
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
```

## 📏 Características

- Funciones puras cuando sea posible
- Sin efectos secundarios
- Fáciles de probar
- Bien documentadas
