# EQUIPO A - Sistema de Onboarding con Cache

## 📋 Tablas y Datos Capturados

### 1. Tabla: `tienda`

#### Función: `crear_tienda()` - `backend/src/controllers/store_controller.py`

| Campo | Tipo | Descripción | Origen |
|-------|------|-------------|--------|
| `nombre` | VARCHAR(100) | Nombre de la tienda | Formulario CreateStoreForm |
| `slug` | VARCHAR(120) | URL amigable (generado automáticamente) | Generado con `generate_slug()` |
| `descripcion` | TEXT | Descripción de la tienda | Formulario CreateStoreForm |
| `categoria` | VARCHAR(50) | Categoría del negocio | Selector en CreateStoreForm (10 opciones) |
| `telefono` | VARCHAR(20) | Teléfono fijo de contacto | Formulario CreateStoreForm |
| `email` | VARCHAR(100) | Email de contacto | Formulario CreateStoreForm |
| `whatsapp` | VARCHAR(20) | Número de WhatsApp con código país | Input con selector de código país |
| `instagram` | VARCHAR(100) | Usuario de Instagram (validado) | Input con validación de formato |
| `facebook` | VARCHAR(100) | Usuario de Facebook (validado) | Input con validación de formato |
| `direccion_fisica` | VARCHAR(200) | Dirección completa | Formulario CreateStoreForm |
| `latitud` | DECIMAL(10,8) | Coordenada GPS latitud | MapSelector component (Leaflet) |
| `longitud` | DECIMAL(11,8) | Coordenada GPS longitud | MapSelector component (Leaflet) |
| `hora_apertura` | VARCHAR(5) | Hora de apertura (formato HH:MM) | Selector de horario cada 30 min |
| `hora_cierre` | VARCHAR(5) | Hora de cierre (formato HH:MM) | Selector de horario cada 30 min |
| `dias_activos` | TEXT | Días de operación (JSON array) | Checkboxes múltiples (7 días) |
| `horarios` | TEXT | Texto libre adicional de horarios | Textarea opcional |
| `foto_perfil` | VARCHAR(255) | Ruta de imagen de perfil | Archivo subido (comprimido, max 800px) |
| `foto_portada` | VARCHAR(255) | Ruta de imagen de portada | Archivo subido (comprimido, max 800px) |
| `id_usuario` | INT | ID del propietario | Usuario autenticado (session) |
| `calificacion_promedio` | DECIMAL(2,1) | Promedio de calificaciones | Default: NULL |
| `total_calificaciones` | INT | Total de calificaciones | Default: 0 |

**Categorías disponibles:**
- `local`: Local comercial
- `online`: Tienda online
- `servicios`: Servicios
- `restaurante`: Restaurante/Comida
- `belleza`: Belleza y estética
- `automotriz`: Automotriz
- `ropa`: Ropa y accesorios
- `tecnologia`: Tecnología
- `hogar`: Hogar y decoración
- `salud`: Salud y bienestar

**Procesamiento de imágenes:**
- Compresión automática en frontend (max 800px, 70% calidad)
- Conversión a formato WebP en backend
- Preview visual con nombre y tamaño del archivo
- Botón eliminar para cambiar imagen seleccionada
- Almacenamiento: `backend/static/tiendas/{slug}/`
- Restauración desde cache si el usuario vuelve al paso

**Validaciones especiales:**
- WhatsApp: Solo números, 7-12 dígitos, con código de país seleccionable (8 países)
- Instagram: Usuario válido sin '@', generación automática de URL
- Facebook: Usuario válido sin caracteres especiales, generación automática de URL
- Teléfono: Mínimo 7 dígitos
- Email: Formato estándar de correo electrónico

---

### 2. Tabla: `producto`

#### Función: `crear_producto()` - `backend/src/controllers/product_controller.py`

