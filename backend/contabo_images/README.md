# 🖼️ Contabo Images - Image Storage Service

Esta carpeta contiene toda la lógica relacionada con **Contabo Object Storage (S3)** para almacenamiento de imágenes.

## 📁 Estructura

```
contabo_images/
├── config.js              # Configuración de S3
├── service.js             # Servicio completo de gestión
├── test-connection.js     # Script de pruebas
└── README.md              # Esta documentación
```

## 🚀 Uso Rápido

### Importar el servicio

```javascript
import imageStorageService from '@/backend/contabo_images/service';
```

### Subir una imagen

```javascript
const handleUpload = async (event) => {
  const file = event.target.files[0];
  
  const result = await imageStorageService.uploadImage(
    file,
    'productos' // Carpeta: tiendas, productos, plazoletas, usuarios, categorias
  );
  
  if (result.success) {
    console.log('URL:', result.url);
    // URL será: https://usc1.contabostorage.com/[TENANT]:[BUCKET]/[FOLDER]/[KEY]
  }
};
```

### Eliminar imagen

```javascript
await imageStorageService.deleteImageByUrl(imageUrl);
```

### Subir múltiples imágenes

```javascript
const files = Array.from(event.target.files);
const results = await imageStorageService.uploadMultipleImages(files, 'productos');
```

## 📁 Carpetas Disponibles

- `tiendas` - Imágenes de tiendas
- `productos` - Imágenes de productos
- `plazoletas` - Imágenes de plazoletas/ubicaciones
- `usuarios` - Avatares de usuarios
- `categorias` - Íconos de categorías
- `uploads` - Archivos temporales o sin categorizar

## 🔧 API del Servicio

### `uploadImage(file, folder, options)`
```javascript
const result = await imageStorageService.uploadImage(file, 'productos', {
  fileName: 'mi-producto.jpg',
  mimeType: 'image/jpeg',
  metadata: { customField: 'value' }
});

// Retorna:
// {
//   success: true,
//   url: "https://...",
//   key: "productos/1234567-89012.jpg",
//   fileName: "mi-producto.jpg",
//   size: 123456,
//   mimeType: "image/jpeg"
// }
```

### `deleteImage(key)` o `deleteImageByUrl(url)`
```javascript
await imageStorageService.deleteImage('productos/1234567-89012.jpg');
// o
await imageStorageService.deleteImageByUrl('https://...');
```

### `uploadMultipleImages(files, folder)`
```javascript
const results = await imageStorageService.uploadMultipleImages(files, 'productos');
// Retorna array de resultados
```

### `replaceImage(oldUrl, newFile, folder)`
```javascript
const result = await imageStorageService.replaceImage(
  oldImageUrl,
  newFile,
  'productos'
);
```

### `listImages(folder)`
```javascript
const result = await imageStorageService.listImages('productos');
// {
//   success: true,
//   images: [...],
//   count: 10
// }
```

## 📦 Ejemplo: Integración con Modelos

### Subir imagen de producto

```javascript
import imageStorageService from '@/backend/image_storage/service';
import { ImagenProductos } from '@/backend/models';

async function agregarImagenProducto(productoId, file) {
  // 1. Subir a Contabo
  const upload = await imageStorageService.uploadImage(file, 'productos');
  
  if (!upload.success) {
    throw new Error(upload.error);
  }
  
  // 2. Guardar en base de datos
  const imagen = await ImagenProductos.create({
    producto_id: productoId,
    url_imagen: upload.url,
    alt_text: file.name,
    orden: 1,
    es_principal: false
  });
  
  return imagen;
}
```

### Eliminar imagen de producto

```javascript
async function eliminarImagenProducto(imagenId) {
  // 1. Obtener imagen de BD
  const imagen = await ImagenProductos.getById(imagenId);
  
  // 2. Eliminar de Contabo
  await imageStorageService.deleteImageByUrl(imagen.url_imagen);
  
  // 3. Eliminar de BD
  await ImagenProductos.delete(imagenId);
}
```

## ✅ Verificar Conexión

```bash
npm run s3:test
```

O programáticamente:

```javascript
import { testS3Connection } from '@/backend/image_storage/config';

const result = await testS3Connection();
console.log(result);
// {
//   success: true,
//   message: "Conexión con Contabo S3 exitosa",
//   bucket: "paseocomercio",
//   endpoint: "https://usc1.contabostorage.com/paseocomercio",
//   baseUrl: "https://usc1.contabostorage.com"
// }
```

## 🔒 Límites

- **Tamaño máximo:** 5MB por imagen
- **Formatos permitidos:** JPEG, PNG, WebP, AVIF, GIF
- **ACL:** public-read (todas las imágenes son públicas)

## 🌐 Formato de URLs

Las URLs generadas siguen el formato de Contabo:

```
https://usc1.contabostorage.com/[TENANT_ID]:[BUCKET_NAME]/[FOLDER]/[KEY]
```

Ejemplo:
```
https://usc1.contabostorage.com/12552a4c7eec483c95e0775164233023:paseocomercio/paseocomercio/productos/1234567890-12345.jpg
```

## 📝 Notas Importantes

1. **Todas las imágenes son públicas** - Se suben con ACL 'public-read'
2. **Los nombres son únicos** - Se genera automáticamente un timestamp único
3. **Las URLs son permanentes** - Una vez subida, la URL no cambia
4. **No hay versionado** - Si subes con el mismo key, se sobrescribe

## 🛠️ Dependencias Requeridas

Asegúrate de tener instalado:

```bash
npm install @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
```
