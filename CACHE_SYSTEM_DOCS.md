# Sistema de Cache para Onboarding

## 🎯 Problema Resuelto

Cuando un usuario comenzaba el proceso de onboarding pero no lo completaba, quedaban **datos basura en la base de datos**:
- Tiendas creadas sin productos
- Registros de onboarding incompletos
- Necesidad de limpiar datos manualmente

## ✅ Solución Implementada

### Arquitectura del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    FLUJO ANTERIOR (❌)                       │
├─────────────────────────────────────────────────────────────┤
│ Paso 1: Bienvenida                                          │
│ Paso 2: CreateStoreForm → API → DB (TIENDA GUARDADA)       │
│ Paso 3: ProductForm → API → DB (PRODUCTO GUARDADO)         │
│ Paso 4: Completar                                           │
│                                                             │
│ ⚠️ Si el usuario abandona en Paso 3, queda tienda sin      │
│    producto en la base de datos                            │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    FLUJO NUEVO (✅)                          │
├─────────────────────────────────────────────────────────────┤
│ Paso 1: Bienvenida                                          │
│ Paso 2: CreateStoreForm → localStorage (CACHE)             │
│ Paso 3: ProductForm → localStorage (CACHE)                 │
│ Paso 4: OnboardingWizard → API → DB (TODO O NADA)         │
│                                                             │
│ ✅ Si el usuario abandona, NO hay datos en DB              │
│ ✅ Si el usuario vuelve, restaura desde cache              │
│ ✅ Solo se guarda en DB cuando completa TODO                │
└─────────────────────────────────────────────────────────────┘
```

### Componentes Creados

#### 1. `frontend/src/utils/fileToBase64.ts`
Utilidades para convertir archivos (imágenes) a/desde base64:
```typescript
- fileToBase64(file: File): Promise<string>
- base64ToFile(base64: string, filename: string): File
- filesToBase64Array(files: File[]): Promise<string[]>
- base64ArrayToFiles(base64Array: string[], prefix: string): File[]
```

**¿Por qué base64?** LocalStorage solo almacena strings, no objetos File.

#### 2. `frontend/src/utils/onboardingCache.ts`
Sistema de cache en localStorage:
```typescript
- saveTienda(data, fotoPerfil?, fotoPortada?): void
- saveProducto(data, imagenes?): void
- getData(): CachedOnboardingData | null
- clear(): void
- isValid(): boolean  // Expira a los 7 días
```

**Estructura del cache:**
```json
{
  "tienda": {
    "data": { /* datos del formulario */ },
    "fotoPerfil": "data:image/jpeg;base64,...",
    "fotoPortada": "data:image/jpeg;base64,..."
  },
  "producto": {
    "data": { /* datos del formulario */ },
    "imagenes": ["data:image/jpeg;base64,..."]
  },
  "pasoActual": 3,
  "timestamp": 1234567890
}
```

#### 3. Backend: `completar_onboarding_completo()`
Función en `backend/src/controllers/onboarding_controller.py`:

**Responsabilidades:**
1. Convierte base64 → FileStorage
2. Crea tienda con `crear_tienda()`
3. Crea producto con `crear_producto()`
4. Marca onboarding completo
5. **TODO EN UNA TRANSACCIÓN** (rollback si falla)

```python
def completar_onboarding_completo(
    usuario_id: int,
    tienda_data: dict,
    producto_data: dict,
    foto_perfil_base64: str = None,
    foto_portada_base64: str = None,
    imagenes_producto_base64: list = None
):
    # Transacción atómica
    db.session.begin_nested()
    try:
        # 1. Convertir base64 → FileStorage
        # 2. Crear tienda
        # 3. Crear producto
        # 4. Marcar onboarding completo
        db.session.commit()
    except:
        db.session.rollback()
```

#### 4. API Endpoint: `/onboarding/completar-todo`
En `backend/src/routes/onboarding_route.py`:
```python
@onboarding_bp.route("/completar-todo", methods=["POST"])
@login_required
def completar_todo():
    # Recibe datos completos desde frontend
    # Llama a completar_onboarding_completo()
    # Retorna tienda + producto creados
