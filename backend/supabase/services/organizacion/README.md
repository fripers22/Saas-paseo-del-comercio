# 📋 Servicio de Organización - Guía de Integración

## 📖 Descripción

Servicio de negocio para la gestión de organizaciones (fundaciones, asociaciones, cooperativas, etc.) y sus imágenes asociadas. Este servicio transforma los datos de la base de datos al formato esperado por el frontend de organizaciones.

## 🏗️ Arquitectura

```
backend/supabase/services/organizacion/
├── organizacion.service.js      # Servicio principal de negocio
└── README.md                    # Esta documentación
```

## 🔌 Endpoints API Disponibles

### 1. **GET /api/organizaciones/[id]**
Obtiene una organización completa por ID o slug.

**Parámetros:**
- `id` (path): ID numérico o slug de la organización

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "Paseo del Comercio",
    "description": "Centro comercial virtual 24/7...",
    "bannerImage": "/assets/backgrounds/dona.jpg",
    "logoImage": "/assets/StoreLogos/dona-marta-logo.svg",
    "socialMedia": [...],
    "metadata": {
      "tipo": "empresa",
      "emailAnfitrion": "contacto@paseodelcomercio.com",
      "fechaCreacion": "2026-01-15T10:30:00Z",
      "anfitrionId": 1
    }
  },
  "message": "Organización obtenida exitosamente"
}
```

### 2. **GET /api/organizaciones/[id]/tiendas**
Obtiene las tiendas de una organización.

**Parámetros:**
- `id` (path): ID numérico o slug de la organización
- `page` (query): Número de página (default: 1)
- `limit` (query): Límite por página (default: 12)

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 12,
    "total": 24,
    "hasMore": true
  },
  "message": "Tiendas obtenidas exitosamente"
}
```

### 3. **GET /api/organizaciones**
Obtiene todas las organizaciones.

**Parámetros:**
- `tipo` (query): Filtrar por tipo (fundacion, asociacion, cooperativa, empresa, comunidad, otro)
- `limit` (query): Límite de resultados (default: 20)

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "count": 5,
  "data": [...],
  "message": "Organizaciones obtenidas exitosamente"
}
```

### 4. **GET /api/organizaciones/search**
Busca organizaciones por término.

**Parámetros:**
- `q` (query): Término de búsqueda (mínimo 2 caracteres)
- `tipo` (query): Filtrar por tipo (opcional)
- `limit` (query): Límite de resultados (default: 10)

**Respuesta exitosa (200):**
```json
{
  "success": true,
  "count": 3,
  "totalMatches": 5,
  "data": [...],
  "message": "Búsqueda completada exitosamente"
}
```

## 🛠️ Uso del Servicio en el Backend

### Importación
```javascript
import organizacionService from './backend/supabase/services/organizacion/organizacion.service.js';
```

### Ejemplos de Uso

#### 1. Obtener organización completa
```javascript
// Por ID numérico
const organizacion = await organizacionService.getOrganizacionCompleta(1);

// Por slug
const organizacion = await organizacionService.getOrganizacionBySlug('paseo-del-comercio');
```

#### 2. Obtener tiendas de una organización
```javascript
const tiendas = await organizacionService.getTiendasByOrganizacion(1, {
  page: 1,
  limit: 12
});
```

#### 3. Obtener todas las organizaciones
```javascript
const organizaciones = await organizacionService.getAllOrganizacionesConImagenes({
  tipo: 'fundacion',
  limit: 10
});
```

#### 4. Buscar organizaciones
```javascript
const resultados = await organizacionService.buscarOrganizaciones('comercio');
```

#### 5. Crear organización completa
```javascript
const nuevaOrganizacion = await organizacionService.crearOrganizacionCompleta(
  {
    anfitrion_id: 1,
    nombre: 'Mi Fundación',
    descripcion: 'Descripción de la fundación',
    email_anfitrion: 'contacto@fundacion.com',
    tipo: 'fundacion'
  },
  [
    {
      url_imagen: '/assets/banners/fundacion.jpg',
      tipo_imagen: 'banner',
      alt: 'Banner de la fundación'
    },
    {
      url_imagen: '/assets/logos/fundacion.png',
      tipo_imagen: 'logo',
      alt: 'Logo de la fundación'
    }
  ]
);
```

#### 6. Actualizar organización
```javascript
const organizacionActualizada = await organizacionService.actualizarOrganizacionCompleta(
  1,
  {
    nombre: 'Nuevo nombre',
    descripcion: 'Nueva descripción'
  },
  [
    {
      url_imagen: '/assets/nueva-imagen.jpg',
      tipo_imagen: 'banner',
      alt: 'Nuevo banner'
    }
  ]
);
```

## 🔄 Transformación de Datos

El servicio transforma automáticamente los datos de la base de datos al formato esperado por el frontend:

### Base de Datos → Frontend
```javascript
// Entrada (base de datos)
{
  id: 1,                          // bigint
  nombre: 'Paseo del Comercio',   // string
  descripcion: '...',             // text
  tipo: 'empresa',                // tipo_organizacion
  // ... otros campos
}