| Campo | Tipo | Descripción | Origen |
|-------|------|-------------|--------|
| `nombre` | VARCHAR(100) | Nombre del producto | Formulario ProductForm |
| `descripcion` | TEXT | Descripción del producto | Formulario ProductForm (10-500 caracteres) |
| `precio` | DECIMAL(10,2) | Precio del producto | Formulario ProductForm (formateado con $) |
| `categoria_producto` | VARCHAR(50) | Categoría del producto | Selector en ProductForm (10 categorías) |
| `envio_gratis` | BOOLEAN | Si el envío es gratis | Toggle switch (default: true) |
| `stock_disponible` | BOOLEAN | Si tiene stock disponible | Toggle switch (default: true) |
| `cantidad_disponible` | INT | Cantidad en stock | Input numérico (opcional, min: 0) |
| `id_tienda` | INT | ID de la tienda | Relación con tienda creada |

**Categorías de producto disponibles:**
- `tecnologia`: Tecnología
- `ropa`: Ropa y accesorios
- `hogar`: Hogar y decoración
- `alimentacion`: Alimentación
- `salud`: Salud y bienestar
- `deportes`: Deportes
- `electronica`: Electrónica
- `muebles`: Muebles
- `juguetes`: Juguetes
- `libros`: Libros y papelería

**Procesamiento de precio:**
- Se formatea en tiempo real con separadores de miles: `$1.234.567`
- Se limpia con `limpiarPrecioFormateado()` antes de enviar: `1234567`
- Se almacena como número decimal en BD
- Validación: mínimo 1 carácter requerido

**Auto-guardado en cache:**
- Se activa después de 1 segundo de inactividad (debounce)
- Guarda automáticamente: nombre, descripción, precio, categoría, opciones
- Restaura datos si el usuario vuelve al paso
- Toast de confirmación: "Datos del producto restaurados"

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
- Límite: Hasta 5 imágenes por producto, mínimo 2 requeridas
- Compresión automática en frontend (max 800px, 70% calidad)
- Conversión a formato WebP en backend
- Almacenamiento: `backend/static/productos/{producto_id}/`
- Nomenclatura: `producto_{id}_img{orden}.webp`
- Primera imagen siempre marcada como `es_principal=True`

**Funcionalidades del ImageUploader:**
- Drag & drop o click para seleccionar
- Preview visual de todas las imágenes cargadas
- Botón eliminar individual por imagen
- Reordenar imágenes arrastrando (orden afecta `es_principal`)
- Indicador visual de límite de imágenes
- Auto-guardado en cache al agregar/eliminar imágenes
- Restauración desde cache si el usuario vuelve al paso
- Validación de tipos de archivo (jpg, jpeg, png, webp)
- Validación de tamaño máximo por imagen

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

## 🔄 Flujo de Datos con Cache (Actualizado)

### Paso 1: Crear Tienda (CreateStoreForm)
```
Usuario llena formulario → Auto-guarda en localStorage cada campo → 
Selecciona fotos → Se comprimen y guardan en cache (base64) →
Preview visual de imágenes cargadas →
Click "Guardar y continuar" → Actualiza pasoActual=3 → NO se registra en BD
```

**Auto-guardado de tienda:**
- Debounce de 1 segundo en campos de texto
- Guardado inmediato al seleccionar foto de perfil/portada
- Restauración automática si vuelve al paso
- Preview con botón eliminar para cambiar imagen

### Paso 2: Crear Producto (ProductForm)
```
Usuario llena formulario → Auto-guarda en localStorage cada campo (debounce 1s) → 
Sube imágenes → Se comprimen y guardan en cache (base64, máx 5) →
ImageUploader muestra previews con drag & drop →
Click "Guardar y continuar" → Actualiza pasoActual=4 → NO se registra en BD
```

**Auto-guardado de producto:**
- Debounce de 1 segundo en todos los campos
- Guardado inmediato al agregar/eliminar imágenes
- Restauración automática de datos y previews de imágenes
- Toast: "Datos del producto restaurados"

### Paso 3: Paso Final - Transacción Atómica (OnboardingWizard)
```
pasoActual=4 detectado → handleCompletarOnboarding() →
Lee TODO el cache → onboardingService.completarTodo() →
Backend recibe JSON completo → Transacción atómica →
Success → Modal de éxito → Redirección en 4 segundos
```

**Transacción atómica en backend:**
```python
with db.session.begin_nested():
    1. Crear tienda (tabla: tienda) con todos los campos
    2. Decodificar y guardar foto_perfil (base64 → WebP)
    3. Decodificar y guardar foto_portada (base64 → WebP)
    4. Crear producto (tabla: producto) vinculado a tienda
    5. Procesar array de imágenes del producto
    6. Crear múltiples registros en producto_imagen
    7. Actualizar onboarding_status (onboarding_completado=TRUE)
    8. Commit de transacción
    
    # Si CUALQUIER paso falla, se revierte TODO
    # Usuario puede reintentar sin perder datos del cache
```

