# 🗄️ Backend - Comercio en Santander

Sistema backend para conectar con Supabase y gestionar datos de tiendas y productos.

## Owner tecnico

- Owner primario: equipo-platform-backend
- Owner de soporte: equipo-arquitectura

## Limites explicitos

- El acceso a datos debe centralizarse en repositories o servicios de infraestructura autorizados.
- No exponer secretos en logs o respuestas HTTP.
- Evitar nuevas estructuras paralelas fuera de backend/supabase, backend/cache y backend/cloudflare_r2.
- Los contratos de entorno se gobiernan desde .env.example en raiz del proyecto.


## Politica de legacy

- No mantener archivos backup/deprecated/old/bak activos en esta raiz.
- Cualquier modulo legacy debe tener plan de migracion y owner explicito.

## Estado final actividad 11

- Carpeta backend consolidada con owner y limites explicitos.
- Sin artefactos legacy activos por nombre en el alcance auditado.

## 📁 Estructura del Proyecto

```
backend/
├── config/                              # Configuración
│   ├── supabase.client.config.js       # Cliente de Supabase
│   └── database.connection.config.js   # Configuración de conexión
├── models/                              # Modelos de datos
│   ├── Store.model.js                  # Modelo de tiendas
│   └── Product.model.js                # Modelo de productos
├── services/                            # Lógica de negocio
│   ├── stores.service.js               # Servicios de tiendas
│   └── products.service.js             # Servicios de productos
├── migrations/                          # Migraciones SQL
│   ├── 001_create_stores_table.sql     # Crear tabla stores
│   └── 002_create_products_table.sql   # Crear tabla products
├── utils/                               # Utilidades
│   └── database.utils.js               # Helpers de BD
├── .env.local                           # Variables de entorno
└── .env.example                         # Template de variables
```

## 🚀 Configuración Inicial

### 1. Instalar Dependencias

```bash
npm install @supabase/supabase-js dotenv
```

### 2. Configurar Variables de Entorno

Copia `.env.example` a `.env.local` y completa con tus credenciales de Supabase:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key-aqui
```

#### ¿Dónde obtener las credenciales?

1. Ve a https://supabase.com/dashboard
2. Crea un proyecto nuevo (si no tienes uno)
3. Ve a **Settings** (⚙️) → **API**
4. Copia:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** → `SUPABASE_SERVICE_ROLE_KEY`

### 3. Crear Tablas en Supabase

Ve al **SQL Editor** en Supabase y ejecuta en orden:

```bash
# Ejecuta estos archivos SQL en orden:
1. backend/migrations/001_create_stores_table.sql
2. backend/migrations/002_create_products_table.sql
```

O usa el Script Editor web de Supabase:
1. Abre SQL Editor en Supabase Dashboard
2. Copia el contenido de `001_create_stores_table.sql`
3. Haz clic en "Run"
4. Repite con `002_create_products_table.sql`

## 📖 Uso de los Modelos

### Importar Modelos

```javascript
import StoreModel from './backend/models/Store.model.js';
import ProductModel from './backend/models/Product.model.js';
```

### Ejemplo: Obtener Todas las Tiendas

```javascript
// Obtener todas las tiendas
const stores = await StoreModel.getAll();

// Con filtros
const techStores = await StoreModel.getAll({
  category: 'technology',
  minRating: 4.0,
  orderBy: 'rating',
  orderDirection: 'desc',
  limit: 10
});
```

### Ejemplo: Obtener Tienda por ID

```javascript
const store = await StoreModel.getById(1);
console.log(store.name);
```

### Ejemplo: Crear Nueva Tienda

```javascript
const newStore = await StoreModel.create({
  name: 'Mi Tienda',
  description: 'Descripción de mi tienda',
  category: 'technology',
  phone: '3001234567',
  email: 'info@mitienda.com',
  rating: 5.0
});
```

### Ejemplo: Buscar Tiendas

```javascript
const results = await StoreModel.search('tecnología');
```

## 📦 Uso de los Servicios

Los servicios contienen lógica de negocio más compleja:

```javascript
import StoresService from './backend/services/stores.service.js';
import ProductsService from './backend/services/products.service.js';

// Obtener tienda con sus productos
const storeWithProducts = await StoresService.fetchWithDetails(1, true);

// Buscar productos
const products = await ProductsService.search('laptop', {
  category: 'technology',
  inStock: true
});

// Actualizar stock de producto
await ProductsService.updateStock(1, -5); // Reduce 5 unidades
```

## 🔧 Utilidades Disponibles

```javascript
import DBUtils from './backend/utils/database.utils.js';

// Formatear precio
const formatted = DBUtils.formatPrice(1500000);
// → "$1.500.000"

// Validar ID
const isValid = DBUtils.isValidId(123); // → true

// Paginación
const pagination = DBUtils.validatePagination(2, 20);
// → { page: 2, pageSize: 20, offset: 20 }

// Contar registros
const count = await DBUtils.countRecords('stores', { category: 'food' });
```

## 🗂️ Operaciones CRUD Completas

### Tiendas (Stores)

```javascript
// CREATE
const newStore = await StoreModel.create({
  name: 'Nueva Tienda',
  category: 'fashion',
  // ... otros campos
});

