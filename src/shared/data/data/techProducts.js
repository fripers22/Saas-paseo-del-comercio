/**
 * Technology Products Catalog
 * 
 * Inventario de productos tecnológicos del centro comercial.
 * Cada producto está vinculado a una tienda mediante storeId e incluye precios, calificaciones y multimedia.
 * 
 * Estructura de cada producto:
 * - id: Identificador único del producto
 * - name: Nombre comercial del producto
 * - description: Descripción detallada con especificaciones
 * - price: Precio en pesos colombianos (COP) sin decimales
 * - image: URL de imagen optimizada desde Unsplash CDN
 *   Parámetros de optimización: w=400, h=300, fit=crop, q=80, auto=format
 * - rating: Calificación promedio del producto (0-5)
 * - reviewCount: Cantidad de reseñas del producto
 * - storeId: ID de la tienda que vende el producto (referencia a techStores)
 * 
 * @module data/techProducts
 */

// Array con todos los productos tecnológicos disponibles
export const techProducts = [
  {
    id: 1,
    name: 'MacBook Pro 14" - Chip M3 Pro de Última Generación con 18GB RAM Unificada, 512GB SSD, Pantalla Liquid Retina XDR ProMotion 120Hz - Modelo 2024 Sellado de Fábrica',
    description: 'Laptop profesional de alto rendimiento con Chip M3 Pro de última generación. 18GB de RAM unificada para multitarea fluida, almacenamiento SSD ultrarrápido de 512GB. Pantalla Liquid Retina XDR de 14.2 pulgadas con tecnología ProMotion de hasta 120Hz y brillo extremo de 1600 nits. Batería de hasta 18 horas de duración. Sistema de cámaras HD 1080p con audio de calidad estudio. El portátil más potente para profesionales creativos, desarrolladores y power users.',
    price: 8499000, // Precio en pesos colombianos
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&q=80&auto=format', // Imagen optimizada
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80',
      'https://images.unsplash.com/photo-1484788984921-03950022c9ef?w=800&q=80'
    ],
    rating: 4.9,
    reviewCount: 245,
    storeId: 1, // Pertenece a Apple (id: 1)
    stock: 8,
    detalles_adicionales: 'Chip: Apple M3 Pro (12-core CPU, 18-core GPU) | RAM: 18GB unificada | Almacenamiento: 512GB SSD | Pantalla: 14.2" Liquid Retina XDR (3024x1964) | Batería: Hasta 18 horas | Peso: 1.55 kg | Puertos: 3x Thunderbolt 4, HDMI, SD Card, MagSafe 3',
    simpleTags: [
      { id: 1, content: '🚚 Envío GRATIS a todo el país' },
      { id: 2, content: '🔄 Devolución en 14 días sin costo' },
      { id: 3, content: '🛡️ Garantía oficial Apple de 1 año' },
      { id: 4, content: '💳 Hasta 24 cuotas sin interés' },
      { id: 5, content: '✅ Producto nuevo, sellado de fábrica' },
      { id: 6, content: '🎁 AppleCare+ disponible' }
    ],
    customDetails: [
      {
        id: 1,
        title: 'Especificaciones Técnicas',
        description: 'Chip Apple M3 Pro con CPU de 12 núcleos (6 de rendimiento, 6 de eficiencia) y GPU de 18 núcleos. Neural Engine de 16 núcleos para tareas de ML. 18GB de memoria unificada LPDDR5. SSD NVMe de 512GB con velocidades de hasta 5000 MB/s. Pantalla Liquid Retina XDR con ProMotion (120Hz), True Tone, y amplia gama de colores P3. Wi-Fi 6E y Bluetooth 5.3. Cámara FaceTime HD 1080p. Sistema de audio de 6 altavoces con Spatial Audio.',
        iconType: 'default'
      },
      {
        id: 2,
        title: 'Texto Muy Corto',
        description: 'Producto 100% original.',
        iconType: 'delivery'
      },
      {
        id: 3,
        title: 'Tiempos de Entrega',
        description: 'Entrega en Bogotá y área metropolitana: 24-48 horas. Principales ciudades (Medellín, Cali, Barranquilla, Cartagena): 2-3 días hábiles. Otras ciudades: 3-5 días hábiles. Todos los envíos incluyen seguro completo y número de rastreo en tiempo real. Empaque premium Apple original sellado.',
        iconType: 'delivery'
      },
      {
        id: 4,
        title: 'Garantía',
        description: '1 año.',
        iconType: 'default'
      },
      {
        id: 5,
        title: 'Contenido del Paquete',
        description: 'MacBook Pro 14" en caja sellada de Apple, Cargador MagSafe 3 de 96W con cable trenzado de 2 metros, Cable USB-C a MagSafe 3, Documentación (Guía de inicio rápido, Información importante del producto, Pegatinas Apple), Paño de limpieza de microfibra Apple, Herramienta de expulsión de SIM (si aplica según región)',
        iconType: 'default'
      },
      {
        id: 6,
        title: 'Info Breve',
        description: 'Envío gratis.',
        iconType: 'tips'
      },
      {
        id: 7,
        title: 'Recomendaciones de Uso',
        description: 'Ideal para: Edición de video 4K/8K en Final Cut Pro o Adobe Premiere, desarrollo de software y compilación de código, diseño gráfico y 3D en Adobe Creative Suite, producción musical con Logic Pro o Ableton, machine learning y data science. Soporta hasta 2 pantallas externas 6K. Excelente para gaming AAA con gráficos medios-altos. Mantener macOS actualizado para mejor rendimiento y seguridad.',
        iconType: 'tips'
      },
      {
        id: 8,
        title: 'Sostenibilidad',
        description: 'Fabricado con aluminio 100% reciclado en el chasis. Cero emisiones de carbono en la fabricación. Libre de mercurio, BFR, PVC y berilio. Embalaje con fibra 100% reciclada. Energy Star certificado. Diseñado para durar y ser reparable. Programa de reciclaje Apple Trade In disponible.',
        iconType: 'default'
      }
    ],
    estado: 'PUBLICADO'
  },
  {
    id: 2,
    name: 'iPhone 15 Pro Max',
    description: 'Chip A17 Pro, 256GB, Titanio Natural. Cámara de 48MP con zoom óptico 5x.',
    price: 5999000,
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 532,
    storeId: 1,
  },
  {
    id: 3,
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Pantalla 6.8" QHD+, S Pen incluido, Cámara 200MP. El smartphone más avanzado.',
    price: 5499000,
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 428,
    storeId: 2,
  },
  {
    id: 4,
    name: 'Sony WH-1000XM5',
    description: 'Audífonos inalámbricos con cancelación de ruido líder en la industria. 30 horas de batería.',
    price: 1499000,
    image: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.9,
    reviewCount: 867,
    storeId: 3,
  },
  {
    id: 5,
    name: 'iPad Pro 12.9"',
    description: 'Chip M2, pantalla Liquid Retina XDR, compatible con Apple Pencil y Magic Keyboard.',
    price: 4999000,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 312,
    storeId: 1,
  },
  {
    id: 6,
    name: 'LG OLED C3 55"',
    description: 'TV OLED 4K con procesador α9 Gen6, Dolby Vision IQ y Dolby Atmos. Perfecto para gaming.',
    price: 6299000,
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 234,
    storeId: 4,
  },
  {
    id: 7,
    name: 'PlayStation 5',
    description: 'Consola de nueva generación con SSD ultrarrápido, ray tracing y audio 3D Tempest.',
    price: 2799000,
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.9,
    reviewCount: 1245,
    storeId: 3,
  },
  {
    id: 8,
    name: 'Apple Watch Ultra 2',
    description: 'El reloj más resistente de Apple. GPS de doble frecuencia, caja de titanio, 36 horas de batería.',
    price: 3699000,
    image: 'https://images.unsplash.com/photo-1434493789847-2f02dc6ca35d?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 189,
    storeId: 1,
  },
  {
    id: 9,
    name: 'Logitech MX Master 3S',
    description: 'Mouse inalámbrico ergonómico con sensor de 8000 DPI y scroll electromagnético MagSpeed.',
    price: 449000,
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 567,
    storeId: 10,
  },
  {
    id: 10,
    name: 'Samsung Galaxy Watch 6',
    description: 'Reloj inteligente con monitoreo avanzado de salud. Pantalla AMOLED, batería de 40 horas.',
    price: 1299000,
    image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.6,
    reviewCount: 234,
    storeId: 2,
  },
  {
    id: 11,
    name: 'Dell XPS 15',
    description: 'Laptop premium Intel Core i7 13th Gen, 16GB RAM, RTX 4050. Pantalla OLED 3.5K táctil.',
    price: 7499000,
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 189,
    storeId: 6,
  },
  {
    id: 12,
    name: 'Nintendo Switch OLED',
    description: 'Consola híbrida con pantalla OLED de 7 pulgadas. 64GB almacenamiento, dock mejorado.',
    price: 1699000,
    image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 567,
    storeId: 10,
  },
  {
    id: 13,
    name: 'Sony Alpha A7 IV',
    description: 'Cámara mirrorless full-frame 33MP, video 4K 60fps, estabilización 5 ejes.',
    price: 9999000,
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.9,
    reviewCount: 145,
    storeId: 3,
  },
  {
    id: 14,
    name: 'HP Pavilion Gaming 15',
    description: 'Laptop gamer AMD Ryzen 7, RTX 3050, 16GB RAM, 512GB SSD. Pantalla 144Hz.',
    price: 3999000,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.5,
    reviewCount: 312,
    storeId: 5,
  },
  {
    id: 15,
    name: 'AirPods Pro 2',
    description: 'Auriculares con cancelación activa de ruido adaptativa. Audio espacial personalizado.',
    price: 1199000,
    image: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 789,
    storeId: 1,
  },
  {
    id: 16,
    name: 'Galaxy Tab S9',
    description: 'Tablet Android premium 11 pulgadas, S Pen incluido, resistente al agua IP68.',
    price: 2899000,
    image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.6,
    reviewCount: 234,
    storeId: 2,
  },
  {
    id: 17,
    name: 'ThinkPad X1 Carbon',
    description: 'Ultrabook empresarial Intel Core i7, 16GB RAM, 1TB SSD. Certificación militar MIL-STD.',
    price: 6999000,
    image: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 156,
    storeId: 7,
  },
  {
    id: 18,
    name: 'ROG Strix G16',
    description: 'Laptop gaming Intel Core i9 14th Gen, RTX 4070, 32GB DDR5. Pantalla QHD 240Hz.',
    price: 8999000,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.9,
    reviewCount: 267,
    storeId: 8,
  },
  {
    id: 19,
    name: 'Surface Pro 9',
    description: 'Tablet 2-en-1 Intel Core i7, 16GB RAM, pantalla PixelSense 13 pulgadas táctil.',
    price: 5499000,
    image: 'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.6,
    reviewCount: 198,
    storeId: 9,
  },
  {
    id: 20,
    name: 'PlayStation VR2',
    description: 'Gafas de realidad virtual para PS5. Resolución 4K HDR, seguimiento ocular, feedback háptico.',
    price: 2499000,
    image: 'https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 345,
    storeId: 3,
  },
  {
    id: 21,
    name: 'iPad Air M2',
    description: 'Tablet con chip M2, pantalla Liquid Retina 10.9", compatible con Apple Pencil y Magic Keyboard.',
    price: 2999000,
    image: 'https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 423,
    storeId: 1,
  },
  {
    id: 22,
    name: 'LG UltraWide 34"',
    description: 'Monitor curvo QHD 3440x1440, 160Hz, FreeSync Premium. Ideal para productividad y gaming.',
    price: 2299000,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 178,
    storeId: 4,
  },
  {
    id: 23,
    name: 'Galaxy Buds2 Pro',
    description: 'Auriculares inalámbricos con cancelación de ruido inteligente. Audio Hi-Fi de 24 bits.',
    price: 849000,
    image: 'https://images.unsplash.com/photo-1590658165737-15a047b7a0c4?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.6,
    reviewCount: 512,
    storeId: 2,
  },
  {
    id: 24,
    name: 'HP LaserJet Pro',
    description: 'Impresora láser monocromática, Wi-Fi, impresión dúplex automática. 40 ppm.',
    price: 1299000,
    image: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.5,
    reviewCount: 234,
    storeId: 5,
  },
  {
    id: 25,
    name: 'ZenBook 14 OLED',
    description: 'Ultrabook Intel Core i5 13th Gen, pantalla OLED 2.8K, 16GB RAM. Ultraligero 1.39kg.',
    price: 4299000,
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 289,
    storeId: 8,
  },
  {
    id: 26,
    name: 'Joy-Con Set Nintendo',
    description: 'Par de controles inalámbricos para Switch. Colores neón azul y rojo. Vibración HD.',
    price: 349000,
    image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.5,
    reviewCount: 456,
    storeId: 10,
  },
  {
    id: 27,
    name: 'Dell UltraSharp 27"',
    description: 'Monitor profesional 4K IPS, 99% sRGB, USB-C 90W, altura ajustable.',
    price: 2799000,
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 167,
    storeId: 6,
  },
];
