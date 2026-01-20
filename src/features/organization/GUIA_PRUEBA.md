# Guía Rápida de Prueba - Vista de Organización

## 🚀 Cómo Probar la Vista

### 1. **Inicia el servidor de desarrollo**

```bash
npm run dev
```

El servidor estará disponible en `http://localhost:3000`

### 2. **Accede a las siguientes URLs**

#### Organización 1: Paseo del Comercio
```
http://localhost:3000/organizacion/paseo-del-comercio
```

**Datos:**
- **Nombre**: Paseo del Comercio
- **Tiendas**: 12 (4 páginas de 3x3)
- **Redes Sociales**: Facebook, Instagram, WhatsApp

#### Organización 2: Centro Comercial Norte
```
http://localhost:3000/organizacion/centro-comercial-norte
```

**Datos:**
- **Nombre**: Centro Comercial Norte
- **Tiendas**: 3 (1 página completa)
- **Redes Sociales**: Facebook, Instagram

### 3. **Estructura de la Página**

La vista está dividida en 6 secciones principales:

```
┌─────────────────────────────────────┐
│         HEADER GLOBAL               │  (Header existente del sistema)
├─────────────────────────────────────┤
│                                     │
│      BANNER CON NOMBRE              │  (300px alto en desktop)
│                                     │
│           ⭕ LOGO                   │  (140px diámetro, superpuesto)
├─────────────────────────────────────┤
│  DESCRIPCIÓN       │  REDES SOCIALES │  (50% / 50% en desktop)
├─────────────────────────────────────┤
│                                     │
│    TIENDA 1  │  TIENDA 2  │ TIENDA 3 │
│              │           │          │
│    TIENDA 4  │  TIENDA 5  │ TIENDA 6 │
│              │           │          │
│    TIENDA 7  │  TIENDA 8  │ TIENDA 9 │
│                                     │
├─────────────────────────────────────┤
│  ‹    Página 1/4    ›   [1][2][3][4]│  (Paginación)
└─────────────────────────────────────┘
```

## 🎨 Elementos Visuales

### Banner
- **Altura desktop**: 300px
- **Altura mobile**: 250px
- **Contenido**: Imagen de fondo + overlay + nombre en recuadro blanco
- **Responsivo**: Sí

### Logo
- **Tamaño desktop**: 140x140px
- **Tamaño mobile**: 110x110px
- **Forma**: Circular
- **Posición**: Superpuesto sobre el banner (margen -50px)
- **Borde**: Blanco 4px

### Descripción y Redes Sociales
- **Desktop**: 2 columnas (50% / 50%)
- **Tablet**: Se apila
- **Mobile**: Se apila en 1 columna
- **Redes**: 3 cajas en una fila

### Cuadrícula de Tiendas
- **Desktop**: 3 columnas (3x3)
- **Tablet**: 2 columnas
- **Mobile**: 1 columna
- **Paginación**: 9 tiendas por página (3x3)

### Tarjeta de Tienda
- **Contenido**:
  - Imagen de fachada (proporción 5:6)
  - Banner morado con nombre (arriba-izquierda)
  - Logo circular (abajo-derecha)
  - Categoría en overlay (visible al hover)
- **Efectos**: Scale en hover, overlay de categoría

### Paginación
- **Controles**: Botón anterior, número de página, botón siguiente
- **Formato**: "Página 1 / 4"
- **Puntos**: Mostrados si hay 10 o menos páginas
- **Estado**: Botones deshabilitados en primera/última página

## 📊 Datos de Prueba

### Organización: Paseo del Comercio

**Tiendas (12 total, 3 páginas):**

**Página 1:**
1. Apple - Electrónica
2. Nike Store - Deportes
3. Starbucks - Alimentos

**Página 2:**
4. Samsung - Electrónica
5. Adidas - Deportes
6. McDonald's - Alimentos

**Página 3:**
7. Sony - Electrónica
8. Puma - Deportes
9. Subway - Alimentos

**Página 4:**
10. LG Electronics - Electrónica
11. Reebok - Deportes
12. Domino's - Alimentos

**Redes Sociales:**
- 🔵 Facebook: https://facebook.com/paseodel-comercio
- 📷 Instagram: https://instagram.com/paseodel-comercio
- 💬 WhatsApp: https://wa.me/+573001234567

### Organización: Centro Comercial Norte

**Tiendas (3 total, 1 página):**
1. Zara - Moda
2. H&M - Moda
3. GameStop - Entretenimiento

**Redes Sociales:**
- 🔵 Facebook: https://facebook.com/ccnorte
- 📷 Instagram: https://instagram.com/ccnorte

## 🧪 Casos de Prueba

### ✅ Caso 1: Cargar organización existente
**URL**: `http://localhost:3000/organizacion/paseo-del-comercio`
**Esperado**: 
- Banner carga correctamente
- Logo aparece superpuesto
- Descripción visible
- 9 tiendas en cuadrícula 3x3
- Paginación habilitada

### ✅ Caso 2: Navegar paginación
**Acción**: Hacer clic en botón siguiente
**Esperado**:
- Página cambia a 2
- Se muestran las siguiente 9 tiendas
- Página se scrollea al top

### ✅ Caso 3: Ir a página específica
**Acción**: Hacer clic en punto de página (ej: "3")
**Esperado**:
- Página cambia a 3
- Se muestran tiendas de esa página
- Punto activo se resalta en morado

### ✅ Caso 4: Responsividad mobile
**Acción**: Abrir en móvil (< 480px)
**Esperado**:
- Banner escala a 250px
- Logo escala a 110px
- Grid se convierte a 1 columna
- Paginación sigue funcional

### ✅ Caso 5: Click en red social
**Acción**: Hacer clic en caja de red social
**Esperado**:
- Se abre en nueva pestaña
- URL correcta de la red social

### ✅ Caso 6: Hover en tarjeta de tienda
**Acción**: Pasar mouse sobre tarjeta de tienda
**Esperado**:
- Tarjeta se eleva (scale)
- Categoría aparece en overlay oscuro
- Imagen se amplía ligeramente

## 🔧 Troubleshooting

### Las imágenes no cargan
✅ **Solución**: Las imágenes de prueba son placeholders. En producción, reemplazar con URLs reales en `useOrganizationViewModel.js`

### Los estilos se ven extraños
✅ **Solución**: Los estilos usan styled-jsx. Asegúrate de estar usando Next.js 10+

### La página no carga
✅ **Solución**: Verifica que el servidor esté corriendo con `npm run dev`

### Las redes sociales no abren
✅ **Solución**: Son URLs de ejemplo. Reemplazar en `MOCK_ORGANIZATIONS` con URLs reales

## 📱 Dispositivos de Prueba Recomendados

- **Desktop**: 1920x1080 (ver grid 3x3 completo)
- **Tablet**: 768x1024 (ver grid 2x columnas)
- **Mobile**: 375x812 (ver grid 1 columna)

## 🎯 Función onStoreClick

Actualmente, el click en una tienda solo hace `console.log()`. Para implementar navegación:

```javascript
// En OrganizationPage.jsx
const handleStoreClick = (store) => {
  // Descomentar cuando esté lista la página de tienda:
  // router.push(`/tienda/${store.id}`);
};
```

## 📝 Notas Finales

- ✅ Vista completamente funcional con datos mockeados
- ✅ Responsive en todos los dispositivos
- ✅ Paginación funcionando
- ✅ Efectos y hover implementados
- ✅ Estados de carga y error manejados
- ⏳ Listo para conectar con backend cuando sea necesario
