import { useState, useEffect, useMemo } from 'react';

/**
 * useStoreViewModel - ViewModel para la página de tienda individual
 * Maneja la lógica de obtener datos de tienda y sus productos
 */
const useStoreViewModel = (storeId, categoryType = 'technology') => {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Datos mock de tiendas de tecnología
  const techStores = {
    1: {
      id: 1,
      name: 'Apple',
      logo: '/assets/StoreLogos/apple.svg',
      rating: 4.9,
      reviewCount: 1280,
      description: 'Tecnología premium y diseño innovador',
      bannerColor: '#f5f5f7',
      colorPalette: 'navy',
      displayIcons: ['smartphone', 'laptop', 'watch'],
      whatsapp: '573001234567',
      instagram: 'apple',
      facebook: 'apple',
    },
    2: {
      id: 2,
      name: 'Samsung',
      logo: '/assets/StoreLogos/samsung.svg',
      rating: 4.7,
      reviewCount: 890,
      description: 'Innovación tecnológica para el futuro',
      bannerColor: '#1428a0',
      colorPalette: 'blue',
      displayIcons: ['smartphone', 'tv', 'headphones'],
      whatsapp: '573002345678',
      instagram: 'samsung',
      facebook: 'Samsung',
    },
    3: {
      id: 3,
      name: 'Sony',
      logo: '/assets/StoreLogos/sony.svg',
      rating: 4.8,
      reviewCount: 756,
      description: 'Electrónica de calidad japonesa',
      bannerColor: '#000',
      colorPalette: 'purple',
      displayIcons: ['gaming', 'headphones', 'camera'],
      whatsapp: '573003456789',
      instagram: 'sony',
    },
    4: {
      id: 4,
      name: 'LG',
      logo: '/assets/StoreLogos/lg.svg',
      rating: 4.5,
      reviewCount: 567,
      description: 'Life\'s Good - Tecnología para vivir mejor',
      bannerColor: '#a50034',
      colorPalette: 'red',
      displayIcons: ['tv', 'laptop', 'smartphone'],
      whatsapp: '573004567890',
      facebook: 'LGColombia',
    },
    5: {
      id: 5,
      name: 'HP',
      logo: '/assets/StoreLogos/hp.svg',
      rating: 4.6,
      reviewCount: 698,
      description: 'Computadores y soluciones de impresión',
      bannerColor: '#0096d6',
      colorPalette: 'turquoise',
      displayIcons: ['laptop', 'printer', 'headphones'],
      whatsapp: '573005678901',
      instagram: 'hp',
      facebook: 'HP',
    },
  };

  // Datos mock de tiendas de comida
  const foodStores = {
    1: {
      id: 1,
      name: 'McDonald\'s',
      logo: '/assets/StoreLogos/mcdonalds.svg',
      rating: 4.3,
      reviewCount: 2340,
      description: 'Las hamburguesas más famosas del mundo',
      bannerColor: '#FFC72C',
      colorPalette: 'gold',
      displayIcons: ['burger', 'soda', 'icecream'],
      whatsapp: '573006789012',
      instagram: 'mcdonalds',
      facebook: 'McDonalds',
    },
    2: {
      id: 2,
      name: 'Starbucks',
      logo: '/assets/StoreLogos/starbucks.svg',
      rating: 4.6,
      reviewCount: 3200,
      description: 'El mejor café premium del mundo',
      bannerColor: '#00704A',
      colorPalette: 'green',
      displayIcons: ['coffee', 'cake', 'heart'],
      whatsapp: '573007890123',
      instagram: 'starbucks',
      facebook: 'Starbucks',
    },
    3: {
      id: 3,
      name: 'Coca-Cola',
      logo: '/assets/StoreLogos/cocacola.svg',
      rating: 4.8,
      reviewCount: 4500,
      description: 'Bebidas refrescantes para todos',
      bannerColor: '#F40009',
      colorPalette: 'red',
      displayIcons: ['soda', 'fire', 'star'],
      whatsapp: '573008901234',
      instagram: 'cocacola',
      facebook: 'CocaCola',
    },
  };

  // Productos por tienda
  const productsByStore = {
    technology: {
      1: [ // Apple
        {
          id: 1,
          name: 'MacBook Pro 14"',
          description: 'Chip M3 Pro, 18GB RAM, 512GB SSD. Pantalla Liquid Retina XDR. El portátil profesional más potente de Apple con rendimiento excepcional para desarrollo, diseño y edición de video.',
          price: 8499000,
          image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop',
          rating: 4.9,
          reviewCount: 245,
          brand: 'Apple',
          stock: 15,
          discount: 10,
          specifications: {
            'Procesador': 'Apple M3 Pro',
            'Memoria RAM': '18GB',
            'Almacenamiento': '512GB SSD',
            'Pantalla': '14.2" Liquid Retina XDR',
            'Batería': 'Hasta 17 horas',
          },
        },
        {
          id: 2,
          name: 'iPhone 15 Pro Max',
          description: 'Chip A17 Pro, 256GB, Titanio Natural. Cámara de 48MP con zoom óptico 5x. El iPhone más avanzado con acción de botón personalizable y USB-C.',
          price: 5999000,
          image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop',
          rating: 4.8,
          reviewCount: 532,
          brand: 'Apple',
          stock: 28,
          specifications: {
            'Chip': 'A17 Pro',
            'Pantalla': '6.7" Super Retina XDR',
            'Cámara': '48MP Principal + 12MP Ultra Wide',
            'Almacenamiento': '256GB',
            'Batería': 'Hasta 29h video',
          },
        },
        {
          id: 3,
          name: 'iPad Pro 12.9"',
          description: 'Chip M2, pantalla Liquid Retina XDR, Face ID. Potencia de un ordenador en el formato más versátil.',
          price: 4999000,
          image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop',
          rating: 4.8,
          reviewCount: 312,
          brand: 'Apple',
          stock: 12,
          discount: 5,
          specifications: {
            'Chip': 'Apple M2',
            'Pantalla': '12.9" Liquid Retina XDR',
            'Almacenamiento': '256GB',
            'Conectividad': 'Wi-Fi 6E + 5G',
          },
        },
        {
          id: 4,
          name: 'Apple Watch Ultra 2',
          description: 'El reloj más resistente de Apple. GPS, titanio, 36h batería. Diseñado para atletas y exploradores.',
          price: 3699000,
          image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=400&h=300&fit=crop',
          rating: 4.7,
          reviewCount: 189,
          brand: 'Apple',
          stock: 8,
          specifications: {
            'Material': 'Titanio',
            'Pantalla': 'OLED 49mm',
            'Resistencia': '100m agua, MIL-STD-810H',
            'Batería': 'Hasta 36 horas',
          },
        },
        {
          id: 5,
          name: 'AirPods Pro 2',
          description: 'Cancelación activa de ruido, audio espacial personalizado, estuche MagSafe con bocina integrada.',
          price: 1099000,
          image: 'https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400&h=300&fit=crop',
          rating: 4.9,
          reviewCount: 876,
          brand: 'Apple',
          stock: 45,
          discount: 15,
          specifications: {
            'Chip': 'H2',
            'ANC': 'Cancelación activa 2x mejor',
            'Batería': '6h (30h con estuche)',
            'Resistencia': 'IPX4',
          },
        },
        {
          id: 6,
          name: 'iMac 24"',
          description: 'Chip M3, pantalla Retina 4.5K, diseño ultradelgado en 7 colores vibrantes.',
          price: 6499000,
          image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop',
          rating: 4.8,
          reviewCount: 156,
          brand: 'Apple',
          stock: 6,
          specifications: {
            'Chip': 'Apple M3',
            'Pantalla': '24" Retina 4.5K',
            'Memoria': '8GB unificada',
            'Almacenamiento': '256GB SSD',
          },
        },
      ],
      2: [ // Samsung
        {
          id: 1,
          name: 'Galaxy S24 Ultra',
          description: 'Pantalla 6.8" QHD+, S Pen incluido, Cámara 200MP con IA integrada. El smartphone Android más potente del mercado.',
          price: 5499000,
          image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop',
          rating: 4.7,
          reviewCount: 428,
          brand: 'Samsung',
          stock: 22,
          discount: 8,
          specifications: {
            'Procesador': 'Snapdragon 8 Gen 3',
            'Pantalla': '6.8" Dynamic AMOLED 2X',
            'Cámara': '200MP + 50MP + 12MP + 10MP',
            'Batería': '5000mAh',
          },
        },
        {
          id: 2,
          name: 'Galaxy Z Fold 5',
          description: 'Smartphone plegable, pantalla principal 7.6", Flex Mode para multitarea avanzada.',
          price: 7999000,
          image: 'https://images.unsplash.com/photo-1628744448840-55bdb2497bd4?w=400&h=300&fit=crop',
          rating: 4.6,
          reviewCount: 234,
        },
        {
          id: 3,
          name: 'Galaxy Tab S9 Ultra',
          description: 'Tablet premium 14.6", S Pen incluido, 256GB.',
          price: 4899000,
          image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&h=300&fit=crop',
          rating: 4.7,
          reviewCount: 187,
        },
        {
          id: 4,
          name: 'Galaxy Watch 6 Classic',
          description: 'Bisel giratorio, monitoreo de salud avanzado.',
          price: 1599000,
          image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400&h=300&fit=crop',
          rating: 4.5,
          reviewCount: 312,
        },
      ],
      3: [ // Sony
        {
          id: 1,
          name: 'PlayStation 5',
          description: 'Consola de nueva generación con SSD ultrarrápido y ray tracing.',
          price: 2799000,
          image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop',
          rating: 4.9,
          reviewCount: 1245,
        },
        {
          id: 2,
          name: 'WH-1000XM5',
          description: 'Audífonos con la mejor cancelación de ruido del mercado.',
          price: 1499000,
          image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=300&fit=crop',
          rating: 4.9,
          reviewCount: 867,
        },
        {
          id: 3,
          name: 'Sony A7 IV',
          description: 'Cámara mirrorless full-frame 33MP, video 4K 60fps.',
          price: 11999000,
          image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&h=300&fit=crop',
          rating: 4.8,
          reviewCount: 234,
        },
      ],
    },
    food: {
      1: [ // McDonald's
        {
          id: 1,
          name: 'Big Mac Combo',
          description: 'La hamburguesa clásica con doble carne, salsa especial y papas.',
          price: 32900,
          image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400&h=300&fit=crop',
          rating: 4.5,
          reviewCount: 2340,
        },
        {
          id: 2,
          name: 'McFlurry Oreo',
          description: 'Helado cremoso con trozos de galleta Oreo.',
          price: 12900,
          image: 'https://images.unsplash.com/photo-1579954115545-a95591f28bfc?w=400&h=300&fit=crop',
          rating: 4.7,
          reviewCount: 1890,
        },
        {
          id: 3,
          name: 'Chicken McNuggets x10',
          description: 'Nuggets de pollo crujientes con tu salsa favorita.',
          price: 24900,
          image: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=400&h=300&fit=crop',
          rating: 4.4,
          reviewCount: 1567,
        },
      ],
      2: [ // Starbucks
        {
          id: 1,
          name: 'Caramel Macchiato',
          description: 'Espresso con leche vaporizada y jarabe de vainilla.',
          price: 18900,
          image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=400&h=300&fit=crop',
          rating: 4.8,
          reviewCount: 3200,
        },
        {
          id: 2,
          name: 'Frappuccino Mocha',
          description: 'Café helado con chocolate, leche y crema batida.',
          price: 21900,
          image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=400&h=300&fit=crop',
          rating: 4.7,
          reviewCount: 2890,
        },
      ],
    },
  };

  // Determinar qué datos usar
  const stores = useMemo(() => {
    return categoryType === 'food' ? foodStores : techStores;
  }, [categoryType]);

  const productsData = useMemo(() => {
    return productsByStore[categoryType] || productsByStore.technology;
  }, [categoryType]);

  // Obtener datos de la tienda
  const store = useMemo(() => {
    return stores[storeId] || null;
  }, [storeId, stores]);

  // Obtener productos de la tienda
  const storeProducts = useMemo(() => {
    return productsData[storeId] || [];
  }, [storeId, productsData]);

  // Productos destacados (primeros 3)
  const featuredProducts = useMemo(() => {
    return storeProducts.slice(0, 3);
  }, [storeProducts]);

  // Simular carga inicial
  useEffect(() => {
    setIsLoading(true);
    setError(null);

    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [storeId, categoryType]);

  return {
    store,
    products: storeProducts,
    featuredProducts,
    isLoading,
    error: !store && !isLoading ? 'Tienda no encontrada' : null,
  };
};

export default useStoreViewModel;
