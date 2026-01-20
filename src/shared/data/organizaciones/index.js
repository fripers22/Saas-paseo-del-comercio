/**
 * Datos centralizados para la vista de Organizaciones
 * Ubicación: src/shared/data/organizaciones/index.js
 * Propósito: Ser la única fuente de datos (mock) para /organizaciones
 */

export const MOCK_ORGANIZATIONS = {
  'paseo-del-comercio': {
    id: 'paseo-del-comercio',
    name: 'Paseo del Comercio',
    description: 'Centro comercial virtual 24/7 que conecta clientes con los productos de los propietarios de tiendas. Descubre una amplia variedad de productos de calidad en un solo lugar.',
    bannerImage: '/assets/backgrounds/doña.jpg',
    logoImage: '/assets/StoreLogos/dona-marta-logo.svg',
    socialMedia: [
      { 
        id: 1, 
        name: 'Facebook', 
        url: 'https://facebook.com/paseodel-comercio', 
        icon: 'facebook',
        color: '#1877F2',
        handle: '@paseodelcomercio'
      },
      { 
        id: 2, 
        name: 'Instagram', 
        url: 'https://instagram.com/paseodel-comercio', 
        icon: 'instagram',
        color: '#E4405F',
        handle: '@paseodelcomercio'
      },
      { 
        id: 3, 
        name: 'WhatsApp', 
        url: 'https://wa.me/+573001234567', 
        icon: 'whatsapp',
        color: '#25D366',
        handle: '+57 300 123 45 67'
      }
    ]
  },
  'centro-comercial-norte': {
    id: 'centro-comercial-norte',
    name: 'Centro Comercial Norte',
    description: 'Un espacio dedicado a ofrecer lo mejor en moda, electrónica y entretenimiento para toda la familia.',
    bannerImage: '/assets/backgrounds/fachada_dentro.png',
    logoImage: '/assets/StoreLogos/tienda-prueba-logo.svg',
    socialMedia: [
      { 
        id: 1, 
        name: 'Facebook', 
        url: 'https://facebook.com/ccnorte', 
        icon: 'facebook',
        color: '#1877F2',
        handle: '@ccnorte'
      },
      { 
        id: 2, 
        name: 'Instagram', 
        url: 'https://instagram.com/ccnorte', 
        icon: 'instagram',
        color: '#E4405F',
        handle: '@ccnorte'
      },
      { 
        id: 3, 
        name: 'WhatsApp', 
        url: 'https://wa.me/+573009876543', 
        icon: 'whatsapp',
        color: '#25D366',
        handle: '+57 300 987 65 43'
      }
    ]
  }
};

export const MOCK_STORES = {
  'paseo-del-comercio': [
    {
      id: 'store-1',
      name: 'Applee',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1667px-Apple_logo_black.svg.png',
      brandIcon: '/assets/brand-icons/apple.png',
      category: 'Electrónica',
      description: 'Productos Apple originales',
      showBrandIcon: true
    },
    {
      id: 'store-2',
      name: 'Nike',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Nike_logo.svg/1200px-Nike_logo.svg.png',
      brandIcon: '/assets/brand-icons/nike.png',
      category: 'Deportes',
      description: 'Ropa y accesorios Nike',
      showBrandIcon: true
    },
    {
      id: 'store-3',
      name: 'Starbucks',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d3/Starbucks_Corporation_Logo_2011.svg/1200px-Starbucks_Corporation_Logo_2011.svg.png',
      brandIcon: '/assets/brand-icons/starito.png',
      category: 'Alimentos',
      description: 'Café premium',
      showBrandIcon: true
    },
    {
      id: 'store-4',
      name: 'Samsung',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/1200px-Samsung_Logo.svg.png',
      brandIcon: '/assets/brand-icons/samsung.png',
      category: 'Electrónica',
      description: 'Equipos Samsung',
      showBrandIcon: true
    },
    {
      id: 'store-5',
      name: 'Adidas',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/20/Adidas_Logo.svg/1200px-Adidas_Logo.svg.png',
      brandIcon: '/assets/brand-icons/adidas.png',
      category: 'Deportes',
      description: 'Calzado y ropa deportiva',
      showBrandIcon: true
    },
    {
      id: 'store-6',
      name: "McDonald's",
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/McDonald%27s_Golden_Arches.svg/1200px-McDonald%27s_Golden_Arches.svg.png',
      brandIcon: '/assets/brand-icons/mac.png',
      category: 'Alimentos',
      description: 'Comida rápida de calidad',
      showBrandIcon: true
    },
    {
      id: 'store-7',
      name: 'Sony',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Sony_logo.svg/1200px-Sony_logo.svg.png',
      brandIcon: '/assets/brand-icons/sony.png',
      category: 'Electrónica',
      description: 'Productos electrónicos Sony',
      showBrandIcon: true
    },
    {
      id: 'store-8',
      name: 'Puma',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/da/Puma_SE_logo.svg/1200px-Puma_SE_logo.svg.png',
      brandIcon: '/assets/brand-icons/puma.png',
      category: 'Deportes',
      description: 'Marca Puma',
      showBrandIcon: true
    },
    {
      id: 'store-9',
      name: 'Subway',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/91/Subway_logo.svg/1200px-Subway_logo.svg.png',
      brandIcon: '/assets/brand-icons/sub.png',
      category: 'Alimentos',
      description: 'Sándwiches frescos',
      showBrandIcon: true
    },
    {
      id: 'store-10',
      name: 'LG',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/LG_logo.svg/1200px-LG_logo.svg.png',
      brandIcon: '/assets/brand-icons/lg.png',
      category: 'Electrónica',
      description: 'Electrónica LG',
      showBrandIcon: true
    },
    {
      id: 'store-11',
      name: 'Reebok',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a5/Reebok_Vector_Logo.svg/1200px-Reebok_Vector_Logo.svg.png',
      brandIcon: '/assets/brand-icons/reebok.png',
      category: 'Deportes',
      description: 'Zapatillas Reebok',
      showBrandIcon: true
    },
    {
      id: 'store-12',
      name: "Domino's",
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/9/9e/Dominos_logo_2018.svg/1200px-Dominos_logo_2018.svg.png',
      brandIcon: '/assets/brand-icons/dominocs.png',
      category: 'Alimentos',
      description: 'Pizzas deliciosas',
      showBrandIcon: true
    }
  ],
  'centro-comercial-norte': [
    {
      id: 'store-n1',
      name: 'Zara',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/a/a9/Zara_logo.svg/1200px-Zara_logo.svg.png',
      brandIcon: '/assets/brand-icons/zara.svg',
      category: 'Moda',
      description: 'Ropa y accesorios de moda',
      showBrandIcon: true
    },
    {
      id: 'store-n2',
      name: 'H&M',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/d/d4/H%26M-logo.svg/1200px-H%26M-logo.svg.png',
      brandIcon: '/assets/brand-icons/hm.svg',
      category: 'Moda',
      description: 'Tienda de moda',
      showBrandIcon: true
    },
    {
      id: 'store-n3',
      name: 'GameStop',
      farefaImage: '/assets/facades/fachada_tienda_mobile.png',
      logo: 'https://upload.wikimedia.org/wikipedia/en/thumb/c/c9/GameStop_logo.svg/1200px-GameStop_logo.svg.png',
      brandIcon: '/assets/brand-icons/gamestop.svg',
      category: 'Entretenimiento',
      description: 'Videojuegos y consolas',
      showBrandIcon: true
    }
  ]
};