**Flujo de éxito:**
```
Transacción exitosa → Backend retorna tienda_id, producto_id, slug →
Frontend muestra SuccessModal con nombres de tienda y producto →
Temporizador de 4 segundos → onboardingCache.clear() →
Redirección a Dashboard → Usuario ve su tienda publicada
```

---

## 💾 Estructura del Cache (localStorage) - Actualizada

**Key:** `pasaje_onboarding_data`

**Interfaz TypeScript:**
```typescript
interface OnboardingCacheData {
  tienda: {
    data: {
      nombre: string;
      descripcion: string;
      categoria: 'local' | 'online' | 'servicios' | 'restaurante' | 'belleza' | 'automotriz' | 'ropa' | 'tecnologia' | 'hogar' | 'salud';
      telefono: string;
      email: string;
      whatsapp: string; // Con código país, ej: "573001234567"
      instagram?: string;
      facebook?: string;
      direccion_fisica?: string;
      latitud?: number;
      longitud?: number;
      hora_apertura?: string; // Formato "HH:MM"
      hora_cierre?: string;   // Formato "HH:MM"
      dias_activos: string[]; // ["lunes", "martes", ...]
      horarios?: string;      // Texto libre adicional
    };
    fotoPerfil?: string;  // Base64 comprimido (data:image/jpeg;base64,...)
    fotoPortada?: string; // Base64 comprimido
  } | null;
  
  producto: {
    data: {
      nombre: string;
      descripcion: string;
      precio: string; // Formateado "$1.234.567"
      categoria_producto: 'tecnologia' | 'ropa' | 'hogar' | 'alimentacion' | 'salud' | 'deportes' | 'electronica' | 'muebles' | 'juguetes' | 'libros';
      envio_gratis: boolean;
      stock_disponible: boolean;
      cantidad_disponible?: number;
    };
    imagenes?: string[]; // Array de Base64 comprimido (máx 5)
  } | null;
  
  pasoActual: number; // 1=inicio, 2=tienda, 3=producto, 4=completar
  timestamp: number;  // Date.now() al crear/actualizar
}
```

**Ejemplo real del cache:**
```json
{
  "tienda": {
    "data": {
      "nombre": "Speed Games",
      "descripcion": "Tienda de videojuegos retro y modernos",
      "categoria": "tecnologia",
      "telefono": "6012345678",
      "email": "contacto@speedgames.com",
      "whatsapp": "573001234567",
      "instagram": "speedgames",
      "facebook": "speedgames.oficial",
      "direccion_fisica": "Calle 45 #23-10, Bucaramanga",
      "latitud": 7.119349,
      "longitud": -73.122742,
      "hora_apertura": "09:00",
      "hora_cierre": "18:00",
      "dias_activos": ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado"],
      "horarios": "Domingos y festivos cerrado"
    },
    "fotoPerfil": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "fotoPortada": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  },
  "producto": {
    "data": {
      "nombre": "PlayStation 5",
      "descripcion": "Consola de última generación con lector de discos",
      "precio": "$2.500.000",
      "categoria_producto": "tecnologia",
      "envio_gratis": true,
      "stock_disponible": true,
      "cantidad_disponible": 5
    },
    "imagenes": [
      "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
      "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
    ]
  },
  "pasoActual": 4,
  "timestamp": 1699574523000
}
```

**Métodos del onboardingCache:**
- `saveTienda(data, fotoPerfil?, fotoPortada?)` - Guarda datos de tienda
- `saveProducto(data, imagenes?)` - Guarda datos de producto
- `savePaso(paso)` - Actualiza paso actual
- `getData()` - Obtiene cache completo
- `getTienda()` - Obtiene solo datos de tienda
- `getProducto()` - Obtiene solo datos de producto
- `isValid()` - Verifica si el cache no ha expirado (7 días)
- `clear()` - Limpia todo el cache
- `getEmptyData()` - Retorna estructura vacía

---

## 🗄️ Endpoints API

