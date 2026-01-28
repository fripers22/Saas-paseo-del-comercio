/**
 * ⚠️⚠️⚠️ DEPRECATED - ARCHIVO OBSOLETO ⚠️⚠️⚠️
 * 
 * Este archivo YA NO SE USA en ninguna vista:
 * ✅ HomePage → usa shared/data/categories.js
 * ✅ CategoryPage → usa shared/data/categories.js  
 * ✅ CategoryDropdown → usa shared/data/categories.js + mapCategoriesToDropdown()
 * 
 * MIGRACIÓN COMPLETADA: 2026-01-15
 * 
 * TODO: Este archivo puede eliminarse de forma segura.
 * 
 * IMPORTANTE: Si necesitas datos de categorías:
 * - Importar desde: shared/data/categories.js (CATEGORIES_ARRAY)
 * - Helper para plazas: shared/data/categoryIcons.js (mapCategoriesToPlazas)
 * - Helper para dropdown: shared/data/categoryIcons.js (mapCategoriesToDropdown)
 */

// Estructura de categorías para el desplegable del header
// Cada categoría puede tener subcategorías anidadas

export const categoryTree = [
  {
    id: 'technology',
    label: 'Tecnología',
    path: '/plazoleta/technology',
    icon: '/assets/IconsButtonsHome/computadora.avif',
    description: 'Electrónica y gadgets',
    subcategories: []
  },
  {
    id: 'food',
    label: 'Comidas',
    path: '/category/food',
    icon: '/assets/IconsButtonsHome/pizza.svg',
    description: 'Restaurantes y bebidas',
    subcategories: []
  },
  {
    id: 'fashion',
    label: 'Moda',
    path: '/category/fashion',
    icon: '/assets/IconsButtonsHome/ropa.avif',
    description: 'Ropa y accesorios',
    subcategories: []
  },
  {
    id: 'automotive',
    label: 'Automotriz',
    path: '/category/automotive',
    icon: '/assets/IconsButtonsHome/concesionario.avif',
    description: 'Vehículos y repuestos',
    subcategories: []
  },
  {
    id: 'home',
    label: 'Hogar',
    path: '/category/home',
    icon: '/assets/IconsButtonsHome/muebles.avif',
    description: 'Muebles y decoración',
    subcategories: []
  },
  {
    id: 'services',
    label: 'Servicios',
    path: '/category/services',
    icon: '/assets/IconsButtonsHome/llave.avif',
    description: 'Servicios profesionales',
    subcategories: []
  },
  {
    id: 'beauty',
    label: 'Belleza',
    path: '/category/professional',
    icon: '/assets/IconsButtonsHome/esmalte.avif',
    description: 'Cuidado personal',
    subcategories: []
  },
  {
    id: 'health',
    label: 'Salud',
    path: '/category/health',
    icon: '/assets/IconsButtonsHome/medicina.avif',
    description: 'Farmacia y bienestar',
    subcategories: []
  },
  {
    id: 'toys',
    label: 'Juguetes',
    path: '/category/toys',
    icon: '/assets/IconsButtonsHome/juguetes.avif',
    description: 'Juguetería infantil',
    subcategories: []
  },
  {
    id: 'sports',
    label: 'Deportes',
    path: '/category/sports',
    icon: '/assets/IconsButtonsHome/deportes.avif',
    description: 'Artículos deportivos',
    subcategories: []
  }
];
