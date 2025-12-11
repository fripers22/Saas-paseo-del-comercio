# Guía de Optimización de Imágenes con next/image

Esta guía muestra cómo migrar gradualmente las imágenes del proyecto a `next/image` para obtener mejor rendimiento sin afectar la calidad visual.

## 🎯 Componente OptimizedImage

Ya está creado en `components/OptimizedImage.jsx` y listo para usar.

## 📋 Prioridad de Migración

### **Prioridad 1: Above-the-Fold (Crítico para LCP)**

#### 1. HomePage - Fachada e Interior
```jsx
// src/features/home/view/components/FacadeFullScreenHome/FacadeFullScreen.jsx

// ANTES
<img 
  src={isMobile ? mobileImage : desktopImage}
  alt="Fachada del comercio"
  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
/>

// DESPUÉS
import Image from 'next/image';

<Image 
  src={isMobile ? mobileImage : desktopImage}
  fill  // Llena el contenedor padre
  alt="Fachada del comercio"
  style={{ objectFit: 'cover' }}
  priority={true}  // Carga inmediatamente (LCP)
  quality={95}     // Alta calidad para hero image
  sizes="100vw"
/>
```

#### 2. CategoryPage - Header Background
```jsx
// src/features/category/view/components/CategoryHeader/CategoryHeader.jsx

// ANTES
<div 
  className="category-header"
  style={{ backgroundImage: `url(${categoryBackgroundImage})` }}
>

// DESPUÉS
import Image from 'next/image';

<div className="category-header" style={{ position: 'relative' }}>
  <Image 
    src={categoryBackgroundImage}
    fill
    alt={`Background de ${categoryName}`}
    priority
    style={{ objectFit: 'cover', zIndex: -1 }}
    quality={85}
    sizes="100vw"
  />
  {/* Contenido por encima */}
</div>
```

### **Prioridad 2: Productos e Imágenes de Catálogo**

#### 3. ProductCard - Imágenes de Productos
```jsx
// src/features/category/view/components/ProductCard/ProductCard.jsx

// ANTES
<img 
  src={product.image}
  alt={product.name}
  className="product-image"
/>

// DESPUÉS
import Image from 'next/image';

<div style={{ position: 'relative', width: '100%', height: '200px' }}>
  <Image 
    src={product.image}
    fill
    alt={product.name}
    className="product-image"
    loading="lazy"
    quality={80}
    sizes="(max-width: 768px) 50vw, 25vw"
  />
</div>
```

#### 4. StoreCard - Logos de Tiendas
```jsx
// src/features/category/view/components/StoreCard/StoreCard.jsx

// ANTES
<img 
  src={store.logo}
  alt={store.name}
  className="store-logo"
/>

// DESPUÉS
import Image from 'next/image';

<div style={{ position: 'relative', width: '120px', height: '120px' }}>
  <Image 
    src={store.logo}
    fill
    alt={store.name}
    className="store-logo"
    loading="lazy"
    quality={85}
    sizes="120px"
  />
</div>
```

### **Prioridad 3: PlazaCards (Home)**

#### 5. PlazaCard - Iconos de Categorías
```jsx
// src/features/home/view/components/PlazaCard/PlazaCard.jsx

// ANTES
<img 
  src={plaza.icon}
  alt={plaza.title}
  className="plaza-icon"
/>

// DESPUÉS
import OptimizedImage from '@/components/OptimizedImage';

<OptimizedImage 
  src={plaza.icon}
  width={80}
  height={80}
  alt={plaza.title}
  className="plaza-icon"
  quality={90}
/>
```

### **Prioridad 4: Imágenes de Fondo Decorativas**

