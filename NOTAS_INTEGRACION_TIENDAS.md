# 📝 Notas de Integración - Vista de Tiendas

## ✅ Completado

1. Nueva estructura de vista de tiendas según wireframe
2. Integración de imágenes JPEG para fachadas
3. Layout responsive (desktop y mobile)
4. Secciones implementadas:
   - Fachada con banner de nombre
   - Círculos decorativos
   - Grilla de vitrinas (8 productos)
   - Descripción
   - Ubicación
   - Productos destacados (4 cards)
   - Horarios de atención
   - Footer con indicadores de carrusel

## ⚠️ Pendientes / Ajustes Necesarios

### 1. Imagen con Typo
**Archivo:** `public/assets/facades/fachada-saluf.jpeg`
- ❌ Nombre incorrecto: `fachada-saluf.jpeg`
- ✅ Debería ser: `fachada-salud.jpeg`

**Acción:** Renombrar el archivo o actualizar la referencia en el código.

```powershell
# Opción 1: Renombrar el archivo
cd public/assets/facades
Rename-Item "fachada-saluf.jpeg" "fachada-salud.jpeg"
```

### 2. Imágenes Faltantes

Actualmente tienes 9 imágenes, pero hay 11 categorías. Faltan:

**a) fachada-servicios.jpeg**
- Actualmente usa: `fachada-tecnologia.jpeg` (fallback)
- Categoría: Servicios Profesionales 🔧
- Sugerencia: Imagen de oficina, taller o centro de servicios

**b) fachada-profesional.jpeg**
- Actualmente usa: `fachada-belleza.jpeg` (fallback)
- Categoría: Belleza Profesional 💅
- Sugerencia: Imagen de salón de belleza profesional o spa

### 3. Datos de Tiendas

Actualizar el ViewModel para agregar campos usados en la nueva vista:

```javascript
// En useStoreViewModel.js - agregar a cada tienda:
{
  location: 'Paseo del Comercio - Local 101', // Para sección Ubicación
  floor: 'Piso 1',                            // Para sección Ubicación
  facadeImage: '/assets/facades/...',         // Personalizar por tienda (opcional)
}
```

## 🔧 Comandos Útiles

### Renombrar archivo con typo:
```powershell
cd C:\Users\fripe\OneDrive\Escritorio\proyecto\paseo-del-comercio\public\assets\facades
Rename-Item "fachada-saluf.jpeg" "fachada-salud.jpeg"
```

### Ver todas las imágenes:
```powershell
cd C:\Users\fripe\OneDrive\Escritorio\proyecto\paseo-del-comercio\public\assets\facades
Get-ChildItem *.jpeg | Select-Object Name
```

### Verificar que la app funciona:
```powershell
cd C:\Users\fripe\OneDrive\Escritorio\proyecto\paseo-del-comercio
npm run dev
```

Luego visitar: `http://localhost:3000/tienda/1?category=technology`

## 📋 Testing Checklist

- [ ] Fachada de tecnología se muestra correctamente
- [ ] Fachada de comidas se muestra correctamente
- [ ] Fachada de moda se muestra correctamente
- [ ] Banner con nombre de tienda visible
- [ ] Círculos decorativos en ambos lados
- [ ] Grilla de 8 vitrinas funcional
- [ ] Click en vitrina abre modal de producto
- [ ] Sección descripción muestra texto
- [ ] Sección ubicación muestra datos
- [ ] 4 productos destacados se muestran
- [ ] Horarios de atención visibles
- [ ] Indicadores de carrusel en el footer
- [ ] Responsive en mobile (< 768px)
- [ ] Botón de regreso funciona

## 🎨 Mejoras Futuras (Opcional)

1. **Lazy loading para imágenes:**
```jsx
<Image 
  src={facadeImage} 
  alt={store.name}
  loading="lazy"
  quality={85}
/>
```

2. **Carrusel real de fachadas:**
- Los 3 indicadores actuales son decorativos
- Podrían implementarse múltiples vistas de la tienda

3. **Horarios dinámicos:**
- Actualmente son estáticos
- Podrían venir del ViewModel por tienda

4. **Mapa de ubicación:**
- Integrar Google Maps en sección Ubicación
- Mostrar ubicación real del local

## 🐛 Posibles Errores a Vigilar

1. **404 en imágenes:**
   - Verificar que todas las rutas `/assets/facades/*.jpeg` existan
   - Verificar mayúsculas/minúsculas en nombres

2. **Productos undefined:**
   - Si una tienda no tiene productos, se mostraran placeholders

3. **Category type inválido:**
   - Fallback a `technology` si la categoría no existe

---

**Última actualización:** 15 de diciembre de 2025
**Estado:** En desarrollo - esperando completar imágenes faltantes
