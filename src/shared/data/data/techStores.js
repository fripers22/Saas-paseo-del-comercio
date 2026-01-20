/**
 * Technology Stores Data
 * 
 * Catálogo de tiendas de tecnología disponibles en el centro comercial.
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
 * - displayIcons: Array de hasta 3 iconos para mostrar en el stand
 * - whatsapp: Número de WhatsApp en formato internacional (57 = Colombia)
 * - instagram: Handle de Instagram (con @)
 * - facebook: URL completa de la página de Facebook
 * 
 * @module data/techStores
 */

// Array con todas las tiendas de tecnología del centro comercial
export const techStores = [
  {
    id: 1,
    name: 'La jugada de leo',
    banner: null, // Sin banner personalizado
    logo: '/assets/StoreLogos/apple.svg',
    image: 'https://images.unsplash.com/photo-1512499617640-c74ae3a79d37?w=800&h=600&fit=crop&q=80',
    rating: 4.9, // Calificación sobre 5
    reviewCount: 1280, // Total de reseñas
    description: 'Tecnología premium',
    displayIcons: ['smartphone', 'laptop', 'watch'], // Iconos que se muestran en el stand
    whatsapp: '573001234567', // Formato: 57 (código país) + número
    instagram: '@applestore',
    facebook: 'https://facebook.com/apple',
  },
  {
    id: 2,
    name: 'Samsung',
    banner: null,
    logo: '/assets/StoreLogos/samsung.svg',
    image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=800&h=600&fit=crop&q=80',
    rating: 4.7,
    reviewCount: 890,
    description: 'Innovación tecnológica',
    displayIcons: ['smartphone', 'tv', 'headphones'],
    whatsapp: '573001234568',
    instagram: '@samsungcolombia',
    facebook: 'https://facebook.com/samsung',
  },
  {
    id: 3,
    name: 'sony',
    banner: null,
    logo: '/assets/StoreLogos/sony.svg',
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=800&h=600&fit=crop&q=80',
    rating: 4.8,
    reviewCount: 756,
    description: 'Electrónica de calidad',
    displayIcons: ['gaming', 'headphones', 'camera'],
    whatsapp: '573001234569',
    instagram: '@sony',
    facebook: 'https://facebook.com/sony',
  },
  {
    id: 4,
    name: 'LG',
    banner: null,
    logo: '/assets/StoreLogos/lg.svg',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&h=600&fit=crop&q=80',
    rating: 4.5,
    reviewCount: 567,
    description: 'Life\'s Good',
    displayIcons: ['tv', 'laptop', 'smartphone'],
    whatsapp: '573001234570',
    instagram: '@lgcolombia',
    facebook: 'https://facebook.com/LG',
  },
  {
    id: 5,
    name: 'HP',
    banner: null,
    logo: '/assets/StoreLogos/hp.svg',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&h=600&fit=crop&q=80',
    rating: 4.6,
    reviewCount: 698,
    description: 'Computadores y más',
    displayIcons: ['laptop', 'printer', 'headphones'],
    whatsapp: '573001234571',
    instagram: '@hp',
    facebook: 'https://facebook.com/HP',
  },
  {
    id: 6,
    name: 'Dell',
    banner: null,
    logo: '/assets/StoreLogos/dell.svg',
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&h=600&fit=crop&q=80',
    rating: 4.4,
    reviewCount: 445,
    description: 'Soluciones informáticas',
    displayIcons: ['laptop', 'tv', 'gaming'],
    whatsapp: '573001234572',
    instagram: '@dell',
    facebook: 'https://facebook.com/Dell',
  },
  {
    id: 7,
    name: 'Lenovo',
    banner: null,
    logo: '/assets/StoreLogos/lenovo.svg',
    image: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&h=600&fit=crop&q=80',
    rating: 4.5,
    reviewCount: 512,
    description: 'Tecnología para todos',
    displayIcons: ['laptop', 'smartphone', 'watch'],
    whatsapp: '573001234573',
    instagram: '@lenovo',
    facebook: 'https://facebook.com/Lenovo',
  },
  {
    id: 8,
    name: 'Asus',
    banner: null,
    logo: '/assets/StoreLogos/asus.svg',
    image: 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=800&h=600&fit=crop&q=80',
    rating: 4.7,
    reviewCount: 623,
    description: 'Gaming y rendimiento',
    displayIcons: ['gaming', 'laptop', 'headphones'],
    whatsapp: '573001234574',
    instagram: '@asus',
    facebook: 'https://facebook.com/ASUS',
  },
  {
    id: 9,
    name: 'Microsoft',
    banner: null,
    logo: '/assets/StoreLogos/microsoft.svg',
    image: 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=800&h=600&fit=crop&q=80',
    rating: 4.6,
    reviewCount: 834,
    description: 'Software y hardware',
    displayIcons: ['laptop', 'gaming', 'headphones'],
    whatsapp: '573001234575',
    instagram: '@microsoft',
    facebook: 'https://facebook.com/Microsoft',
  },
  {
    id: 10,
    name: 'Nintendo',
    banner: null,
    logo: '/assets/StoreLogos/nintendo.svg',
    image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=800&h=600&fit=crop&q=80',
    rating: 4.8,
    reviewCount: 978,
    description: 'Gaming y entretenimiento',
    displayIcons: ['gaming', 'watch', 'headphones'],
    whatsapp: '573001234576',
    instagram: '@nintendo',
    facebook: 'https://facebook.com/Nintendo',
  },
];
