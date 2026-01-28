/**
 * ⚠️⚠️⚠️ DEPRECATED - ARCHIVO OBSOLETO ⚠️⚠️⚠️
 * 
 * Este archivo YA NO SE USA en ninguna vista activa:
 * ✅ HomePage migrado → usa shared/data/categories.js
 * ✅ CategoryPage migrado → usa shared/data/categories.js
 * 
 * Único uso restante: MobilePlazaSwitcher (componente no utilizado)
 * 
 * IMPORTANTE: Si necesitas datos de categorías/plazas:
 * - Importar desde: shared/data/categories.js (CATEGORIES_ARRAY)
 * - Helper de mapeo: shared/data/categoryIcons.js (mapCategoriesToPlazas)
 * 
 * Este archivo se mantiene temporalmente por compatibilidad pero puede eliminarse.
 */

// Datos de las plazas para el grid de cards
// Cada plaza representa una categoría principal del centro comercial

export const plazasData = [
  {
    id: 'plaza-tecnologia',
    name: 'Tecnología',
    path: '/category/technology',
    image: '/assets/IconsButtonsHome/computadora.avif',
    backgroundImage: '/assets/fondocards/ftecnologia.avif',
  },
  {
    id: 'plaza-comidas',
    name: 'Comida',
    path: '/category/food',
    image: '/assets/IconsButtonsHome/pizza.svg',
    backgroundImage: '/assets/fondocards/fcomidas.avif',
  },
  {
    id: 'plaza-moda',
    name: 'Ropa',
    path: '/category/fashion',
    image: '/assets/IconsButtonsHome/ropa.avif',
    backgroundImage: '/assets/fondocards/fropa.avif',
  },
  {
    id: 'plaza-automotriz',
    name: 'Vehículos',
    path: '/category/automotive',
    image: '/assets/IconsButtonsHome/concesionario.avif',
    backgroundImage: '/assets/fondocards/fautos.avif',
  },
  {
    id: 'plaza-hogar',
    name: 'Hogar',
    path: '/category/home',
    image: '/assets/IconsButtonsHome/muebles.avif',
    backgroundImage: '/assets/fondocards/fhogar.avif',
  },
  {
    id: 'plaza-servicios',
    name: 'Servicios',
    path: '/category/services',
    image: '/assets/IconsButtonsHome/llave.avif',
    backgroundImage: '/assets/fondocards/fservicios.avif',
  },
  {
    id: 'plaza-belleza',
    name: 'Belleza',
    path: '/category/professional',
    image: '/assets/IconsButtonsHome/esmalte.avif',
    backgroundImage: '/assets/fondocards/fbelleza.avif',
  },
  {
    id: 'plaza-salud',
    name: 'Salud',
    path: '/category/health',
    image: '/assets/IconsButtonsHome/medicina.avif',
    backgroundImage: '/assets/fondocards/fsalud.avif',
  },
  {
    id: 'plaza-juguetes',
    name: 'Juguetes',
    path: '/category/toys',
    image: '/assets/IconsButtonsHome/juguetes.avif',
    backgroundImage: '/assets/fondocards/fjuguetes.avif',
  },
  {
    id: 'plaza-deportes',
    name: 'Deportes',
    path: '/category/sports',
    image: '/assets/IconsButtonsHome/deportes.avif',
    backgroundImage: '/assets/fondocards/fdeportes.avif',
  },
];

// Datos antiguos mantenidos para compatibilidad con otras partes del código
export const plazaGroups = [
  {
    id: 'technology',
    title: 'Tecnología',
    buttons: [
      { id: 'tech-1', label: 'Tecnología', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-2', label: 'Audio', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-3', label: 'Accesorios', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-4', label: 'Gaming', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-5', label: 'Smart Home', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-6', label: 'Oficina', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
      { id: 'tech-7', label: 'Drones', iconSrc: '/assets/IconsButtonsHome/computadora.avif', path: '/category/technology' },
    ],
  },
  {
    id: 'food',
    title: 'Comidas',
    buttons: [
      { id: 'food-1', label: 'Restaurantes', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
      { id: 'food-2', label: 'Cafés', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
      { id: 'food-3', label: 'Postres', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
      { id: 'food-4', label: 'Rápida', iconSrc: '/assets/IconsButtonsHome/ropa.avif', path: '/category/food' },
    ],
  },
  {
    id: 'home',
    title: 'Hogar',
    buttons: [
      { id: 'home-1', label: 'Muebles', iconSrc: '/assets/IconsButtonsHome/muebles.avif', path: '/category/home' },
      { id: 'home-2', label: 'Decoración', iconSrc: '/assets/IconsButtonsHome/muebles.avif', path: '/category/home' },
    ],
  },
  {
    id: 'services',
    title: 'Servicios',
    buttons: [
      { id: 'srv-1', label: 'Servicios', iconSrc: '/assets/IconsButtonsHome/llave.avif', path: '/category/services' },
    ],
  },
  {
    id: 'beauty',
    title: 'Belleza',
    buttons: [
      { id: 'beauty-1', label: 'Belleza', iconSrc: '/assets/IconsButtonsHome/esmalte.avif', path: '/category/beauty' },
    ],
  },
  {
    id: 'medicine',
    title: 'Medicina',
    buttons: [
      { id: 'med-1', label: 'Salud', iconSrc: '/assets/IconsButtonsHome/medicina.avif', path: '/category/medicine' },
    ],
  },
  {
    id: 'vehicles',
    title: 'Vehículos',
    buttons: [
      { id: 'veh-1', label: 'Autos', iconSrc: '/assets/IconsButtonsHome/concesionario.avif', path: '/category/vehicles' },
    ],
  },
  {
    id: 'toys',
    title: 'Juguetes',
    buttons: [
      { id: 'toy-1', label: 'Juguetes', iconSrc: '/assets/IconsButtonsHome/juguetes.avif', path: '/category/toys' },
    ],
  },
];