// READ
const store = await StoreModel.getById(1);
const allStores = await StoreModel.getAll();

// UPDATE
const updated = await StoreModel.update(1, {
  name: 'Nombre Actualizado',
  rating: 4.8
});

// DELETE
await StoreModel.delete(1);

// SEARCH
const results = await StoreModel.search('zapatos');
```

### Productos (Products)

```javascript
// CREATE
const newProduct = await ProductModel.create({
  store_id: 1,
  name: 'Producto Nuevo',
  price: 99900,
  category: 'technology',
  stock: 50
});

// READ
const product = await ProductModel.getById(1);
const storeProducts = await ProductModel.getByStore(1);
const featured = await ProductModel.getFeatured(1, 8);

// UPDATE
const updated = await ProductModel.update(1, {
  price: 89900,
  discount: 10
});

// DELETE
await ProductModel.delete(1);

// UPDATE STOCK
await ProductModel.updateStock(1, -3); // Reduce 3 unidades
```

## 🔐 Seguridad

### Row Level Security (RLS)

Las tablas tienen políticas de seguridad configuradas:

- ✅ **Lectura (SELECT)**: Público (cualquiera)
- 🔒 **Escritura (INSERT/UPDATE/DELETE)**: Solo usuarios autenticados

### Service Role vs Anon Key

- **Anon Key**: Usa en el frontend, respeta RLS
- **Service Role**: Solo en backend, bypasea RLS (⚠️ NUNCA expongas en frontend)

## 📊 Migraciones SQL

Las migraciones incluyen:

### 001_create_stores_table.sql
- ✅ Tabla `stores`
- ✅ Índices para búsquedas
- ✅ Validaciones de datos
- ✅ Triggers para `updated_at`
- ✅ Row Level Security
- ✅ Comentarios descriptivos

### 002_create_products_table.sql
- ✅ Tabla `products`
- ✅ Foreign Key a `stores` con CASCADE
- ✅ Índices compuestos
- ✅ Vistas útiles
- ✅ Función para búsqueda
- ✅ Auto-cálculo de `originalPrice`

## 🧪 Testing de Conexión

Crea un archivo `test-connection.js`:

```javascript
import { testConnection, getDatabaseInfo } from './backend/config/supabase.client.config.js';

// Probar conexión
const isConnected = await testConnection();

if (isConnected) {
  console.log('✅ Conexión exitosa');
  
  // Obtener info
  const info = await getDatabaseInfo();
  console.log('📊 Info:', info);
} else {
  console.error('❌ Error de conexión');
}
```

Ejecuta:
```bash
node test-connection.js
```

## 🔄 Integración con Frontend

### En tus ViewModels

```javascript
// src/features/store/viewmodel/useStoreViewModel.js
import StoreModel from '../../../backend/models/Store.model.js';
import ProductModel from '../../../backend/models/Product.model.js';

export function useStoreViewModel(storeId) {
  const [store, setStore] = useState(null);
  const [products, setProducts] = useState([]);
  
  useEffect(() => {
    async function loadData() {
      // Obtener tienda
      const storeData = await StoreModel.getById(storeId);
      setStore(storeData);
      
      // Obtener productos
      const productsData = await ProductModel.getByStore(storeId);
      setProducts(productsData);
    }
    
    loadData();
  }, [storeId]);
  
  return { store, products };
}
```

## 📝 Convenciones de Código

### Nombres de Archivos
- Modelos: `[Entity].model.js`
- Servicios: `[entity].service.js`
- Configuración: `[purpose].config.js`
- Utilidades: `[purpose].utils.js`

### Nombres de Funciones
- Modelos: `getById`, `getAll`, `create`, `update`, `delete`
- Servicios: `fetch*`, `create*`, `update*`, `delete*`

### Comentarios
Todos los archivos tienen:
- Descripción clara del propósito
- Autor y fecha
- Comentarios en secciones importantes

## 🐛 Solución de Problemas

### Error: "Missing environment variables"
- Verifica que `.env.local` existe en `backend/`
- Verifica que las variables están correctamente configuradas

### Error: "relation stores does not exist"
- Ejecuta las migraciones SQL en Supabase
- Verifica en Table Editor que las tablas existen

### Error: "Invalid API key"
- Verifica que copiaste las claves correctas de Supabase
- Asegúrate de no tener espacios al inicio/final

### Error de CORS
- Supabase automáticamente maneja CORS
- Si usas dominio personalizado, configúralo en Supabase Settings

## 📚 Recursos Adicionales

- [Documentación de Supabase](https://supabase.com/docs)
- [Supabase JavaScript Client](https://supabase.com/docs/reference/javascript)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

## 🤝 Contribuir

1. Crea una rama para tu feature
2. Sigue las convenciones de código
3. Documenta cambios importantes
4. Crea Pull Request

## 📄 Licencia

Proyecto privado - Comercio en Santander

---

**¿Necesitas ayuda?** Consulta la documentación o contacta al equipo de desarrollo.