// Salida (frontend)
{
  id: '1',                        // string (bigint convertido)
  name: 'Paseo del Comercio',     // string
  description: '...',             // string
  bannerImage: '/assets/...',     // string (URL)
  logoImage: '/assets/...',       // string (URL)
  socialMedia: [...],             // array (mock por ahora)
  metadata: {
    tipo: 'empresa',              // string
    // ... otros metadatos
  }
}
```

### Imágenes
- `banner` → `bannerImage`
- `logo` → `logoImage`
- Otros tipos se ignoran para el frontend

## 🎯 Formato Esperado por el Frontend

El frontend de organizaciones espera datos en este formato:

```javascript
{
  id: 'paseo-del-comercio',           // string (ID o slug)
  name: 'Paseo del Comercio',         // string
  description: 'Centro comercial...', // string
  bannerImage: '/assets/...',         // string - URL absoluta o relativa
  logoImage: '/assets/...',           // string - URL absoluta o relativa
  socialMedia: [                      // array - Mock por ahora
    {
      id: 1,
      name: 'Facebook',
      url: 'https://facebook.com/...',
      icon: 'facebook',
      color: '#1877F2',
      handle: '@paseodelcomercio'
    }
  ]
}
```

## 🛡️ Manejo de Errores

El servicio maneja los siguientes errores:

### 1. Organización no encontrada
```javascript
try {
  const org = await organizacionService.getOrganizacionCompleta(999);
} catch (error) {
  // error.message: "Organización con ID 999 no encontrada"
}
```

### 2. ID inválido
```javascript
try {
  const org = await organizacionService.getOrganizacionCompleta('abc');
} catch (error) {
  // error.message: "ID de organización inválido: abc"
}
```

### 3. Error de base de datos
```javascript
try {
  const org = await organizacionService.getOrganizacionCompleta(1);
} catch (error) {
  // error.message: "Error al conectar con la base de datos"
}
```

## 🔧 Configuración

### Imágenes por defecto
```javascript
const DEFAULT_IMAGES = {
  BANNER: '/assets/backgrounds/default-banner.jpg',
  LOGO: '/assets/StoreLogos/default-logo.svg'
};
```

### Redes sociales por defecto
```javascript
const DEFAULT_SOCIAL_MEDIA = [
  {
    id: 1,
    name: 'Facebook',
    url: 'https://facebook.com',
    icon: 'facebook',
    color: '#1877F2',
    handle: '@organizacion'
  },
  // ... más redes
];
```

## 📊 Estadísticas

### Obtener estadísticas de una organización
```javascript
const stats = await organizacionService.getEstadisticasOrganizacion(1);
// {
//   organizacionId: 1,
//   nombre: 'Paseo del Comercio',
//   totalTiendas: 12,
//   totalImagenes: 3,
//   fechaCreacion: '2026-01-15T10:30:00Z',
//   tipo: 'empresa'
// }
```

## 🔗 Integración con Frontend

### Servicio frontend
El frontend usa `src/services/organizationService.js` que consume estos endpoints:

```javascript
import { fetchOrganization, fetchOrganizationStores } from '@/src/services/organizationService';