```

#### 5. Frontend Service: `onboardingService.completarTodo()`
En `frontend/src/data/onboardingService.ts`:
```typescript
async completarTodo(data: {
  tienda: any;
  producto: any;
  foto_perfil_base64?: string;
  foto_portada_base64?: string;
  imagenes_producto_base64?: string[];
}): Promise<{ tienda: any; producto: any }>
```

### Modificaciones a Componentes Existentes

#### `CreateStoreForm.tsx`
**Antes:**
```typescript
onSubmit() {
  await storeService.crear(data, images)  // ❌ Guarda en DB
  onSuccess()
}
```

**Después:**
```typescript
useEffect(() => {
  // Restaurar desde cache al montar
  const cached = onboardingCache.getData()
  if (cached?.tienda) reset(cached.tienda.data)
}, [])

onSubmit() {
  onboardingCache.saveTienda(data, fotoPerfil, fotoPortada)  // ✅ Guarda en cache
  onSuccess()
}
```

#### `ProductForm.tsx`
**Antes:**
```typescript
onSubmit() {
  await productService.crear(data, imagenes)  // ❌ Guarda en DB
  onSuccess()
}
```

**Después:**
```typescript
useEffect(() => {
  // Restaurar desde cache al montar
  const cached = onboardingCache.getData()
  if (cached?.producto) reset(cached.producto.data)
}, [])

onSubmit() {
  onboardingCache.saveProducto(data, imagenes)  // ✅ Guarda en cache
  onSuccess(0)  // producto_id = 0 (aún no existe en DB)
}
```

#### `OnboardingWizard.tsx`
**Nueva lógica:**
```typescript
useEffect(() => {
  // Al llegar al Paso 4, enviar TODO al backend
  if (pasoActual === 4 && !estaCompleto) {
    const cached = onboardingCache.getData()
    
    await onboardingService.completarTodo({
      tienda: cached.tienda.data,
      producto: cached.producto.data,
      foto_perfil_base64: cached.tienda.fotoPerfil,
      foto_portada_base64: cached.tienda.fotoPortada,
      imagenes_producto_base64: cached.producto.imagenes
    })
    
    onboardingCache.clear()  // ✅ Limpiar cache después de éxito
  }
}, [pasoActual])
```

## 🔄 Flujo Completo

### Escenario 1: Usuario Completa Onboarding
```
1. Usuario llena CreateStoreForm
   → Datos guardados en localStorage

2. Usuario llena ProductForm
   → Datos guardados en localStorage
   
3. Usuario llega a Paso 4
   → OnboardingWizard lee cache
   → Llama a API /completar-todo
   → Backend crea tienda + producto en transacción
   → Cache se limpia
   → ✅ Usuario redirigido al dashboard
```

### Escenario 2: Usuario Abandona en Paso 3
```
1. Usuario llena CreateStoreForm
   → Datos guardados en localStorage

2. Usuario cierra navegador ❌
   
3. Usuario regresa días después
   → OnboardingWizard detecta cache
   → Restaura Paso 2 (tienda guardada)
   → Usuario puede continuar donde lo dejó
   → ✅ NO HAY DATOS BASURA EN DB
```

### Escenario 3: Error Durante Creación
```
1. Usuario completa ambos formularios
2. OnboardingWizard envía datos al backend
3. Backend falla al crear producto
   → db.session.rollback() ❌
   → NO se crea tienda ni producto
   → Cache NO se limpia
   
4. Usuario ve mensaje de error
   → Puede intentar nuevamente
   → Datos siguen en cache
