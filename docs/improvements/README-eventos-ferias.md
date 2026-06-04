# Prototipo de Eventos y Ferias - Paseo del Comercio

## Descripción

Prototipo funcional de la sección de eventos y ferias temáticas para el proyecto Paseo del Comercio. Este prototipo demuestra la experiencia de usuario completa para descubrir, explorar y navegar eventos por temáticas específicas.

## Archivo

- `eventos-ferias-prototipo.html` - Prototipo completo auto-contenido

## Características Implementadas

### Vistas

1. **Vista Principal de Eventos**
   - Hero section con estadísticas y badge animado
   - Filtros por categoría (Comida, Artesanía, Moda, Tecnología, Cultural)
   - Grid de tarjetas de eventos con:
     - Imagen con efecto zoom al hover
     - Badge de fecha (mes/día)
     - Badge de temática con colores distintivos
     - Badge de estado (Próximo, En Vivo, Finalizado)
     - Información relevante (ubicación, horario, entrada)
     - Tags descriptivos

2. **Vista de Detalle de Evento**
   - Header con imagen hero a pantalla completa
   - Breadcrumb de navegación
   - Información completa del evento
   - Lista de tiendas/stands participantes (sidebar sticky)
   - Mapa preview del evento

3. **Vista de Tienda/Stand**
   - Logo grande con badges
   - Información de rating y reseñas
   - Badges de estado (Abierto, Delivery, Stand)
   - Grid de productos con:
     - Imagen con efecto zoom
     - Badge de descuento
     - Botón de favorito
     - Precio con precio original tachado
     - Botón de añadir al carrito
   - Sidebar con info del stand

### Temáticas Soportadas

| Temática | Color | Ejemplo |
|----------|-------|---------|
| Gastronomía | Crimson (#dc143c) | Feria de Comidas Típicas |
| Artesanía | Emerald (#059669) | Expo Artesanal de Otoño |
| Moda | Violet (#7c3aed) | Fashion Week Paseo |
| Tecnología | Azure (#0284c7) | Tech Innovation Summit |
| Productores | Amber (#f59e0b) | Mercado de Productores |
| Cultural | Rose (#f43f5e) | Festival de la Lectura |

### Responsivo

- **Desktop**: Grid de 2+ columnas, sidebar sticky
- **Tablet**: Grid adaptativo, sidebarinline
- **Mobile**: Grid de 1 columna, chips de filtro horizontales scrolleables, cards apiladas

### Interacciones

- **Navegación SPA**: Cambio de vistas sin recarga
- **Filtros**: Click en categorías para filtrar eventos
- **Hover effects**: Zoom en imágenes, elevación de cards, cambios de color
- **Toast notifications**: Feedback visual para acciones del usuario
- **Toggle de tema**: Cambio entre modo claro/oscuro
- **Animaciones de entrada**: FadeInUp escalonado en tarjetas

## Datos de Ejemplo

El prototipo incluye datos realistas precargados:
- 6 eventos con distintas temáticas y estados
- 21 tiendas con logos y categorías
- Productos variados según la tienda

## Tecnología

- HTML5 semántico
- CSS3 con variables custom
- JavaScript vanilla (ES6+)
- Google Fonts (Playfair Display + DM Sans)
- Imágenes de Unsplash

## Próximos Pasos (para integración)

1. Conectar con Supabase para datos reales
2. Implementar rutas de Next.js para navegación
3. Crear componentes React siguiendo la arquitectura del proyecto
4. Integrar con el sistema de temas existente
5. Implementar carrito de compras funcional
6. Añadir autenticación para usuarios

## Uso

Para visualizar el prototipo, simplemente abre el archivo `eventos-ferias-prototipo.html` en cualquier navegador moderno.
