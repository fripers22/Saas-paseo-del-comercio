/**
 * DICCIONARIO MAESTRO DE CATEGORÍAS
 * 
 * Fuente única de verdad para todas las categorías del proyecto.
 * Estructura centralizada que contiene todo lo necesario para cada piso del centro comercial.
 * 
 * Cada categoría incluye:
 * - Información básica (id, name, description, icon)
 * - Datos de presentación (backgroundImage, color)
 * - Datos relacionales (stores, products)
 * - Metadata (position, featured, floor)
 */

// Importar datos de tiendas
import { techStores } from '../../features/category/data/techStores';
import { foodStores } from '../../features/category/data/foodStores';
import { fashionStores } from '../../features/category/data/fashionStores';
import { homeStores } from '../../features/category/data/homeStores';
import { healthStores } from '../../features/category/data/healthStores';
import { servicesStores } from '../../features/category/data/servicesStores';
import { automotiveStores } from '../../features/category/data/automotiveStores';
import { toysStores } from '../../features/category/data/toysStores';
import { professionalStores } from '../../features/category/data/professionalStores';
import { sportsStores } from '../../features/category/data/sportsStores';
import { beautyStores } from '../../features/category/data/beautyStores';

// Importar datos de productos
import { techProducts } from '../../features/category/data/techProducts';
import { foodProducts } from '../../features/category/data/foodProducts';
import { fashionProducts } from '../../features/category/data/fashionProducts';
import { homeProducts } from '../../features/category/data/homeProducts';
import { healthProducts } from '../../features/category/data/healthProducts';
import { servicesProducts } from '../../features/category/data/servicesProducts';
import { automotiveProducts } from '../../features/category/data/automotiveProducts';
import { toysProducts } from '../../features/category/data/toysProducts';
import { professionalProducts } from '../../features/category/data/professionalProducts';
import { sportsProducts } from '../../features/category/data/sportsProducts';
import { beautyProducts } from '../../features/category/data/beautyProducts';

/**
 * DICCIONARIO DE CATEGORÍAS
 * Objeto indexado por ID para acceso rápido O(1)
 */
export const CATEGORIES_DICT = {
  technology: {
    id: 'technology',
    name: 'Tecnología',
    description: 'Productos electrónicos y gadgets',
    icon: '💻',
    slug: 'technology',
    backgroundImage: '/assets/fondocards/ftecnologia.avif',
    stores: techStores,
    products: techProducts,
    color: '#3498db',
    metadata: {
      position: 1,
      featured: true,
      floor: 'Piso 1'
    }
  },
  food: {
    id: 'food',
    name: 'Comidas',
    description: 'Restaurantes y alimentos',
    icon: '🍔',
    slug: 'food',
    backgroundImage: '/assets/fondocards/fcomidas.avif',
    stores: foodStores,
    products: foodProducts,
    color: '#f39c12',
    metadata: {
      position: 2,
      featured: true,
      floor: 'Piso 1'
    }
  },
  fashion: {
    id: 'fashion',
    name: 'Moda y Ropa',
    description: 'Vestimenta y accesorios',
    icon: '👔',
    slug: 'fashion',
    backgroundImage: '/assets/fondocards/fropa.avif',
    stores: fashionStores,
    products: fashionProducts,
    color: '#e74c3c',
    metadata: {
      position: 3,
      featured: true,
      floor: 'Piso 2'
    }
  },
  home: {
    id: 'home',
    name: 'Hogar y Muebles',
    description: 'Decoración y muebles para el hogar',
    icon: '🏠',
    slug: 'home',
    backgroundImage: '/assets/fondocards/fhogar.avif',
    stores: homeStores,
    products: homeProducts,
    color: '#9b59b6',
    metadata: {
      position: 4,
      featured: true,
      floor: 'Piso 2'
    }
  },
  health: {
    id: 'health',
    name: 'Salud y Belleza',
    description: 'Productos de salud y cuidado personal',
    icon: '💊',
    slug: 'health',
    backgroundImage: '/assets/fondocards/fsalud.avif',
    stores: healthStores,
    products: healthProducts,
    color: '#27ae60',
    metadata: {
      position: 5,
      featured: true,
      floor: 'Piso 2'
    }
  },
  services: {
    id: 'services',
    name: 'Servicios Profesionales',
    description: 'Servicios especializados',
    icon: '🔧',
    slug: 'services',
    backgroundImage: '/assets/fondocards/fservicios.avif',
    stores: servicesStores,
    products: servicesProducts,
    color: '#2c3e50',
    metadata: {
      position: 6,
      featured: true,
      floor: 'Piso 3'
    }
  },
  automotive: {
    id: 'automotive',
    name: 'Automotriz',
    description: 'Vehículos y accesorios',
    icon: '🚗',
    slug: 'automotive',
    backgroundImage: '/assets/fondocards/fautos.avif',
    stores: automotiveStores,
    products: automotiveProducts,
    color: '#34495e',
    metadata: {
      position: 7,
      featured: false,
      floor: 'Piso 1'
    }
  },
  toys: {
    id: 'toys',
    name: 'Juguetes',
    description: 'Juguetes y entretenimiento',
    icon: '🧸',
    slug: 'toys',
    backgroundImage: '/assets/fondocards/fjuguetes.avif',
    stores: toysStores,
    products: toysProducts,
    color: '#e91e63',
    metadata: {
      position: 8,
      featured: false,
      floor: 'Piso 2'
    }
  },
  professional: {
    id: 'professional',
    name: 'Belleza Profesional',
    description: 'Salones y servicios de belleza',
    icon: '💅',
    slug: 'professional',
    backgroundImage: '/assets/fondocards/fservicios.avif',
    stores: professionalStores,
    products: professionalProducts,
    color: '#ff69b4',
    metadata: {
      position: 9,
      featured: false,
      floor: 'Piso 3'
    }
  },
  sports: {
    id: 'sports',
    name: 'Deportes',
    description: 'Artículos deportivos y fitness',
    icon: '⚽',
    slug: 'sports',
    backgroundImage: '/assets/fondocards/fdeportes.avif',
    stores: sportsStores,
    products: sportsProducts,
    color: '#00bcd4',
    metadata: {
      position: 10,
      featured: false,
      floor: 'Piso 3'
    }
  },
  beauty: {
    id: 'beauty',
    name: 'Belleza',
    description: 'Cosméticos y cuidado personal',
    icon: '💄',
    slug: 'beauty',
    backgroundImage: '/assets/fondocards/fbelleza.avif',
    stores: beautyStores,
    products: beautyProducts,
    color: '#ff4081',
    metadata: {
      position: 11,
      featured: false,
      floor: 'Piso 2'
    }
  }
};