```

## 🔒 Consideraciones de Seguridad

### Tamaño del Cache
- LocalStorage tiene límite de ~5-10MB por dominio
- Con imágenes base64, esto equivale a ~3-7 imágenes típicas
- Sistema de validación: máximo 1 foto perfil + 1 portada + 5 productos

### Expiración
- Cache expira después de 7 días
- `isValid()` verifica timestamp
- Si expiró, se ignora y se limpia

### Privacidad
- Datos solo en navegador del usuario
- No se exponen a otros usuarios
- Se limpian al completar onboarding
- Se limpian al cerrar sesión (opcional)

## 🧪 Testing

### Casos de Prueba

#### ✅ Test 1: Cache y Restauración
```
1. Crear tienda
2. Cerrar navegador
3. Abrir navegador
4. Verificar: formulario tiene datos
```

#### ✅ Test 2: No DB hasta Completar
```
1. Crear tienda
2. Cerrar navegador
3. Verificar en phpMyAdmin: NO hay tienda en DB
```

#### ✅ Test 3: Transacción Atómica
```
1. Completar onboarding
2. Simular error en crear_producto
3. Verificar: NO se creó tienda (rollback)
```

#### ✅ Test 4: Limpieza de Cache
```
1. Completar onboarding exitosamente
2. Verificar: localStorage está vacío
```

#### ✅ Test 5: Expiración
```
1. Modificar timestamp a 8 días atrás
2. Recargar página
3. Verificar: cache ignorado, formulario vacío
```

## 🚀 Beneficios

1. **Sin Datos Basura**: DB solo tiene registros completos
2. **Mejor UX**: Usuario puede continuar donde lo dejó
3. **Atomicidad**: Tienda + Producto se crean juntos o no se crean
4. **Persistencia**: Sobrevive recargas de página y cierre de navegador
5. **Rollback Automático**: Si algo falla, nada se guarda

## 📝 Notas Técnicas

### Base64 vs Blob URLs
**Elegimos base64** porque:
- ✅ Se serializa fácilmente a JSON
- ✅ Persiste en localStorage
- ✅ No necesita gestión de memoria
- ❌ Mayor tamaño (~33% más grande)

**Blob URLs no funcionarían** porque:
- ❌ Se invalidan al recargar página
- ❌ No se pueden serializar
- ❌ Necesitan gestión manual

### LocalStorage vs SessionStorage
**Elegimos localStorage** porque:
- ✅ Persiste entre tabs
- ✅ Persiste al cerrar navegador
- ✅ Permite retomar onboarding días después

**SessionStorage no funcionaría** porque:
- ❌ Se pierde al cerrar tab
- ❌ No persiste al cerrar navegador

## 🔮 Mejoras Futuras (Opcional)

1. **Compresión de Imágenes**: Reducir tamaño base64 antes de guardar
2. **IndexedDB**: Migrar a IndexedDB para mayor capacidad (sin límite de 5-10MB)
3. **Sync Multi-dispositivo**: Guardar cache en backend asociado al usuario
4. **Progress Bar**: Mostrar porcentaje de completitud del onboarding
5. **Auto-save**: Guardar automáticamente cada X segundos

## 📚 Archivos Modificados/Creados

### Nuevos Archivos
- `frontend/src/utils/fileToBase64.ts` ✨
- `frontend/src/utils/onboardingCache.ts` ✨
- `CACHE_SYSTEM_DOCS.md` ✨

### Archivos Modificados
- `backend/src/controllers/onboarding_controller.py`
  - Agregado: `base64_to_file()`
  - Agregado: `completar_onboarding_completo()`
  
- `backend/src/controllers/store_controller.py`
  - Modificado: `crear_tienda()` acepta `usuario_id`
  
- `backend/src/controllers/product_controller.py`
  - Modificado: `crear_producto()` acepta `tienda_id`
  
- `backend/src/routes/onboarding_route.py`
  - Agregado: endpoint `/completar-todo`
  
- `frontend/src/data/onboardingService.ts`
  - Agregado: `completarTodo()`
  
- `frontend/src/components/CreateStoreForm.tsx`
  - Agregado: restauración desde cache
  - Modificado: guardar en cache en lugar de DB
  
- `frontend/src/components/ProductForm.tsx`
  - Agregado: restauración desde cache
  - Modificado: guardar en cache en lugar de DB
  
- `frontend/src/components/OnboardingWizard.tsx`
  - Agregado: detección de cache al iniciar
  - Modificado: envío atómico al completar paso 4
  - Agregado: limpieza de cache después de éxito

---

**Implementado por:** GitHub Copilot  
**Fecha:** 2024  
**Estado:** ✅ Completo y funcional
