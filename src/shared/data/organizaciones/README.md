# 📊 Datos de Organizaciones

**Ubicación**: `src/shared/data/organizaciones/`

## Contenido

### `index.js`
Archivo central con todos los datos quemados (mock data) para las organizaciones y tiendas.

**Exportaciones**:
- `MOCK_ORGANIZATIONS` - Datos de las organizaciones
- `MOCK_STORES` - Datos de las tiendas por organización
- `STORES_PER_PAGE` - Cantidad de tiendas por página (9 para grid 3x3)

## Estructura de Datos

### MOCK_ORGANIZATIONS
```javascript
{
  'id-organizacion': {
    id: string,
    name: string,
    description: string,
    bannerImage: string (URL),
    logoImage: string (URL),
    socialMedia: Array[
      { id, name, url, icon }
    ]
  }
}
```

### MOCK_STORES
```javascript
{
  'id-organizacion': [
    {
      id: string,
      name: string,
      farefaImage: string (URL),
      logo: string (URL),
      category: string,
      description: string
    }
  ]
}
```

## Uso

### En Componentes
```javascript
import { MOCK_ORGANIZATIONS, MOCK_STORES } from '@/shared/data/organizaciones';

// Acceder a una organización
const org = MOCK_ORGANIZATIONS['paseo-del-comercio'];

// Acceder a tiendas
const stores = MOCK_STORES['paseo-del-comercio'];
```

### En Hooks
```javascript
import { MOCK_ORGANIZATIONS, MOCK_STORES, STORES_PER_PAGE } from '../../../shared/data/organizaciones';

// Usar en useOrganizationViewModel
const org = MOCK_ORGANIZATIONS[organizationId];
const allStores = MOCK_STORES[organizationId] || [];
```

## Organizaciones Disponibles

### 1. Paseo del Comercio
- **ID**: `paseo-del-comercio`
- **Tiendas**: 12 (Apple, Nike, Starbucks, Samsung, Adidas, McDonald's, Sony, Puma, Subway, LG, Reebok, Domino's)
- **Categorías**: Electrónica, Deportes, Alimentos

### 2. Centro Comercial Norte
- **ID**: `centro-comercial-norte`
- **Tiendas**: 3 (Zara, H&M, GameStop)
- **Categorías**: Moda, Entretenimiento

## Cómo Agregar Nueva Organización

### 1. Agregar en MOCK_ORGANIZATIONS
```javascript
export const MOCK_ORGANIZATIONS = {
  // ... existentes
  'nueva-organizacion': {
    id: 'nueva-organizacion',
    name: 'Nueva Organización',
    description: 'Descripción aquí',
    bannerImage: '/assets/backgrounds/banner.jpg',
    logoImage: '/public/uploads/logo.png',
    socialMedia: [
      { id: 1, name: 'Facebook', url: 'https://facebook.com/...', icon: 'facebook' }
    ]
  }
};
```

### 2. Agregar en MOCK_STORES
```javascript
export const MOCK_STORES = {
  // ... existentes
  'nueva-organizacion': [
    {
      id: 'store-new-1',
      name: 'Nombre Tienda',
      farefaImage: '/public/assets/facades/store.jpg',
      logo: '/public/uploads/logos/store-logo.png',
      category: 'Categoría',
      description: 'Descripción'
    }
  ]
};
```

## Notas

- Los datos son quemados (no vienen de una API)
- Para cambiar a datos reales, importa desde una API en lugar del archivo `index.js`
- Las URLs de imágenes son relativas al `public/` folder
- El grid muestra 9 tiendas por página (3x3)

## Próximos Pasos

1. **Conectar con API**: Reemplazar imports con llamadas HTTP
2. **Agregar más organizaciones**: Editar este archivo
3. **Actualizar imágenes**: Cambiar URLs en los objetos
4. **Agregar campos**: Extender la estructura de datos según necesidad

---

**Creado**: 2024
**Versión**: 1.0.0
