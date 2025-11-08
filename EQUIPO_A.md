# EQUIPO A - Sistema de Onboarding con Cache

## 📋 Tablas y Datos Capturados

### 1. Tabla: `tienda`

#### Función: `crear_tienda()` - `backend/src/controllers/store_controller.py`

| Campo | Tipo | Descripción | Origen |
|-------|------|-------------|--------|
| `nombre` | VARCHAR(100) | Nombre de la tienda | Formulario CreateStoreForm |
| `slug` | VARCHAR(120) | URL amigable (generado automáticamente) | Generado con `generate_slug()` |
| `descripcion` | TEXT | Descripción de la tienda | Formulario CreateStoreForm |
| `categoria` | VARCHAR(50) | Categoría del negocio | Selector en CreateStoreForm |
| `whatsapp` | VARCHAR(20) | Número de WhatsApp (solo dígitos) | Formulario CreateStoreForm |
| `instagram` | VARCHAR(100) | Usuario de Instagram | Formulario CreateStoreForm |
| `facebook` | VARCHAR(100) | Usuario de Facebook | Formulario CreateStoreForm |
| `ubicacion` | VARCHAR(200) | Dirección completa | Formulario CreateStoreForm |
| `latitud` | DECIMAL(10,8) | Coordenada GPS latitud | MapSelector component |
| `longitud` | DECIMAL(11,8) | Coordenada GPS longitud | MapSelector component |
| `horarios` | TEXT | Horarios de atención | Formulario CreateStoreForm |
| `foto_perfil` | VARCHAR(255) | Ruta de imagen de perfil | Archivo subido (comprimido) |
| `foto_portada` | VARCHAR(255) | Ruta de imagen de portada | Archivo subido (comprimido) |
| `id_usuario` | INT | ID del propietario | Usuario autenticado |
| `calificacion_promedio` | DECIMAL(2,1) | Promedio de calificaciones | Default: NULL |
| `total_calificaciones` | INT | Total de calificaciones | Default: 0 |

**Procesamiento de imágenes:**
- Las fotos se comprimen automáticamente (max 800px, 70% calidad)
- Se convierten a formato WebP en el backend
- Se guardan en: `backend/static/tiendas/{slug}/`

---

### 2. Tabla: `producto`

#### Función: `crear_producto()` - `backend/src/controllers/product_controller.py`

| Campo | Tipo | Descripción | Origen |
|-------|------|-------------|--------|
| `nombre` | VARCHAR(100) | Nombre del producto | Formulario ProductForm |
| `descripcion` | TEXT | Descripción del producto | Formulario ProductForm |
| `precio` | DECIMAL(10,2) | Precio del producto | Formulario ProductForm (formateado) |
| `categoria` | VARCHAR(50) | Categoría del producto | Selector en ProductForm |
| `stock` | INT | Cantidad disponible | Formulario ProductForm |
| `tiene_envio` | BOOLEAN | Si ofrece envío | Calculado: `!envio_gratis` |
| `envio_gratis` | BOOLEAN | Si el envío es gratis | Checkbox en ProductForm |
| `id_tienda` | INT | ID de la tienda | Relación con tienda creada |

**Procesamiento de precio:**
- El precio se envía formateado desde el frontend: `$1.234.567`
- Se limpia con `limpiarPrecioFormateado()`: `1234567`
- Se almacena como número decimal

---

### 3. Tabla: `producto_imagen`

#### Función: `crear_producto()` - `backend/src/controllers/product_controller.py`

| Campo | Tipo | Descripción | Origen |
|-------|------|-------------|--------|
| `id_producto` | INT | ID del producto | Relación con producto creado |
| `url_imagen` | VARCHAR(255) | Ruta de la imagen | Archivo subido (comprimido) |
| `es_principal` | BOOLEAN | Si es la imagen principal | Primera imagen = TRUE |
| `orden` | INT | Orden de visualización | Índice de la imagen (1, 2, 3...) |

**Procesamiento de imágenes:**
- Hasta 5 imágenes por producto
- Se comprimen automáticamente (max 800px, 70% calidad)
- Se convierten a formato WebP en el backend
- Se guardan en: `backend/static/productos/{producto_id}/`
- Primera imagen marcada como `es_principal=True`

---

### 4. Tabla: `onboarding_status`

