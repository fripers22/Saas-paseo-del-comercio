# app/ - Páginas y Rutas

Esta carpeta contiene las páginas visibles de la aplicación.

## 🎯 Qué va aquí

- Páginas que el usuario ve en el navegador
- Layouts y estructuras de navegación
- Endpoints API en `api/`

## ❌ Qué NO va aquí

- Lógica compleja (va en `components/<vista>/hooks/`)
- Llamadas directas a APIs (va en `components/<vista>/*.service.js`)
- Funciones helper (van en `lib/`)

## 📝 Ejemplo de Estructura

```
app/
├── tienda/
│   └── page.jsx          → Página de listado de tiendas
├── productos/
│   └── [id]/
│       └── page.jsx      → Página de detalle de producto
└── api/
    └── productos/
        └── route.js      → Endpoint API (max 40 líneas)
```

## ⚡ Regla de Oro

Una página solo debe:
1. Mostrar datos
2. Capturar interacciones del usuario
3. Llamar a hooks o APIs cuando necesite datos