#### 6. StorePage - Fondo de Categoría
```jsx
// src/features/store/view/pages/StorePage.jsx

// ANTES
<div 
  className="store-background"
  style={{ backgroundImage: `url(${CATEGORY_BACKGROUNDS[categoryType]})` }}
>

// DESPUÉS
import Image from 'next/image';

<div className="store-background" style={{ position: 'relative' }}>
  <Image 
    src={CATEGORY_BACKGROUNDS[categoryType]}
    fill
    alt="Background de tienda"
    style={{ objectFit: 'cover', zIndex: -1, opacity: 0.3 }}
    loading="lazy"
    quality={75}
    sizes="100vw"
  />
</div>
```

## 🎨 Patrones de Implementación

### **Patrón 1: Imagen con Dimensiones Fijas**
```jsx
<Image 
  src="/path/to/image.avif"
  width={400}
  height={300}
  alt="Descripción"
  loading="lazy"
  quality={85}
/>
```

### **Patrón 2: Imagen que Llena el Contenedor**
```jsx
<div style={{ position: 'relative', width: '100%', height: '300px' }}>
  <Image 
    src="/path/to/image.avif"
    fill
    alt="Descripción"
    style={{ objectFit: 'cover' }}
    loading="lazy"
    quality={85}
    sizes="100vw"
  />
</div>
```

### **Patrón 3: Background Image**
```jsx
<div style={{ position: 'relative', width: '100%', height: '100vh' }}>
  <Image 
    src="/path/to/image.avif"
    fill
    alt=""  // Vacío si es decorativo
    style={{ objectFit: 'cover', zIndex: -1 }}
    priority={isAboveFold}
    quality={80}
    sizes="100vw"
  />
  {/* Contenido encima */}
  <div style={{ position: 'relative', zIndex: 1 }}>
    Contenido
  </div>
</div>
```

### **Patrón 4: Imagen Responsive**
```jsx
<Image 
  src="/path/to/image.avif"
  width={800}
  height={600}
  alt="Descripción"
  style={{ width: '100%', height: 'auto' }}
  loading="lazy"
  quality={85}
  sizes="(max-width: 768px) 100vw, 50vw"
/>
```

## 📐 Sizes Attribute

El atributo `sizes` ayuda al navegador a elegir el tamaño correcto de imagen:

```jsx
sizes="
  (max-width: 640px) 100vw,   // Mobile: ancho completo
  (max-width: 1024px) 50vw,   // Tablet: mitad del viewport
  33vw                        // Desktop: un tercio
"
```

## ⚙️ Configuración en next.config.js

Ya está configurado:
```javascript
images: {
  formats: ['image/avif', 'image/webp'],
  deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
  remotePatterns: [
    {
      protocol: 'https',
      hostname: 'images.unsplash.com',
    },
  ],
}
```

## 🎯 Checklist de Migración

- [ ] HomePage - Fachada e interior (priority=true)
- [ ] CategoryPage - Headers de categorías (priority=true)
- [ ] ProductCard - Imágenes de productos
- [ ] StoreCard - Logos de tiendas
- [ ] PlazaCard - Iconos de categorías
- [ ] StorePage - Fondos decorativos
- [ ] StoreStand - Imagen de stand
- [ ] ProductModal - Imagen grande de producto

## 📊 Beneficios Esperados

| Imagen | Antes | Después | Ahorro |
|--------|-------|---------|--------|
| Fachada desktop (1920x1080) | 450 KB | 120 KB | **73%** |
| Product card (400x300) | 85 KB | 25 KB | **71%** |
| Store logo (120x120) | 15 KB | 5 KB | **67%** |

**Total en HomePage:** ~2.5 MB → ~750 KB (**70% menos**)

## 🚀 Pasos Siguientes

1. **Migrar HomePage primero**: Mayor impacto en LCP
2. **Probar en Lighthouse**: Verificar mejora en puntuación
3. **Migrar ProductCards**: Mejorar catálogos
4. **Optimizar logos**: Reducir peso en listados

---

**Nota**: Todas las imágenes seguirán viéndose idénticas, pero cargarán mucho más rápido.