#### Función: `completar_onboarding_completo()` - `backend/src/controllers/onboarding_controller.py`

| Campo | Tipo | Descripción | Origen |
|-------|------|-------------|--------|
| `usuario_id` | INT | ID del usuario | Usuario autenticado |
| `tienda_creada` | BOOLEAN | Si completó crear tienda | TRUE al completar |
| `productos_creados` | INT | Cantidad de productos creados | Incrementa con cada producto |
| `onboarding_completado` | BOOLEAN | Si completó todo el proceso | TRUE al finalizar |
| `fecha_inicio` | DATETIME | Fecha de inicio | Al registrarse |
| `fecha_completado` | DATETIME | Fecha de finalización | Al completar onboarding |

---

## 🔄 Flujo de Datos con Cache

### Paso 1: Crear Tienda (CreateStoreForm)
```
Usuario llena formulario → Guarda en localStorage (cache) → NO se registra en BD
```

### Paso 2: Crear Producto (ProductForm)
```
Usuario llena formulario → Guarda en localStorage (cache) → NO se registra en BD
```

### Paso 3: Completar Onboarding (OnboardingWizard)
```
Usuario termina → Lee cache completo → Envía todo al backend → Transacción atómica
```

**Transacción atómica:**
```python
with db.session.begin_nested():
    1. Crear tienda (tabla: tienda)
    2. Guardar foto_perfil y foto_portada
    3. Crear producto (tabla: producto)
    4. Crear imágenes del producto (tabla: producto_imagen)
    5. Actualizar onboarding_status
    
    # Si algo falla, se revierte TODO
```

---

## 💾 Estructura del Cache (localStorage)

**Key:** `pasaje_onboarding_data`

```typescript
{
  tienda: {
    data: {
      nombre: string,
      descripcion: string,
      categoria: string,
      whatsapp: string,
      instagram: string,
      facebook: string,
      ubicacion: string,
      latitud: number,
      longitud: number,
      horarios: string
    },
    fotoPerfil: string, // Base64 comprimido
    fotoPortada: string  // Base64 comprimido
  },
  producto: {
    data: {
      nombre: string,
      descripcion: string,
      precio: string, // Formateado
      categoria: string,
      stock: number,
      envio_gratis: boolean
    },
    imagenes: string[] // Array de Base64 comprimido
  },
  pasoActual: number, // 1-4
  timestamp: number // Fecha de creación
}
```

---

## 🗄️ Endpoints API

### POST `/onboarding/completar-todo`
**Recibe:**
```json
{
  "tienda_data": {...},
  "producto_data": {...},
  "foto_perfil_base64": "data:image/jpeg;base64,...",
  "foto_portada_base64": "data:image/jpeg;base64,...",
  "imagenes_producto_base64": ["data:image/jpeg;base64,..."]
}
```

**Responde:**
```json
{
  "mensaje": "Onboarding completado exitosamente",
  "tienda": {
    "tienda_id": 1,
    "slug": "mi-tienda",
    "nombre": "Mi Tienda"
  },
  "producto": {
    "producto_id": 1,
    "nombre": "Mi Producto"
  }
}
```

---

## 📊 Resumen de Archivos Clave

### Frontend:
- `frontend/src/utils/fileToBase64.ts` - Compresión de imágenes
- `frontend/src/utils/onboardingCache.ts` - Gestión de cache
- `frontend/src/components/CreateStoreForm.tsx` - Formulario tienda
- `frontend/src/components/ProductForm.tsx` - Formulario producto
- `frontend/src/components/OnboardingWizard.tsx` - Orquestador

### Backend:
- `backend/src/controllers/onboarding_controller.py` - Lógica onboarding
- `backend/src/controllers/store_controller.py` - Gestión tiendas
- `backend/src/controllers/product_controller.py` - Gestión productos
- `backend/src/routes/onboarding_route.py` - Endpoint `/completar-todo`

---

## ✅ Beneficios del Sistema

1. **No hay datos basura:** Si el usuario abandona, no se registra nada en la BD
2. **Transacción atómica:** Todo se crea junto o nada
3. **Persistencia:** El cache dura 7 días, puede volver después
4. **Optimización:** Imágenes comprimidas (80-90% reducción)
5. **Recuperación:** Si falla, el usuario puede reintentar sin perder datos
