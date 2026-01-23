# 🏪 Imágenes de Fachadas de Tiendas

Esta carpeta contiene la imagen de fachada que se mostrará en las páginas individuales de todas las tiendas.

## 📋 Archivo actual

**`fachada_tienda.png`** - Fachada general predeterminada para todas las tiendas 🏪
   - Esta imagen se usa para todas las categorías de tiendas
   - No hay diferenciación por categoría

## 📐 Especificaciones técnicas

- **Formato recomendado:** AVIF (mejor compresión y calidad)
- **Dimensiones recomendadas:** 1200x800px o superior
- **Relación de aspecto:** 3:2 o 16:9
- **Peso máximo:** 200KB por imagen
- **Orientación:** Horizontal (landscape)

## 🎨 Consideraciones de diseño

- Las fachadas deben tener un aspecto realista de tienda física
- Preferir imágenes que muestren vitrinas con productos visibles
- Evitar fachadas muy oscuras o con poca iluminación
- Las imágenes se mostrarán con una grilla de productos superpuesta
- Considerar que habrá un banner con el nombre de la tienda en la parte superior

## 🔄 Uso

Todas las tiendas utilizan la misma imagen `fachada_tienda.png` independientemente de su categoría.

## 💡 Fuentes sugeridas para imágenes

- **Unsplash:** https://unsplash.com/s/photos/storefront
- **Pexels:** https://www.pexels.com/search/shop-facade/
- **Pixabay:** https://pixabay.com/es/images/search/tienda/

## 🔧 Cómo convertir imágenes a AVIF

### Opción 1: Usando Squoosh (Online)
1. Visitar: https://squoosh.app/
2. Subir tu imagen
3. Seleccionar formato AVIF
4. Ajustar calidad (recomendado: 75-85)
5. Descargar

### Opción 2: Usando Sharp (Node.js)
```bash
npm install -g sharp-cli
sharp input.jpg -o output.avif --avif
```

### Opción 3: Usar JPG/PNG directamente
También puedes usar `.jpg` o `.png` cambiando las extensiones en el código, aunque AVIF ofrece mejor rendimiento.

---

**Última actualización:** Diciembre 2025