export const VIEW_CONFIG = {
  STORES_PER_PAGE: 9,
  STORE_CARD_HEIGHT: 280,
  BANNER_HEIGHT: 400,
  LOGO_SIZE: 180,
  GRID_COLUMNS: 3,
  GRID_COLUMNS_TABLET: 2,
  GRID_COLUMNS_MOBILE: 1,
  ANIMATION_DURATION: 300
};

export const THEME_COLORS = {
  light: {
    primary: '#ffffff',
    secondary: '#f5f5f5',
    text: '#1a1a1a',
    border: '#e0e0e0',
    accent: '#d4af37',
    shadow: 'rgba(0, 0, 0, 0.1)'
  },
  dark: {
    primary: '#0f0f0f',
    secondary: '#1a1a1a',
    text: '#ffffff',
    border: '#2a2a2a',
    accent: '#d4af37',
    shadow: 'rgba(0, 0, 0, 0.3)'
  }
};

export const UI_LABELS = {
  description_title: 'Acerca de nosotros',
  social_title: 'Síguenos',
  no_social: 'Sin redes sociales configuradas',
  pagination_of: 'de',
  loading: 'Cargando...',
  error: 'Error al cargar datos'
};

export const BRAND_ICONS = {
  'apple': 'apple',
  'nike': 'nike',
  'starbucks': 'starbucks',
  'samsung': 'samsung',
  'adidas': 'adidas',
  'mcdonald': 'mcdonald',
  'sony': 'sony',
  'puma': 'puma',
  'subway': 'subway',
  'lg': 'lg',
  'reebok': 'reebok',
  'domino': 'dominos',
  'zara': 'zara',
  'h&m': 'hm',
  'gamestop': 'gamestop'
};

export const STORES_PER_PAGE = VIEW_CONFIG.STORES_PER_PAGE;

export const getOrganization = (organizationId) => {
  return MOCK_ORGANIZATIONS[organizationId] || null;
};

/**
 * Obtiene la ruta de la imagen del icono de una marca desde el store
 * Centralizado aquí para fácil edición desde data
 * @param {Object} store - Objeto store con la propiedad brandIcon
 * @returns {string} - Ruta de la imagen del icono o fallback
 */
export const getBrandIcon = (store) => {
  // Si el store tiene brandIcon configurado, usarlo
  if (store && store.brandIcon) {
    return store.brandIcon;
  }
  // Fallback a icono por defecto
  return '/assets/brand-icons/nike.svg';
};

export const getStoresByOrganization = (organizationId) => {
  return MOCK_STORES[organizationId] || [];
};

export const getStore = (organizationId, storeId) => {
  const stores = MOCK_STORES[organizationId] || [];
  return stores.find(store => store.id === storeId) || null;
};

export const getPaginatedStores = (organizationId, page = 1) => {
  const stores = getStoresByOrganization(organizationId);
  const startIndex = (page - 1) * VIEW_CONFIG.STORES_PER_PAGE;
  const endIndex = startIndex + VIEW_CONFIG.STORES_PER_PAGE;
  return stores.slice(startIndex, endIndex);
};

export const getTotalPages = (organizationId) => {
  const stores = getStoresByOrganization(organizationId);
  return Math.ceil(stores.length / VIEW_CONFIG.STORES_PER_PAGE);
};

export const getBrandIconName = (storeName) => {
  const normalized = storeName.toLowerCase().replace(/[' &]/g, '');
  return BRAND_ICONS[normalized] || 'default';
};
