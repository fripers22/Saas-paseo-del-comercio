# 📁 Backend Models - Estructura Organizada

Este directorio contiene todos los modelos de datos organizados por dominio para facilitar el desarrollo frontend.

> **✅ VALIDACIÓN COMPLETA:** Todos los modelos (13/13) han sido validados contra la base de datos real.  


## 📂 Estructura de Carpetas

```
backend/models/
├── tienda/          # Modelo de tiendas
├── producto/        # Modelos de productos y características
├── usuario/         # Modelo de usuarios con Clerk
├── categoria/       # Modelo de categorías
├── horario/         # Modelo de horarios de tiendas
├── plazoleta/       # Modelo de plazoletas/ubicaciones
├── imagenes/        # Modelos de imágenes (tiendas, productos, plazoletas)
├── etiquetas/       # Modelos de etiquetas (tiendas y productos)
├── valoraciones/    # Modelo de valoraciones de productos
└── index.js         # Exportación central de todos los modelos
```

## 🚀 Uso General

### Importar desde el archivo central
```javascript
import { 
  StoreModel, 
  ProductModel, 
  UsuarioModel 
} from '@/backend/models';

// Usar los modelos
const tiendas = await StoreModel.getAll();
const productos = await ProductModel.getAll();
```

### Importar modelo individual
```javascript
import StoreModel from '@/backend/models/tienda/Store.model';
const tienda = await StoreModel.getById(1);
```

## 📖 Documentación por Modelo

Cada subcarpeta contiene:
- ✅ **Archivos del modelo** (.model.js)
- ✅ **README.md** con documentación completa
- ✅ **Ejemplos de uso en frontend**
- ✅ **Componentes React de ejemplo**

### Acceso rápido a documentación:

| Modelo | Tabla en BD | Documentación |
|--------|-------------|---------------|
| **Store** | `tienda` | [Ver docs](./tienda/README.md) |
| **Product** | `producto` | [Ver docs](./producto/README.md) |
| **Usuario** | `usuario` | [Ver docs](./usuario/README.md) |
| **Roles** | `roles` | [Ver docs](./roles/README.md) |
| **Categoria** | `categoria` | [Ver docs](./categoria/README.md) |
| **Horario** | `horario` | [Ver docs](./horario/README.md) |
| **Plazoleta** | `plazoleta` | [Ver docs](./plazoleta/README.md) |
| **Imágenes** | `imagen_*` | [Ver docs](./imagenes/README.md) |
| **Etiquetas** | `etiqueta_*` | [Ver docs](./etiquetas/README.md) |
| **Valoraciones** | `valoracion_producto` | [Ver docs](./valoraciones/README.md) |

## 🔄 Operaciones CRUD Estándar

Todos los modelos incluyen estas operaciones básicas:

```javascript
// Obtener todos
const items = await Model.getAll();

// Obtener por ID
const item = await Model.getById(1);

// Crear nuevo
const nuevo = await Model.create({ ...datos });

// Actualizar
const actualizado = await Model.update(id, { ...cambios });

// Eliminar
await Model.delete(id);
```

## 🔗 Relaciones entre Modelos

### Diagrama de Relaciones

```
Roles
  └── tiene muchos → Usuario

Usuario
  ├── pertenece a → Roles (roles_id)
  ├── tiene muchas → Tienda (como propietario)
  └── tiene muchas → ValoracionProducto

Plazoleta
  └── tiene muchas → Tienda

Tienda
  ├── pertenece a → Usuario (propietario)
  ├── pertenece a → Plazoleta (ubicación)
  ├── tiene muchos → Producto
  ├── tiene muchos → Horario
  ├── tiene muchas → ImagenTienda
  └── tiene muchas → EtiquetaTienda

Categoria
  └── tiene muchos → Producto

Producto
  ├── pertenece a → Tienda
  ├── pertenece a → Categoria
  ├── tiene uno → Caracteristicas
  ├── tiene muchas → ImagenProductos
  ├── tiene muchas → EtiquetaProducto
  └── tiene muchas → ValoracionProducto
```

## 🛠️ Configuración

### 1. Variables de Entorno
Asegúrate de tener configurado `backend/.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=tu_url_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_aqui
```

### 2. Importar en Next.js
En tu `next.config.js`, asegúrate de tener:
```javascript
module.exports = {
  webpack: (config) => {
    config.resolve.alias['@'] = path.resolve(__dirname);
    return config;
  }
}
```

### 3. Uso en páginas de Next.js
```javascript
// pages/tiendas.jsx
import { StoreModel } from '@/backend/models';

export async function getServerSideProps() {
  const tiendas = await StoreModel.getAll();
  
  return {
    props: { tiendas }
  };
}

export default function PaginaTiendas({ tiendas }) {
  return (
    <div>
      {tiendas.map(tienda => (
        <div key={tienda.id}>{tienda.nombre_tienda}</div>
      ))}
    </div>
  );
}
```

## 📝 Nombres de Columnas Importantes

### ⚠️ Nota sobre convenciones
La base de datos usa nombres en **español**. Estos son los campos más importantes:

#### Producto
- `precio_base` (no "precio")
- `cantidad` (no "stock")
- `estado_producto` (no "activo")
- `calificacion_promedio`
- `total_valoracion`

#### Tienda
- `nombre_tienda`
- `id_propietario`
- `id_ubicacion`

#### Usuario
- `clerk_user_id` (importante para integración con Clerk)
- `nombre_completo`
- `roles_id` (FK a tabla roles)
- `estado_usuario`

#### Roles
- `rol` (tipo enum: 'admin', 'propietario', 'cliente')
- `id` (usado como FK en usuario.roles_id)

## 🧪 Testing

### Verificar conexión
```bash
npm run db:test
```

### Validar modelos
```bash
npm run db:validate
```

## 🔍 Búsqueda y Filtrado

### Ejemplo: Filtrar productos
```javascript
import { ProductModel } from '@/backend/models';

// Filtrar por múltiples criterios
const productos = await ProductModel.getAll({
  tienda_id: 1,
  categoria_id: 2,
  estado_producto: 'disponible',
  min_precio: 10000,
  max_precio: 50000
});
```

### Ejemplo: Buscar por relación
```javascript
import { StoreModel, ProductModel } from '@/backend/models';

// Obtener tienda con sus productos
const tienda = await StoreModel.getById(1);
const productos = await ProductModel.getByStoreId(1);
```

## 🎨 Integración con Clerk Auth

```javascript
import { useUser } from '@clerk/nextjs';
import { UsuarioModel } from '@/backend/models';

function MiComponente() {
  const { user } = useUser();
  
  useEffect(() => {
    if (user) {
      UsuarioModel.getByClerkId(user.id).then(usuarioData => {
        // usuarioData contiene los datos de Supabase
        console.log(usuarioData);
      });
    }
  }, [user]);
}
```

## 📚 Recursos Adicionales

- [Documentación de Supabase](https://supabase.com/docs)
- [Guía de conexión](../../COMO_CONECTAR_SUPABASE.md)
- [Resumen de backend](../../BACKEND_RESUMEN.md)

## 🤝 Contribuir

Si agregas un nuevo modelo:
1. Créalo en la subcarpeta correspondiente
2. Añade documentación con ejemplos
3. Actualiza `index.js` para exportarlo
4. Actualiza este README

---

**Última actualización:** 15 de enero de 2026