### GET `/onboarding/estado`
**Descripción:** Obtiene el estado actual del onboarding del usuario autenticado

**Headers requeridos:**
```
credentials: 'include' (cookies de sesión)
```

**Responde:**
```json
{
  "onboarding": {
    "usuario_id": 1,
    "tienda_creada": false,
    "productos_creados": 0,
    "onboarding_completado": false,
    "fecha_inicio": "2025-11-09T10:30:00",
    "fecha_completado": null
  }
}
```

---

### POST `/onboarding/completar-todo`
**Descripción:** Endpoint principal que crea tienda, producto e imágenes en transacción atómica

**Headers requeridos:**
```
Content-Type: application/json
credentials: 'include'
```

**Recibe:**
```json
{
  "tienda_data": {
    "nombre": "Speed Games",
    "descripcion": "Tienda de videojuegos retro y modernos",
    "categoria": "tecnologia",
    "telefono": "6012345678",
    "email": "contacto@speedgames.com",
    "whatsapp": "573001234567",
    "instagram": "speedgames",
    "facebook": "speedgames.oficial",
    "direccion_fisica": "Calle 45 #23-10, Bucaramanga",
    "latitud": 7.119349,
    "longitud": -73.122742,
    "hora_apertura": "09:00",
    "hora_cierre": "18:00",
    "dias_activos": ["lunes", "martes", "miercoles", "jueves", "viernes", "sabado"],
    "horarios": "Domingos y festivos cerrado"
  },
  "producto_data": {
    "nombre": "PlayStation 5",
    "descripcion": "Consola de última generación con lector de discos",
    "precio": "2500000",
    "categoria_producto": "tecnologia",
    "envio_gratis": true,
    "stock_disponible": true,
    "cantidad_disponible": 5
  },
  "foto_perfil_base64": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "foto_portada_base64": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
  "imagenes_producto_base64": [
    "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  ]
}
```

**Responde (éxito):**
```json
{
  "mensaje": "Onboarding completado exitosamente",
  "tienda": {
    "tienda_id": 1,
    "slug": "speed-games",
    "nombre": "Speed Games"
  },
  "producto": {
    "producto_id": 1,
    "nombre": "PlayStation 5"
  }
}
```

**Responde (error):**
```json
{
  "error": "Mensaje de error específico",
  "detalles": "Información adicional del error"
}
```

**Códigos de estado:**
- `200`: Éxito, onboarding completado
- `400`: Datos faltantes o inválidos
- `401`: Usuario no autenticado
- `409`: Onboarding ya completado previamente
- `500`: Error interno del servidor (transacción revertida)

---

### POST `/onboarding/completar`
**Descripción:** Marca el onboarding como completado manualmente (sin crear recursos)

**Uso:** Solo para testing o casos especiales

---

### POST `/onboarding/resetear`
**Descripción:** Resetea el estado de onboarding del usuario

**Uso:** Solo para desarrollo/testing

---

## 📊 Resumen de Archivos Clave

### Frontend - Componentes:
- `frontend/src/components/OnboardingWizard.tsx` - **Orquestador principal**
  - Gestiona pasoActual (1-4)
  - Controla flujo entre CreateStoreForm y ProductForm
  - Ejecuta `handleCompletarOnboarding()` en paso 4
  - Muestra SuccessModal al completar
  - Temporizador de redirección (4 segundos)
  
- `frontend/src/components/CreateStoreForm.tsx` - **Formulario de tienda**
  - Validación con Zod schema
  - Auto-guardado con debounce (1s)
  - MapSelector para coordenadas GPS (Leaflet)
  - Preview visual de imágenes cargadas
  - Selector de código país para WhatsApp (8 países)
  - Validación de usuarios de Instagram/Facebook
  
- `frontend/src/components/ProductForm.tsx` - **Formulario de producto**
  - Validación con Zod schema
  - Auto-guardado con debounce (1s)
  - ImageUploader para múltiples imágenes (2-5)
  - Formateo en tiempo real de precio
  - Restauración automática desde cache
  
- `frontend/src/components/ui/SuccessModal.tsx` - **Modal de éxito**
  - Diseño con gradiente verde y animación fadeIn
  - Muestra nombres de tienda y producto creados
  - Mensaje de celebración personalizado
  - Icono de checkmark con círculo blanco

