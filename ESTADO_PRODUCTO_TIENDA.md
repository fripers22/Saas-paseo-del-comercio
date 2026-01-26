# Análisis del Sistema: Formulario de Crear Tienda y Modal de Productos

## Índice
1. [Formulario de Crear Tienda](#formulario-de-crear-tienda)
2. [Generación de Enlace de WhatsApp](#generación-de-enlace-de-whatsapp)
3. [Modal/Vista Flotante de Productos](#modalvista-flotante-de-productos)
4. [Integración Frontend-Backend](#integración-frontend-backend)
5. [Estructura de Datos](#estructura-de-datos)

---

## Formulario de Crear Tienda

### Acceso y Flujo
- **Ubicación del botón**: En el header principal (`Header.jsx`)
- **Condición de visualización**: Solo visible para usuarios autenticados (`isSignedIn`) que NO tienen tienda (`hasStore === false`)
- **Ruta destino**: `/crear-tienda` → renderiza `CreateStorePage.jsx`

### Componentes del Formulario
El formulario está dividido en secciones modulares:

1. **`BasicInfoSection`** - Información básica:
   - Nombre de la tienda (obligatorio)
   - Descripción (obligatorio)
   - Categoría

2. **`TagSystem`** - Sistema de etiquetas personalizadas:
   - Etiquetas con iconos y colores personalizables
   - Usa `IconPicker` y `ColorPicker` para personalización

3. **`BusinessDaysSection`** - Horarios de atención:
   - Configuración por día de la semana
   - Horarios de apertura y cierre
   - Opción "Cerrado" para cada día

4. **`LocationSection`** - Ubicación:
   - Dirección física
   - Integración con búsqueda de ubicación
   - Toggle para habilitar/deshabilitar ubicación

5. **`ContactInfoSection`** - Contacto básico:
   - Email de contacto (obligatorio)
   - Teléfono (obligatorio)

6. **`SocialMediaInputs`** - Redes sociales:
   - Facebook (URL completa)
   - Instagram (URL completa)
   - TikTok (URL completa)
   - **WhatsApp (obligatorio, número con código de país)**

7. **`ImageUpload`** - Sistema de imágenes:
   - Logo de la tienda
   - Imágenes de portada
   - Previsualización en tiempo real

8. **`SummarySection`** - Resumen previo a creación

### Validaciones Implementadas

#### Frontend (CreateStorePage.jsx):
```javascript
const [fieldErrors, setFieldErrors] = useState({
  name: '',
  description: '',
  logo: '',
  contactEmail: '',
  contactPhone: '',
  address: '',
  businessDays: '',
  whatsapp: ''  // Validación especial para WhatsApp
});
```

#### Backend (API `/api/tiendas/crear`):
1. **Validación de datos obligatorios**: Nombre y descripción
2. **Sanitización de texto**: Prevención de XSS
3. **Validación de email**: Formato correcto
4. **Validación de URLs**: Formato correcto para redes sociales
5. **Validación de horarios**: Apertura < Cierre
6. **Límite de tiendas por usuario**: Verificación via `/api/tiendas/check-limit`

### Proceso de Creación
1. **Pre-validación**: Verifica límite de tiendas por usuario
2. **Preparación de datos**: Combina datos del formulario con tags y horarios
3. **Llamada a API**: `POST /api/tiendas/crear`
4. **Transacción en backend**: Creación atómica de tienda + relaciones
5. **Respuesta**: Modal de éxito o error específico

---

## Generación de Enlace de WhatsApp

### Almacenamiento del Número
El número de WhatsApp se almacena en el campo `redes_sociales` de la tabla `tienda` como parte de un objeto JSON:

```javascript
// Estructura en la base de datos
redes_sociales: {
  facebook: "https://facebook.com/tu-pagina",
  instagram: "https://instagram.com/tu_usuario",
  tiktok: "https://tiktok.com/@tu_usuario",
  whatsapp: "+34123456789"  // Número en formato internacional
}
```

### Construcción del Enlace
El enlace de WhatsApp se genera dinámicamente en varios componentes:

#### 1. **En ProductModal.jsx** (Modal básico):
```javascript
const handleContact = () => {
  const phone = store?.whatsapp || store?.phone || '';
  const message = `Hola! Estoy interesado en el producto: ${product.name} (${formatPrice(product.price)})`;
  const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  window.open(url, '_blank');
};
```

#### 2. **En ProductDetailModal.jsx** (Modal avanzado):
Similar lógica pero con más contexto del producto.

#### 3. **En StorePage.jsx** (Página de tienda):
```javascript
<a 
  href={store.redesSociales?.whatsapp || `https://wa.me/${store.phone}`} 
  target="_blank" 
  rel="noopener noreferrer"
>
  WhatsApp
</a>
```

#### 4. **En CategoryPage.jsx** (Adaptación de datos):
```javascript
const adaptedStore = selectedProductStore ? {
  id_tienda: selectedProductStore.id,
  nombre_tienda: selectedProductStore.name,
  telefono: selectedProductStore.whatsapp || selectedProductStore.phone || '300-000-0000',
  direccion: selectedProductStore.address || 'Bucaramanga, Santander',
  whatsapp: selectedProductStore.whatsapp || selectedProductStore.phone, // Prioridad WhatsApp
  instagram: selectedProductStore.instagram,
  facebook: selectedProductStore.facebook
} : null;
```

### Características del Enlace
1. **Formato internacional**: Requiere código de país (ej: `+34` para España, `+57` para Colombia)
2. **Mensaje pre-llenado**: Incluye nombre y precio del producto
3. **Codificación URL**: `encodeURIComponent()` para caracteres especiales
4. **Apertura en nueva pestaña**: `target="_blank"`

### Validación en Formulario
- **Campo requerido**: El campo WhatsApp es obligatorio en `SocialMediaInputs.jsx`
- **Formato**: Se espera número con código de país
- **Longitud máxima**: 20 caracteres

---

## Modal/Vista Flotante de Productos

### Tipos de Modales
1. **`ProductModal`** (Básico): Usado en `CategoryPage.jsx` y `StorePage.jsx`
2. **`ProductDetailModal`** (Avanzado): Modal completo con todas las funcionalidades
3. **Página dedicada**: `/producto/[id].jsx` para URLs compartibles

### Datos Renderizados en el Frontend

#### Información del Producto (normalizada):
```javascript
const normalizedProduct = {
  // IDs y metadata
  id: product.id,
  categoryId: product.categoria_id,
  storeId: product.tienda_id,
  
  // Información básica
  name: product.nombre_producto || product.name,
  description: product.descripcion || product.description,
  price: product.precio_base || product.price || 0,
  stock: product.cantidad,
  
  // Imágenes
  images: product.images || (product.image ? [product.image] : []),
  
  // Precios y descuentos
  precio_base: product.precio_base || product.price || 0,
  precio_original: product.precio_original || product.originalPrice,
  
  // Rating y valoraciones
  calificacion_promedio: product.calificacion_promedio || product.rating || 0,
  total_valoraciones: product.total_valoraciones || product.reviewCount || 0,
  
  // Categoría
  categoria: product.categoria || product.category,
  
  // Características y etiquetas
  caracteristicas: product.caracteristicas || [],
  etiquetas: product.etiquetas || []
};
```

#### Información de la Tienda:
```javascript
const storeInfo = {
  id: tienda.id,
  nombre: tienda.nombre_tienda,
  nombre_tienda: tienda.nombre_tienda,
  logo: tienda.logo, // URL del logo
  redesSociales: tienda.redes_sociales || {} // Incluye WhatsApp, Facebook, Instagram
};
```

### Flujo de Obtención de Datos

#### Para `ProductDetailModal`:
```
Usuario hace clic en producto
     ↓
openProductModal(product) // Puede ser objeto completo o solo ID
     ↓
useEffect detecta cambio
     ↓
Si es ID → getProductDetails(productId)
     ↓
[Check cache localStorage (15 min)]
     ↓ (cache miss)
Fetch /api/products/[id]
     ↓
Backend: productsService.fetchProductComplete(id)
     ↓
Supabase: Consulta producto + relaciones
     ↓
Normalización de datos
     ↓
Renderizado en modal
```

#### Servicio `getProductDetails` (Cache):
- **Duración cache**: 15 minutos
- **Clave cache**: `modal_product_[id]`
- **Fallback**: Si API falla, usa datos del prop

### Componentes del Modal Avanzado

1. **`ProductGallery`**: Carrusel de imágenes del producto
2. **`ProductInfo`**: Información detallada del producto
3. **`LoadingTransition`**: Animación de carga
4. **Sección de productos sugeridos**: Basados en categoría

### Funcionalidades del Modal

1. **Compartir producto**: Copia URL única `/producto/[id]`
2. **Contactar por WhatsApp**: Con mensaje pre-llenado
3. **Redes sociales**: Links a Instagram y Facebook de la tienda
4. **Galería de imágenes**: Navegación entre imágenes
5. **Productos relacionados**: Sugerencias basadas en categoría
6. **Meta tags SEO**: En página dedicada para compartir en redes

---

## Integración Frontend-Backend

### API Endpoints Clave

#### 1. **Crear Tienda**: `POST /api/tiendas/crear`
```javascript
// Request body
{
  tienda: {
    nombre_tienda: "Mi Tienda",
    descripcion: "Descripción...",
    contactEmail: "email@tienda.com",
    contactPhone: "+57123456789",
    redes_sociales: {
      facebook: "...",
      instagram: "...",
      whatsapp: "+57123456789" // Obligatorio
    }
  },
  imagenes: [...],
  etiquetas: [...],
  horarios: [...],
  clerkUserId: "user_123"
}

// Response
{
  success: true,
  tienda: { id: 1, ... },
  errorType: null // o 'DUPLICATE_STORE', 'STORE_LIMIT_REACHED'
}
```

#### 2. **Obtener Producto**: `GET /api/products/[id]`
```javascript
// Response
{
  success: true,
  product: {
    // Producto completo con todas las relaciones
    id: 123,
    name: "Producto X",
    price: 50000,
    // ... más campos
    tienda: {
      id: 1,
      nombre: "Tienda Y",
      redesSociales: {
        whatsapp: "+57123456789",
        // ...
      }
    }
  }
}
```

#### 3. **Verificar Límite**: `GET /api/tiendas/check-limit`
```javascript
// Response
{
  success: true,
  canCreate: true,
  currentCount: 1,
  maxLimit: 3
}
```

### Estructura de Servicios Backend

#### `products.service.js`:
```javascript
async function fetchProductComplete(productId) {
  // 1. Obtener producto base
  const producto = await supabaseAdmin.from('producto').select('*').eq('id', productId).single();
  
  // 2. Obtener relaciones en paralelo
  const [imagenes, tienda, caracteristicas, etiquetas, plazoleta] = await Promise.all([
    getImagenesByProducto(productId),
    getStoreBasicInfo(producto.tienda_id), // Incluye redes_sociales
    getCaracteristicasByProducto(productId),
    getEtiquetasByProducto(productId),
    getPlazoletaByCategoriaId(producto.categoria_id)
  ]);
  
  // 3. Mapear a formato frontend
  return {
    id: producto.id,
    name: producto.nombre,
    // ... más campos
    store: tienda // Incluye WhatsApp en redesSociales
  };
}
```

#### `store.service.js`:
```javascript
async function getStoreBasicInfo(storeId) {
  // Obtiene tienda con redes_sociales
  const tienda = await supabaseAdmin
    .from('tienda')
    .select('id, nombre_tienda, redes_sociales')
    .eq('id', storeId)
    .single();
    
  // Obtiene imágenes para el logo
  const imagenes = await supabaseAdmin
    .from('imagen_tienda')
    .select('url_imagen, tipo_imagen')
    .eq('tienda_id', storeId)
    .eq('activa', true);
    
  return {
    id: tienda.id,
    nombre: tienda.nombre_tienda,
    redesSociales: tienda.redes_sociales || {}, // WhatsApp aquí
    logo: /* URL del logo */
  };
}
```

---

## Estructura de Datos

### Tabla `tienda` (Supabase)
```sql
CREATE TABLE tienda (
  id SERIAL PRIMARY KEY,
  nombre_tienda VARCHAR(255) NOT NULL,
  descripcion TEXT,
  contact_email VARCHAR(100),
  contact_phone VARCHAR(20),
  redes_sociales JSONB DEFAULT '{}', -- {whatsapp: "+57...", facebook: "...", instagram: "..."}
  -- ... otros campos
);
```

### Tabla `producto` (Supabase)
```sql
CREATE TABLE producto (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(255) NOT NULL,
  descripcion TEXT,
  precio_base DECIMAL(10,2),
  cantidad INTEGER,
  tienda_id INTEGER REFERENCES tienda(id),
  categoria_id INTEGER,
  -- ... otros campos
);
```

### Flujo de Datos Completo

```
FORMULARIO CREAR TIENDA
        ↓
[Frontend] Validaciones básicas
        ↓
[API] POST /api/tiendas/crear
        ↓
[Backend] Validaciones avanzadas
        ↓
[Supabase] INSERT tienda + transacción
        ↓
[Response] ID tienda creada
        ↓
[Frontend] Modal de éxito


VISUALIZAR PRODUCTO
        ↓
[Frontend] openProductModal(productId)
        ↓
[Cache] Check localStorage (15min)
        ↓
[API] GET /api/products/[id]
        ↓
[Backend] fetchProductComplete(id)
        ↓
[Supabase] Producto + Tienda + Relaciones
        ↓
[Frontend] Render modal con datos
        ↓
[Usuario] Click WhatsApp
        ↓
[Frontend] Construye URL: https://wa.me/${phone}?text=...
        ↓
[Navegador] Abre chat WhatsApp
```

### Consideraciones de Seguridad

1. **Validación frontend y backend**: Validaciones duplicadas
2. **Sanitización de texto**: Prevención XSS en `sanitizarTexto()`
3. **Validación de URLs**: Formato correcto para redes sociales
4. **Límites de caracteres**: Definidos en `VALIDATION_LIMITS`
5. **Autenticación**: Requiere `clerkUserId` para crear tienda
6. **Límites por usuario**: Máximo de tiendas por usuario

### Optimizaciones

1. **Cache de productos**: 15 minutos en localStorage
2. **Consultas paralelas**: `Promise.all()` para relaciones
3. **Normalización de datos**: Adaptadores para diferentes formatos
4. **Lazy loading**: Imágenes bajo demanda
5. **Fallbacks**: Datos de ejemplo si API falla

---

## Conclusión

El sistema implementa un flujo completo desde la creación de tiendas hasta la interacción con productos, con especial énfasis en la integración con WhatsApp como canal principal de contacto. La arquitectura separa claramente responsabilidades entre frontend y backend, con validaciones redundantes para mayor seguridad.

**Puntos clave**:
1. WhatsApp es un campo obligatorio en la creación de tienda
2. Los enlaces se generan dinámicamente con mensajes contextuales
3. El modal de productos obtiene datos completos con cache optimizado
4. La estructura de datos permite fácil extensión a otras redes sociales
5. El sistema está preparado para escalar con límites por usuario y validaciones robustas