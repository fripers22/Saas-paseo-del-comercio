# 🔧 Backend - Comercio en Santander

Backend organizado en dos secciones principales: **Supabase (Base de Datos)** y **Storage Legacy (Almacenamiento de Imágenes)**.

## 📁 Estructura Organizada

```
backend/
│
├── 🗄️  supabase/                    # Todo lo relacionado con PostgreSQL/
│   ├── config/                     # Configuraciones de conexión
│   ├── models/                     # Modelos de datos (14 modelos organizados)
│   ├── services/                   # Servicios de negocio
│   ├── utils/                      # Utilidades de base de datos
│   ├── test-connection.js         # Prueba de conexión
│   ├── test-models-validation.js  # Validación de modelos
│   └── README.md                   # Documentación de Supabase
│
├── 🖼️  storage/                     # Todo lo relacionado con almacenamiento S3
│   ├── config.js                   # Configuración de storage S3
│   ├── service.js                  # Servicio de gestión de imágenes
│   ├── test-connection.js         # Prueba de conexión
│   └── README.md                   # Documentación de storage
│
├── .env.local                      # Variables de entorno (ambos servicios)
├── .env.example                    # Ejemplo de variables
└── README.md                       # Este archivo
```

## 🚀 Inicio Rápido

### 1. Supabase (Base de Datos)

```javascript
// Importar modelos
import { StoreModel, ProductModel, UsuarioModel } from '@/backend/supabase/models';

// Usar modelos
const tiendas = await StoreModel.getAll();
const productos = await ProductModel.getAll({ categoria_id: 1 });
```

**Documentación completa:** Ver [supabase/README.md](./supabase/README.md)

### 2. Storage Legacy (Almacenamiento de Imágenes)

```javascript
// Importar servicio
import imageStorageService from '@/lib/storage/ImageStorageService';

// Subir imagen
const result = await imageStorageService.uploadImage(file, 'productos');
console.log(result.url); // URL pública de la imagen
```

**Documentación completa:** Ver [../lib/storage/README.md](../lib/storage/README.md)

## 📋 Scripts Disponibles

### Supabase

```bash
npm run db:test      # Verificar conexión con Supabase
npm run db:validate  # Validar todos los modelos
```

### Storage Legacy

```bash
npm run s3:test      # Verificar conexión con storage S3-compatible
```

## 🔧 Variables de Entorno

Todas las variables están en `.env.local`:

### Supabase
```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
```

### Storage S3-compatible
```env
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
AWS_S3_BUCKET_NAME=paseocomercio
S3_ENDPOINT_URL=...
```

## 📚 Documentación Detallada

### Supabase (Base de Datos)
- **Ubicación:** [backend/supabase/](./supabase/)
- **Modelos:** 14 modelos organizados en subcarpetas
- **Tablas:** tienda, producto, usuario, categoria, horario, plazoleta, imágenes, etiquetas, valoraciones
- **Documentación:** [supabase/README.md](./supabase/README.md)
- **Modelos:** [supabase/models/README.md](./supabase/models/README.md)

### Storage Legacy (Almacenamiento)
- **Ubicación:** [lib/storage/](../lib/storage/)
- **Funciones:** Subir, eliminar, listar imágenes
- **Carpetas:** tiendas, productos, plazoletas, usuarios, categorias
- **Documentación:** [../lib/storage/README.md](../lib/storage/README.md)

## 🎯 Flujos de Trabajo Comunes

### Crear producto con imagen

```javascript
import { ProductModel } from '@/backend/supabase/models';
import { ImagenProductos } from '@/backend/supabase/models';
import imageStorageService from '@/lib/storage/ImageStorageService';

async function crearProductoCompleto(datosProducto, archivoImagen) {
  // 1. Crear producto en Supabase
  const producto = await ProductModel.create(datosProducto);
  
  // 2. Subir imagen a storage remoto
  const upload = await imageStorageService.uploadImage(archivoImagen, 'productos');
  
  // 3. Guardar referencia de imagen en Supabase
  await ImagenProductos.create({
    producto_id: producto.id,
    url_imagen: upload.url,
    alt_text: producto.nombre,
    es_principal: true
  });
  
  return producto;
}
```

### Eliminar producto con sus imágenes

```javascript
async function eliminarProductoCompleto(productoId) {
  // 1. Obtener imágenes del producto
  const imagenes = await ImagenProductos.getByProductId(productoId);
  
  // 2. Eliminar imágenes del storage remoto
  for (const imagen of imagenes) {
    await imageStorageService.deleteImageByUrl(imagen.url_imagen);
  }
  
  // 3. Eliminar registros de imágenes de Supabase
  for (const imagen of imagenes) {
    await ImagenProductos.delete(imagen.id);
  }
  
  // 4. Eliminar producto de Supabase
  await ProductModel.delete(productoId);
}
```

## ✅ Verificación de Servicios

```bash
# 1. Verificar Supabase
npm run db:test

# 2. Verificar storage remoto
npm run s3:test

# 3. Validar modelos
npm run db:validate
```

## 🔗 Enlaces Útiles

- [Supabase Dashboard](http://comercio-supabase-dde02e-157-173-124-166.traefik.me)
- [Panel de storage](https://storage.example.com/)

---

**Última actualización:** 15 de enero de 2026  
**Estructura:** ✅ Organizada y separada por servicio