// En componentes React
const organizacion = await fetchOrganization('paseo-del-comercio');
const { stores } = await fetchOrganizationStores('paseo-del-comercio', { page: 1 });
```

### Fallback a datos mockeados
Si la API falla, el servicio frontend usa datos mockeados como fallback (solo en desarrollo).

## 🚀 Migración de Datos

### 1. Ejecutar migración SQL
```sql
-- Ejecutar en Supabase SQL Editor
\i backend/supabase/migrations/create_organizacion_tables.sql
```

### 2. Migrar datos existentes
Si tienes datos mockeados, necesitas:
1. Insertar organizaciones en tabla `organizacion`
2. Insertar imágenes en tabla `imagen_organizacion`
3. Actualizar tiendas con `organizacion_id`

### 3. Script de migración (ejemplo)
```javascript
// scripts/migrate-organizations.js
import { MOCK_ORGANIZATIONS } from '../src/shared/data/organizaciones';
import organizacionService from './backend/supabase/services/organizacion/organizacion.service.js';

async function migrateMockData() {
  for (const [slug, orgData] of Object.entries(MOCK_ORGANIZATIONS)) {
    // Convertir datos mock a formato de base de datos
    const orgDB = {
      anfitrion_id: 1, // ID del usuario administrador
      nombre: orgData.name,
      descripcion: orgData.description,
      email_anfitrion: 'admin@example.com',
      tipo: 'empresa' // o el tipo correspondiente
    };
    
    // Crear organización
    const orgCreada = await organizacionService.crearOrganizacionCompleta(orgDB, [
      {
        url_imagen: orgData.bannerImage,
        tipo_imagen: 'banner',
        alt: `Banner de ${orgData.name}`
      },
      {
        url_imagen: orgData.logoImage,
        tipo_imagen: 'logo',
        alt: `Logo de ${orgData.name}`
      }
    ]);
    
    console.log(`Organización migrada: ${orgCreada.name}`);
  }
}
```

## 🧪 Testing

### Pruebas unitarias
```javascript
// tests/organizacion.service.test.js
import organizacionService from '../backend/supabase/services/organizacion/organizacion.service.js';

describe('Organizacion Service', () => {
  test('transformarOrganizacionParaFrontend', () => {
    const orgDB = {
      id: 1,
      nombre: 'Test Org',
      descripcion: 'Test Description',
      tipo: 'fundacion',
      email_anfitrion: 'test@example.com',
      created_at: new Date(),
      anfitrion_id: 1
    };
    
    const imagenesDB = [
      { url_imagen: '/banner.jpg', tipo_imagen: 'banner' },
      { url_imagen: '/logo.png', tipo_imagen: 'logo' }
    ];
    
    const result = organizacionService._transformarOrganizacionParaFrontend(orgDB, imagenesDB);
    
    expect(result.id).toBe('1');
    expect(result.name).toBe('Test Org');
    expect(result.bannerImage).toBe('/banner.jpg');
    expect(result.logoImage).toBe('/logo.png');
  });
});
```

## 📝 Notas Importantes

### 1. IDs como strings
El frontend espera IDs como strings, por lo que convertimos `bigint` a `string`.

### 2. Imágenes requeridas
Si no hay imágenes en la base de datos, se usan imágenes por defecto.

### 3. Redes sociales mockeadas
Hasta que se implemente la tabla de redes sociales, se retorna un array mockeado.

### 4. Compatibilidad
El servicio mantiene compatibilidad con el frontend existente sin necesidad de modificaciones.

### 5. Performance
- Se implementa paginación para tiendas
- Se cachean imágenes por organización
- Se usan índices en la base de datos

## 🔄 Flujo Completo

```
Frontend (React)
    ↓ (fetchOrganization)
API Route (/api/organizaciones/[id])
    ↓ (organizacionService.getOrganizacionCompleta)
Servicio de Organización
    ↓ (OrganizacionModel.getById + ImagenOrganizacionModel.getByOrganizacion)
Base de Datos (Supabase)
    ↓ (Transformación)
Frontend (Datos formateados)
```

## 📞 Soporte

Para problemas o preguntas:
1. Revisar logs de error en la consola
2. Verificar conexión a Supabase
3. Validar estructura de tablas
4. Revisar permisos RLS

---

**Versión:** 1.0.0  
**Última actualización:** 2026-01-15  
**Estado:** ✅ Listo para producción