### Frontend - Utilidades:
- `frontend/src/utils/onboardingCache.ts` - **Sistema de cache**
  - Interface `OnboardingCacheData`
  - Métodos: save/get/clear/isValid
  - Validación de expiración (7 días)
  - Key: `pasaje_onboarding_data`
  
- `frontend/src/utils/fileToBase64.ts` - **Procesamiento de imágenes**
  - Compresión automática (max 800px, 70% calidad)
  - Conversión File → Base64
  - Conversión Base64 → File (para restauración)
  - Funciones: `fileToBase64()`, `filesToBase64Array()`, `base64ToFile()`
  
- `frontend/src/utils/formatters.ts` - **Validaciones y formateo**
  - `formatearPrecioInput()` - Formato visual "$1.234.567"
  - `limpiarPrecioFormateado()` - Limpieza "1234567"
  - `validarNumeroWhatsApp()` - Validación 7-12 dígitos
  - `validarUsuarioInstagram()` - Sin '@' ni caracteres especiales
  - `validarUsuarioFacebook()` - Formato válido
  - `generarEnlaceWhatsApp()`, `generarUrlInstagram()`, `generarUrlFacebook()`

### Frontend - Servicios:
- `frontend/src/data/onboardingService.ts` - **Cliente API**
  - `obtenerEstado()` - GET `/onboarding/estado`
  - `completarTodo(payload)` - POST `/onboarding/completar-todo`
  - `estaCompleto()` - Verifica estado booleano
  - Manejo de credenciales de sesión

### Frontend - Hooks:
- `frontend/src/hooks/useOnboarding.ts` - **Hook de estado**
  - Obtiene estado desde API
  - Properties: `tiendaCreada`, `productosCreados`, `estaCompleto`
  - Auto-recarga al cambiar estado
  
- `frontend/src/hooks/useImageUpload.ts` - **Hook de imágenes**
  - Gestión de múltiples imágenes
  - Límite configurable (max 5 para productos)
  - Preview, eliminar, reordenar
  - Compresión automática antes de guardar

### Backend - Controladores:
- `backend/src/controllers/onboarding_controller.py` - **Lógica principal**
  - `completar_onboarding_completo()` - Transacción atómica
  - Decodifica imágenes base64 → archivos
  - Procesa WebP con Pillow
  - Maneja rollback en errores
  
- `backend/src/controllers/store_controller.py` - **Gestión de tiendas**
  - `crear_tienda()` - Crea registro en tabla `tienda`
  - Genera slug único con `generate_slug()`
  - Guarda fotos en `static/tiendas/{slug}/`
  
- `backend/src/controllers/product_controller.py` - **Gestión de productos**
  - `crear_producto()` - Crea registro en tabla `producto`
  - `crear_producto_imagen()` - Múltiples registros en `producto_imagen`
  - Guarda imágenes en `static/productos/{id}/`
  - Primera imagen marcada como `es_principal=True`

### Backend - Rutas:
- `backend/src/routes/onboarding_route.py` - **Endpoints**
  - `GET /onboarding/estado` - Estado del usuario
  - `POST /onboarding/completar-todo` - Endpoint principal
  - `POST /onboarding/completar` - Marcar como completado
  - `POST /onboarding/resetear` - Reset para testing

### Backend - Utilidades:
- `backend/src/utils/image_processor.py` - **Procesamiento de imágenes**
  - Decodificación base64 → bytes
  - Conversión a formato WebP
  - Optimización de tamaño y calidad
  
- `backend/src/utils/slug_generator.py` - **Generación de slugs**
  - `generate_slug()` - Convierte nombre a URL amigable
  - Maneja caracteres especiales y tildes
  - Verifica unicidad en BD

---

## ✅ Beneficios del Sistema

### 1. **Integridad de Datos**
- **No hay datos basura:** Si el usuario abandona a mitad del proceso, no se registra nada en BD
- **Transacción atómica:** Se crea tienda + producto + imágenes juntos o no se crea nada
- **Rollback automático:** Si falla cualquier paso, se revierte toda la transacción
- **Validaciones previas:** Zod schemas validan datos antes de enviar al backend

