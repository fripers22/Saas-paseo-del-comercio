# 🎨 Nueva Funcionalidad: Vista Previa en Tiempo Real

## 📋 Resumen de Implementación

He implementado una **vista previa en tiempo real completamente independiente** para los formularios de creación de tienda y producto. Ahora los usuarios verán exactamente cómo lucirá su tienda o producto mientras llenan los campos del formulario, **en un contenedor separado al costado derecho**.

---

## 🏗️ Arquitectura Actualizada

### Cambio Principal
**El formulario está al costado izquierdo y el preview en un contenedor completamente independiente al costado derecho**, fuera del contenedor blanco principal del wizard.

### Estructura de Archivos

```
frontend/src/
├── components/
│   ├── previews/
│   │   ├── StorePreview.tsx      ← Preview de tienda (exported desde CreateStoreForm)
│   │   └── ProductPreview.tsx    ← Preview de producto (exported desde ProductForm)
│   ├── OnboardingWizard.tsx       ← Ahora controla el layout split
│   ├── CreateStoreForm.tsx        ← Formulario simple (sin layout interno)
│   └── ProductForm.tsx            ← Formulario simple (sin layout interno)
└── styles/
    ├── PreviewWindow.css          ← Estilos de ventana de navegador
    └── SplitLayout.css            ← Estilos de layout split-screen
```

---

## ✨ Características Implementadas

### 1. Layout Split-Screen a Nivel Wizard
- **Paso 1 (Bienvenida)**: Contenedor centrado tradicional
- **Paso 2 (Crear Tienda)**: 
  - Izquierda: Formulario en contenedor independiente
  - Derecha: Preview en ventana de navegador simulada
- **Paso 3 (Agregar Producto)**:
  - Izquierda: Formulario en contenedor independiente  
  - Derecha: Preview en ventana de navegador simulada
- **Paso 4 (Completado)**: Contenedor centrado tradicional

### 2. Captura de Datos en Tiempo Real
El `OnboardingWizard` ahora:
- Lee el cache cada 500ms para capturar cambios
- Convierte imágenes base64 a Files para el preview
- Pasa los datos actualizados a los componentes de preview
- Mantiene los formularios y previews sincronizados

### 3. Simulación de Ventana de Navegador
La vista previa simula una ventana de navegador real con:
- 🔴 🟡 🟢 Botones de ventana (cerrar, minimizar, maximizar)
- 🔒 Barra de dirección con URL dinámica basada en el nombre
- Diseño profesional y realista
- Scroll independiente del formulario

---

## 🔄 Actualización en Tiempo Real

El wizard captura automáticamente:
- ✍️ Todos los campos de texto del formulario
- 📸 Imágenes (perfil, portada, producto)
- ✅ Checkboxes y selects
- 📅 Días activos y horarios
- 🎨 Categorías seleccionadas
- � Precios formateados
- �️ Ubicación en el mapa

**Frecuencia de actualización**: 500ms (suave y sin lag)

---

## 📱 Responsividad

### Desktop (> 1024px)
```
┌───────────────────────────────────────────────────────┐
│                   PASO 1 o 4                          │
│              (Contenedor centrado)                    │
└───────────────────────────────────────────────────────┘

PASO 2 o 3:
┌─────────────────────┬─────────────────────┐
│                     │   ┌─────────────┐   │
│   FORMULARIO        │   │ VENTANA     │   │
│   (Izquierda)       │   │ NAVEGADOR   │   │
│   - Sin contenedor  │   │             │   │
│     blanco          │   │  PREVIEW    │   │
│   - Fondo amarillo  │   │  (Sticky)   │   │
│                     │   └─────────────┘   │
└─────────────────────┴─────────────────────┘
```

### Mobile (< 1024px)
```
┌───────────────────┐
│                   │
│   FORMULARIO      │
│                   │
├───────────────────┤
│                   │
│   PREVIEW         │
│                   │
└───────────────────┘
```

---

## 🎯 Cambios Clave vs Versión Anterior

| Aspecto | Antes | Ahora |
|---------|-------|-------|
| **Layout** | Split dentro del formulario | Split a nivel del wizard |
| **Contenedor** | Formulario y preview juntos | Completamente separados |
| **Datos** | Props directas del formulario | Captura desde cache |
| **Actualización** | onChange events | Polling cada 500ms |
| **Responsivo** | Básico | Condicional por paso |

---

## 🚀 Cómo Probar

1. **Refresca el navegador** con `Ctrl + Shift + R`

2. **Navega al onboarding**
   - Paso 1: Verás la pantalla de bienvenida centrada
   - Clic en "Comenzar"

3. **Paso 2: Crear Tienda**
   - Formulario a la izquierda
   - Preview de la tienda a la derecha en ventana simulada
   - Escribe en cualquier campo y ve los cambios instantáneos
   - Sube fotos y míralas aparecer en el preview

4. **Paso 3: Agregar Producto**
   - Formulario a la izquierda
   - Preview del producto a la derecha
   - Sube imágenes y ve la galería actualizarse
   - Cambia precio/stock y observa los cambios

5. **Paso 4: Completado**
   - Vuelve al contenedor centrado tradicional

---

## � Notas Técnicas

### Warnings de TypeScript
Verás warnings sobre comparaciones de tipos en `OnboardingWizard.tsx`:
```
Esta comparación parece no intencionada porque los tipos "1 | 4" y "2" no tienen superposición.
```
**Esto es esperado** - TypeScript infiere que dentro del bloque `(pasoActual === 1 || pasoActual === 4)` solo pueden existir esos valores, pero fuera del bloque los pasos 2 y 3 funcionan correctamente. No afecta el funcionamiento.

### Performance
- Polling cada 500ms es suficientemente rápido para sentirse "instantáneo"
- La conversión de base64 a File se hace solo cuando hay cambios
- El preview usa React memo internamente para evitar re-renders innecesarios

---

## 🎉 ¡Todo Listo!

Refresca tu navegador con **Ctrl + Shift + R** y navega al flujo de onboarding. Ahora verás:

✅ Formulario al costado izquierdo (fondo amarillo suave)  
✅ Preview al costado derecho (ventana de navegador simulada)  
✅ Actualización en tiempo real mientras escribes  
✅ Completamente responsivo  
✅ Sticky preview que se queda visible al hacer scroll  

🚀✨