/**
 * ARRAY DE CATEGORÍAS (ordenado por posición)
 * Útil cuando necesitas iterar sobre todas las categorías
 */
export const CATEGORIES_ARRAY = Object.values(CATEGORIES_DICT).sort(
  (a, b) => a.metadata.position - b.metadata.position
);

/**
 * FUNCIONES HELPER - API para acceder a los datos de categorías
 */

/**
 * Obtener categoría completa por ID
 * @param {string} categoryId - ID de la categoría
 * @returns {Object|null} Objeto de categoría o null si no existe
 */
export const getCategoryById = (categoryId) => {
  return CATEGORIES_DICT[categoryId] || null;
};

/**
 * Obtener tiendas de una categoría específica
 * @param {string} categoryId - ID de la categoría
 * @returns {Array} Array de tiendas (vacío si no existe la categoría)
 */
export const getCategoryStores = (categoryId) => {
  const category = CATEGORIES_DICT[categoryId];
  return category?.stores || [];
};

/**
 * Obtener productos de una categoría específica
 * @param {string} categoryId - ID de la categoría
 * @returns {Array} Array de productos (vacío si no existe la categoría)
 */
export const getCategoryProducts = (categoryId) => {
  const category = CATEGORIES_DICT[categoryId];
  return category?.products || [];
};

/**
 * Obtener todas las categorías ordenadas
 * @returns {Array} Array de todas las categorías
 */
export const getAllCategories = () => {
  return CATEGORIES_ARRAY;
};

/**
 * Obtener solo categorías destacadas
 * @returns {Array} Array de categorías marcadas como featured
 */
export const getFeaturedCategories = () => {
  return CATEGORIES_ARRAY.filter(cat => cat.metadata.featured);
};

/**
 * Obtener categorías por piso
 * @param {string} floor - Nombre del piso (ej: 'Piso 1')
 * @returns {Array} Array de categorías del piso especificado
 */
export const getCategoriesByFloor = (floor) => {
  return CATEGORIES_ARRAY.filter(cat => cat.metadata.floor === floor);
};

/**
 * Buscar categorías por texto
 * @param {string} query - Texto a buscar (busca en nombre y descripción)
 * @returns {Array} Array de categorías que coinciden con la búsqueda
 */
export const searchCategories = (query) => {
  if (!query || !query.trim()) return CATEGORIES_ARRAY;
  
  const lowerQuery = query.toLowerCase().trim();
  return CATEGORIES_ARRAY.filter(cat =>
    cat.name.toLowerCase().includes(lowerQuery) ||
    cat.description.toLowerCase().includes(lowerQuery)
  );
};

/**
 * Obtener IDs de todas las categorías
 * @returns {Array} Array de IDs de categorías
 */
export const getCategoryIds = () => {
  return Object.keys(CATEGORIES_DICT);
};

/**
 * Verificar si existe una categoría
 * @param {string} categoryId - ID de la categoría a verificar
 * @returns {boolean} true si existe, false si no
 */
export const categoryExists = (categoryId) => {
  return categoryId in CATEGORIES_DICT;
};

/**
 * Obtener metadata de una categoría
 * @param {string} categoryId - ID de la categoría
 * @returns {Object|null} Metadata de la categoría o null
 */
export const getCategoryMetadata = (categoryId) => {
  const category = CATEGORIES_DICT[categoryId];
  return category?.metadata || null;
};

// Exportación por defecto del diccionario
export default CATEGORIES_DICT;