### 2. **Experiencia de Usuario**
- **Persistencia del progreso:** Cache dura 7 días, puede cerrar y volver después
- **Auto-guardado inteligente:** Debounce de 1s para no saturar localStorage
- **Restauración automática:** Vuelve al paso donde quedó con todos los datos intactos
- **Preview de imágenes:** Ve exactamente qué fotos subió antes de enviar
- **Feedback visual claro:** Modal de éxito con animación y nombres de recursos creados
- **Validación en tiempo real:** Errores mostrados inmediatamente al llenar campos

### 3. **Optimización de Recursos**
- **Compresión de imágenes:** Reducción del 80-90% en tamaño
- **Formato WebP:** Mejor compresión que JPEG sin pérdida visible de calidad
- **Carga diferida:** Solo se suben imágenes al completar todo el proceso
- **Sin llamadas redundantes:** Una sola petición HTTP para crear todo
- **Cache en cliente:** No necesita consultar BD hasta completar

### 4. **Recuperación ante Errores**
- **Datos no se pierden:** Cache persiste aunque falle el submit
- **Reintentos sin fricción:** Usuario puede volver a intentar sin rellenar todo
- **Mensajes de error claros:** Backend indica exactamente qué falló
- **Sin estados inconsistentes:** O todo se crea correctamente o nada se crea

### 5. **Mantenibilidad y Escalabilidad**
- **Código modular:** Separación clara entre componentes, hooks, servicios y utils
- **Type-safety:** TypeScript con interfaces compartidas entre frontend/backend
- **Fácil de testear:** Transacción atómica facilita tests de integración
- **Extensible:** Agregar más pasos solo requiere actualizar `pasoActual`
- **Logs limpios:** Código en producción sin logs de depuración

---

## 🎉 Modal de Éxito Unificado

### Componente: `SuccessModal.tsx`

**Reemplaza:** Las múltiples notificaciones toast individuales que se mostraban al crear tienda y producto.

**Diseño:**
- **Encabezado:** Gradiente verde (green-500 → emerald-600) con icono de checkmark
- **Título:** Texto blanco bold de 2xl
- **Contenido:** Mensaje de celebración en texto gris
- **Detalles:** Sección con fondo gris claro mostrando:
  - 🏪 Nombre de la tienda creada
  - 📦 Nombre del producto creado
- **Animación:** fadeIn de 0.3s ease-out

**Props de la interfaz:**
```typescript
interface SuccessModalProps {
  isOpen: boolean;        // Controla visibilidad
  title: string;          // "¡Felicitaciones!"
  message: string;        // Mensaje personalizado
  storeName?: string;     // Nombre de tienda (opcional)
  productName?: string;   // Nombre de producto (opcional)
  onClose: () => void;    // Callback al cerrar (no usado actualmente)
}
```

**Flujo de uso en OnboardingWizard:**
```typescript
const [mostrarModalExito, setMostrarModalExito] = useState(false);
const [nombreTienda, setNombreTienda] = useState('');
const [nombreProducto, setNombreProducto] = useState('');

// Al crear tienda (paso 2 → 3)
const handleTiendaCreada = () => {
  const cachedData = onboardingCache.getData();
  if (cachedData?.tienda?.data?.nombre) {
    setNombreTienda(cachedData.tienda.data.nombre);
  }
  setPasoActual(3);
};

// Al crear producto (paso 3 → 4)
const handleProductoCreado = () => {
  const cachedData = onboardingCache.getData();
  if (cachedData?.producto?.data?.nombre) {
    setNombreProducto(cachedData.producto.data.nombre);
  }
  setPasoActual(4);
};

// Al completar onboarding exitosamente
const handleCompletarOnboarding = async () => {
  // ... lógica de envío ...
  if (exitoso) {
    setMostrarModalExito(true); // Muestra el modal
  }
};

// Render del modal
<SuccessModal
  isOpen={mostrarModalExito}
  title="¡Felicitaciones!"
  message="Has completado exitosamente el proceso de onboarding"
  storeName={nombreTienda}
  productName={nombreProducto}
  onClose={() => setMostrarModalExito(false)}
/>
```

**CSS necesario (en `index.css`):**
```css
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}
```

