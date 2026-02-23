# 📦 Feature: Administración BD

## Descripción
Módulo de administración de la base de datos. Contiene vistas y componentes para gestionar datos directamente desde el panel administrativo.

## Estructura
```
administracionBD/
├── view/
│   ├── pages/
│   │   └── AgregarPlazoletaPage.jsx    # Formulario para crear plazoletas
│   └── index.js                         # Re-exports de views
├── index.js                             # Main export
└── README.md                            # Documentación
```

## Características
- ✅ Crear plazoletas con imágenes
- ✅ Upload directo a storage remoto
- ✅ Validación de archivos
- ✅ Preview de imágenes
- ✅ Auto-generación de slugs

## Uso
```jsx
import { AgregarPlazoletaPage } from '@/features/administracionBD';

// En una ruta de Next.js
export default AgregarPlazoletaPage;
```

## Próximas funcionalidades
- [ ] Editar plazoletas existentes
- [ ] Eliminar plazoletas
- [ ] Gestión de tiendas
- [ ] Gestión de productos
- [ ] Gestión de categorías
