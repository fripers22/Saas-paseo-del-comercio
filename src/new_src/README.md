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

## 🌐 Reglas de Endpoints

Jerarquía de rutas para eventos, stands y productos:

| Entidad    | Endpoint                                        | Notas                              |
|------------|-------------------------------------------------|------------------------------------|
| Panorámica | `/eventos`                                       | Lista todos los eventos            |
| Evento     | `/eventos/[nombre-evento]`                      | `nombre-evento` debe ser **UNIQUE** |
| Stand      | `/eventos/[nombre-evento]/[nombre-stand]`       | `nombre-stand` debe ser **UNIQUE**  |
| Producto   | `/eventos/[nombre-evento]/[nombre-stand]/[nombre-producto]-[id]` | Concatenar ID al nombre            |

```mermaid
graph TD
    A[Panorámica<br>/eventos] --> B[Evento<br>/eventos/nombre-evento]
    B --> C[Stand<br>/eventos/nombre-evento/nombre-stand]
    C --> D[Producto<br>/eventos/nombre-evento/nombre-stand/nombre-producto-ID]
```

**Notas:**
- `nombre-evento`, `nombre-stand` y `nombre-producto` deben generarse como **slugs URL-safe** (ej: `mi-evento`, `stand-central`)
- Los nombres en la DB deben ser **UNIQUE** para evitar colisiones
- Todos los componentes que naveguen a estas vistas deben seguir esta estructura de rutas