**Ventajas sobre toasts múltiples:**
- ✅ **Visual más impactante:** Modal centrado con animación llama más la atención
- ✅ **Información consolidada:** Muestra tienda Y producto en un solo lugar
- ✅ **No se pierde:** Los toasts desaparecen rápido, el modal persiste hasta redirigir
- ✅ **Mejor UX:** Usuario tiene tiempo de leer qué se creó antes de ser redirigido
- ✅ **Celebración del logro:** Diseño tipo "success screen" genera satisfacción

---

## 🔄 Ciclo de Vida Completo del Onboarding

### 1. Registro de Usuario
```
Usuario se registra → Backend crea registro en `usuario` →
Backend crea registro en `onboarding_status` con valores iniciales:
  - tienda_creada: FALSE
  - productos_creados: 0
  - onboarding_completado: FALSE
  - fecha_inicio: NOW()
```

### 2. Primer Acceso
```
Usuario inicia sesión → AuthContext valida sesión →
OnboardingGuard consulta: GET /onboarding/estado →
onboarding_completado = FALSE → Redirecciona a /onboarding
```

### 3. Proceso de Onboarding
```
Paso 1 (Bienvenida):
  - Muestra mensaje de bienvenida
  - Botón "Comenzar" → pasoActual = 2

Paso 2 (Crear Tienda):
  - CreateStoreForm se renderiza
  - Auto-guarda cada campo en localStorage
  - Usuario completa y guarda → pasoActual = 3
  - Guarda nombreTienda en estado

Paso 3 (Crear Producto):
  - ProductForm se renderiza
  - Auto-guarda cada campo en localStorage
  - Usuario completa y guarda → pasoActual = 4
  - Guarda nombreProducto en estado

Paso 4 (Completar):
  - useEffect detecta pasoActual = 4
  - handleCompletarOnboarding() ejecuta
  - onboardingService.completarTodo(payload)
  - Backend: Transacción atómica
  - Si éxito: setMostrarModalExito(true)
  - SuccessModal aparece con animación
  - Temporizador de 4 segundos inicia
```

### 4. Post-Completado
```
SuccessModal visible → Countdown 4...3...2...1 →
onboardingCache.clear() → Limpia localStorage →
onComplete() ejecuta → Redirección a /dashboard →
Usuario ve su tienda y producto publicados
```

### 5. Siguientes Accesos
```
Usuario inicia sesión → AuthContext valida sesión →
OnboardingGuard consulta: GET /onboarding/estado →
onboarding_completado = TRUE → Permite acceso normal →
Usuario va directo a /dashboard o cualquier ruta protegida
```

---

## 🛠️ Comandos de Testing

### Verificar estado de onboarding:
```bash
# En consola del navegador
const cache = JSON.parse(localStorage.getItem('pasaje_onboarding_data'));
console.log(cache);
```

### Limpiar cache manualmente:
```bash
localStorage.removeItem('pasaje_onboarding_data');
```

### Resetear onboarding (requiere backend endpoint):
```bash
curl -X POST http://localhost:5000/onboarding/resetear \
  -H "Content-Type: application/json" \
  --cookie "session=..."
```

### Verificar imágenes guardadas:
```bash
# En backend
ls -la backend/static/tiendas/
ls -la backend/static/productos/
```

---

## 📝 Notas Finales

### Versión del documento:
- **Última actualización:** 9 de noviembre de 2025
- **Versión del código:** develop branch (8 commits adelante)
- **Estado:** Totalmente funcional en desarrollo

### Commits relevantes:
- `dab4eb9` - Reparar errores de sintaxis de limpieza automática de logs
- `21e5750` - Limpiar logs de depuración del código frontend y backend
- `5f7c3be` - Consolidar notificaciones de onboarding en modal de éxito unificado
- `9181e75` - Agregar preview visual para imágenes cargadas en CreateStoreForm
- `76c725d` - Mejorar sistema de cache para onboarding

### Mejoras futuras sugeridas:
- [ ] Agregar paso de verificación de email antes de completar
- [ ] Implementar tour guiado con tooltips en cada campo
- [ ] Permitir agregar múltiples productos en el onboarding
- [ ] Sistema de "Guardar como borrador" explícito con botón
- [ ] Indicador de progreso visual (1/3, 2/3, 3/3)
- [ ] Opción de "saltar onboarding" para usuarios avanzados
- [ ] Analytics de abandono en cada paso
