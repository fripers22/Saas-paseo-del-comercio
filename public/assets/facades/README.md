# 🏪 Imágenes de Fachadas de Tiendas

Esta carpeta contiene las imágenes de fachadas que se mostrarán en las páginas individuales de tiendas según su categoría.

## 📋 Lista de archivos necesarios

Coloca las siguientes imágenes en esta carpeta con los nombres exactos:

### Categorías Principales:

1. **`fachada-tecnologia.avif`** - Fachada para tiendas de Tecnología 💻
   - Sugerencia: Fachada moderna con pantallas digitales, vitrinas LED

2. **`fachada-comidas.avif`** - Fachada para restaurantes y alimentos 🍔
   - Sugerencia: Fachada acogedora tipo restaurante, con letrero luminoso

3. **`fachada-moda.avif`** - Fachada para tiendas de Moda y Ropa 👔
   - Sugerencia: Fachada elegante de boutique, maniquíes en vitrinas

4. **`fachada-hogar.avif`** - Fachada para tiendas de Hogar y Muebles 🏠
   - Sugerencia: Fachada con vitrinas grandes mostrando muebles

5. **`fachada-salud.avif`** - Fachada para tiendas de Salud 💊
   - Sugerencia: Fachada tipo farmacia o centro de salud

6. **`fachada-servicios.avif`** - Fachada para Servicios Profesionales 🔧
   - Sugerencia: Fachada profesional tipo oficina o taller

7. **`fachada-automotriz.avif`** - Fachada para tiendas Automotrices 🚗
   - Sugerencia: Fachada de concesionario o taller mecánico

8. **`fachada-juguetes.avif`** - Fachada para tiendas de Juguetes 🧸
   - Sugerencia: Fachada colorida y divertida, vitrinas con juguetes

9. **`fachada-belleza.avif`** - Fachada para tiendas de Belleza 💄
   - Sugerencia: Fachada elegante de salón de belleza o cosmética

10. **`fachada-deportes.avif`** - Fachada para tiendas de Deportes ⚽
    - Sugerencia: Fachada deportiva, vitrinas con equipamiento

11. **`fachada-profesional.avif`** - Fachada para Belleza Profesional 💅
    - Sugerencia: Fachada de salón profesional, spa o centro estético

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

## 🔄 Fallback

Si no existe una imagen para una categoría específica, el sistema usará automáticamente:
`fachada-tecnologia.avif` como imagen predeterminada.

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
