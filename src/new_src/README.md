# src/next_src - Nueva Arquitectura Next.js

Esta carpeta contiene la estructura moderna del proyecto.

## 🏗️ Estructura

```
src/new_src/
├── app/         → Páginas y rutas (lo que el usuario ve)
├── components/  → Componentes reutilizables
├── lib/         → Herramientas y utilidades compartidas
└── types/       → Definiciones de TypeScript
```

## 📋 Reglas Básicas

1. **app/** - Páginas que usan los components
2. **components/** - Componentes + hooks + services por vista
3. **lib/** - Funciones helper compartidas
4. **types/** - Contratos TypeScript compartidos

## 📝 Filosofía

Mantener las cosas simples:
- Un componente hace UNA cosa bien
- Los hooks manejan la lógica y estado
- Los services hablan con las APIs
- Los estilos separados por dispositivo

## 🎯 Para Nuevas Funcionalidades

**Toda la lógica va dentro de `src/new_src/`**. Esta es tu estructura limpia.

Organiza cada vista/funcionalidad en `components/<nombre>/`:
```
components/
└── productos/
    ├── ProductCard.jsx        → Componente de tarjeta
    ├── ProductList.jsx        → Componente de lista
    ├── useProducts.js         → Hook con lógica (fetch, estado)
    ├── productos.service.js   → Llamadas a API
    └── styles/
        ├── desktop.css
        ├── tablet.css
        └── mobile.css
```

Simple: componentes, hooks para la lógica, services para APIs, estilos separados.
