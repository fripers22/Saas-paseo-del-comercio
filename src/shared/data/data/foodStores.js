/**
 * Food Stores Data
 * 
 * Catálogo de tiendas de comida y bebidas disponibles en la plazoleta del centro comercial.
 * Cada tienda incluye información de contacto, branding y configuración de visualización.
 * 
 * Estructura de cada tienda:
 * - id: Identificador único de la tienda
 * - name: Nombre comercial de la tienda
 * - banner: URL del banner (null si no tiene)
 * - logo: Ruta al logo SVG de la tienda
 * - rating: Calificación promedio (0-5)
 * - reviewCount: Cantidad de reseñas recibidas
 * - description: Descripción breve de la tienda
 * - displayIcons: Array de hasta 3 iconos de comida para el stand
 *   Opciones: burger, pizza, coffee, icecream, soda, cake, fire, star, heart
 * - whatsapp: Número de WhatsApp en formato internacional (57 = Colombia)
 * - instagram: Handle de Instagram (con @)
 * - facebook: URL completa de la página de Facebook
 * 
 * @module data/foodStores
 */

// Array con todas las tiendas de comida del centro comercial
export const foodStores = [
  {
    id: 1,
    name: 'McDonald\'s',
    banner: null, // Sin banner personalizado
    logo: '/assets/StoreLogos/mcdonalds.svg',
    image: 'https://images.unsplash.com/photo-1555992336-fb0d29498b13?w=800&h=600&fit=crop&q=80',
    rating: 4.3, // Calificación sobre 5
    reviewCount: 2340, // Total de reseñas
    description: 'Hamburguesas y más',
    displayIcons: ['burger', 'soda', 'icecream'], // Iconos que se muestran en el stand
    whatsapp: '573101234567', // Formato: 57 (código país) + número
    instagram: '@mcdonaldscol',
    facebook: 'https://facebook.com/mcdonalds',
  },
  {
    id: 2,
    name: 'Starbucks',
    banner: null,
    logo: '/assets/StoreLogos/starbucks.svg',
    image: 'https://images.unsplash.com/photo-1559305616-3a7e91b9a7a4?w=800&h=600&fit=crop&q=80',
    rating: 4.6,
    reviewCount: 3200,
    description: 'Café premium',
    displayIcons: ['coffee', 'cake', 'heart'],
    whatsapp: '573101234568',
    instagram: '@starbuckscolombia',
    facebook: 'https://facebook.com/starbucks',
  },
  {
    id: 3,
    name: 'Coca-Cola',
    banner: null,
    logo: '/assets/StoreLogos/cocacola.svg',
    image: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=800&h=600&fit=crop&q=80',
    rating: 4.8,
    reviewCount: 4500,
    description: 'Bebidas refrescantes',
    displayIcons: ['soda', 'fire', 'star'],
    whatsapp: '573101234569',
    instagram: '@cocacolaco',
    facebook: 'https://facebook.com/cocacola',
  },
  {
    id: 4,
    name: 'Pepsi',
    banner: null,
    logo: '/assets/StoreLogos/pepsi.svg',
    image: 'https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=800&h=600&fit=crop&q=80',
    rating: 4.5,
    reviewCount: 3800,
    description: 'Bebidas y snacks',
    displayIcons: ['soda', 'star', 'fire'],
    whatsapp: '573101234570',
    instagram: '@pepsi',
    facebook: 'https://facebook.com/pepsi',
  },
  {
    id: 5,
    name: 'Nestlé',
    banner: null,
    logo: '/assets/StoreLogos/nestle.svg',
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?w=800&h=600&fit=crop&q=80',
    rating: 4.4,
    reviewCount: 2100,
    description: 'Alimentos y bebidas',
    displayIcons: ['coffee', 'icecream', 'cake'],
    whatsapp: '573101234571',
    instagram: '@nestlecolombia',
    facebook: 'https://facebook.com/nestle',
  },
  {
    id: 6,
    name: 'Red Bull',
    banner: null,
    logo: '/assets/StoreLogos/redbull.svg',
    image: 'https://images.unsplash.com/photo-1622543925917-763c34f6a1ee?w=800&h=600&fit=crop&q=80',
    rating: 4.6,
    reviewCount: 1780,
    description: 'Bebidas energéticas',
    displayIcons: ['soda', 'fire', 'star'],
    whatsapp: '573101234572',
    instagram: '@redbull',
    facebook: 'https://facebook.com/redbull',
  },
  {
    id: 7,
    name: 'Heineken',
    banner: null,
    logo: '/assets/StoreLogos/heineken.svg',
    image: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=800&h=600&fit=crop&q=80',
    rating: 4.4,
    reviewCount: 1450,
    description: 'Cervezas premium',
    displayIcons: ['soda', 'star', 'heart'],
    whatsapp: '573101234573',
    instagram: '@heineken',
    facebook: 'https://facebook.com/heineken',
  },
  {
    id: 8,
    name: 'Nutella',
    banner: null,
    logo: '/assets/StoreLogos/nutella.svg',
    image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&h=600&fit=crop&q=80',
    rating: 4.7,
    reviewCount: 2980,
    description: 'Crema de avellanas',
    displayIcons: ['cake', 'heart', 'star'],
    whatsapp: '573101234574',
    instagram: '@nutella',
    facebook: 'https://facebook.com/nutella',
  },
  {
    id: 9,
    name: 'Oreo',
    banner: null,
    logo: '/assets/StoreLogos/oreo.svg',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&h=600&fit=crop&q=80',
    rating: 4.5,
    reviewCount: 2120,
    description: 'Galletas favoritas',
    displayIcons: ['cake', 'icecream', 'heart'],
    whatsapp: '573101234575',
    instagram: '@oreo',
    facebook: 'https://facebook.com/oreo',
  },
  {
    id: 10,
    name: 'Pringles',
    banner: null,
    logo: '/assets/StoreLogos/pringles.svg',
    image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=800&h=600&fit=crop&q=80',
    rating: 4.3,
    reviewCount: 1890,
    description: 'Snacks crujientes',
    displayIcons: ['fire', 'star', 'heart'],
    whatsapp: '573101234576',
    instagram: '@pringles',
    facebook: 'https://facebook.com/pringles',
  },
];
