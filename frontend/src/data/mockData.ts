import { 
  Producto, 
  Tienda, 
  Sistema, 
  InfoCategoria,
  CategoriaProducto,
  CategoriaTienda,
  CategoriaSistema 
} from '../tipos';

// Ciudades del departamento de Santander, Colombia
export const ciudadesSantander = [
  'Bucaramanga',
  'Floridablanca',
  'Girón',
  'Piedecuesta',
  'Barrancabermeja',
  'San Gil',
  'Socorro',
  'Málaga',
  'Barbosa',
  'Lebrija',
  'Sabana de Torres',
  'Puerto Wilches',
  'El Carmen de Chucurí',
  'Simacota',
  'Vélez',
  'Cimitarra',
  'Charalá',
  'Mogotes',
  'Onzaga',
  'Oiba'
];

// Información de categorías
export const categoriasProductos: Record<CategoriaProducto, InfoCategoria> = {
  tecnologia: {
    id: 'tecnologia',
    nombre: 'Tecnología',
    icono: '💻',
    descripcion: 'Dispositivos electrónicos, computadores, celulares'
  },
  ropa: {
    id: 'ropa',
    nombre: 'Ropa y Accesorios',
    icono: '👕',
    descripcion: 'Vestimenta, calzado, accesorios de moda'
  },
  hogar: {
    id: 'hogar',
    nombre: 'Hogar y Jardín',
    icono: '🏠',
    descripcion: 'Muebles, decoración, herramientas para el hogar'
  },
  alimentacion: {
    id: 'alimentacion',
    nombre: 'Alimentación',
    icono: '🍕',
    descripcion: 'Comida, bebidas, productos gastronómicos'
  },
  salud: {
    id: 'salud',
    nombre: 'Salud y Belleza',
    icono: '💊',
    descripcion: 'Productos para el cuidado personal y salud'
  },
  deportes: {
    id: 'deportes',
    nombre: 'Deportes',
    icono: '⚽',
    descripcion: 'Equipos deportivos, ropa deportiva, accesorios'
  }
};

export const categoriasTiendas: Record<CategoriaTienda, InfoCategoria> = {
  local: {
    id: 'local',
    nombre: 'Tiendas Locales',
    icono: '🏪',
    descripcion: 'Comercios físicos en tu ciudad'
  },
  online: {
    id: 'online',
    nombre: 'Tiendas Online',
    icono: '🌐',
    descripcion: 'Comercios con venta por internet'
  },
  servicios: {
    id: 'servicios',
    nombre: 'Servicios',
    icono: '🔧',
    descripcion: 'Prestadores de servicios diversos'
  },
  restaurante: {
    id: 'restaurante',
    nombre: 'Restaurantes',
    icono: '🍽️',
    descripcion: 'Lugares para comer y beber'
  },
  belleza: {
    id: 'belleza',
    nombre: 'Belleza y Estética',
    icono: '💄',
    descripcion: 'Salones, spas, centros de belleza'
  },
  automotriz: {
    id: 'automotriz',
    nombre: 'Automotriz',
    icono: '🚗',
    descripcion: 'Venta y servicio de vehículos'
  }
};

export const categoriasSistemas: Record<CategoriaSistema, InfoCategoria> = {
  'generacion-ia': {
    id: 'generacion-ia',
    nombre: 'Generación con IA',
    icono: '🤖',
    descripcion: 'Herramientas de inteligencia artificial'
  },
  ecommerce: {
    id: 'ecommerce',
    nombre: 'E-commerce',
    icono: '🛒',
    descripcion: 'Plataformas de venta online'
  },
  gestion: {
    id: 'gestion',
    nombre: 'Gestión Empresarial',
    icono: '📊',
    descripcion: 'Software de administración y gestión'
  },
  marketing: {
    id: 'marketing',
    nombre: 'Marketing Digital',
    icono: '📢',
    descripcion: 'Herramientas de marketing y publicidad'
  },
  contabilidad: {
    id: 'contabilidad',
    nombre: 'Contabilidad',
    icono: '📈',
    descripcion: 'Software contable y financiero'
  },
  inventario: {
    id: 'inventario',
    nombre: 'Inventario',
    icono: '📦',
    descripcion: 'Sistemas de control de inventarios'
  }
};

// Datos de productos destacados
export const productosDestacados: Producto[] = [
  {
    id: 'prod-1',
    tipo: 'producto',
    titulo: 'iPhone 15 Pro Max 256GB',
    imagen: '/imagenes/productos/iphone-15-pro.jpg',
    precio: 4500000,
    ubicacion: 'Bucaramanga',
    calificacion: 4.8,
    destacado: true,
    fechaCreacion: new Date('2024-01-15'),
    categoria: 'tecnologia',
    descripcion: 'El último iPhone con tecnología A17 Pro y cámara de 48MP',
    tienda: {
      id: 'tienda-1',
      nombre: 'TecnoZone Bucaramanga'
    }
  },
  {
    id: 'prod-2',
    tipo: 'producto',
    titulo: 'Sofa Seccional Premium',
    imagen: '/imagenes/productos/sofa-seccional.jpg',
    precio: 2300000,
    ubicacion: 'Floridablanca',
    calificacion: 4.6,
    destacado: true,
    fechaCreacion: new Date('2024-01-12'),
    categoria: 'hogar',
    descripcion: 'Sofá seccional de 5 puestos en cuero genuino',
    tienda: {
      id: 'tienda-2',
      nombre: 'Muebles del Valle'
    }
  },
  {
    id: 'prod-3',
    tipo: 'producto',
    titulo: 'Chaqueta de Cuero Premium',
    imagen: '/imagenes/productos/chaqueta-cuero.jpg',
    precio: 450000,
    ubicacion: 'San Gil',
    calificacion: 4.7,
    destacado: true,
    fechaCreacion: new Date('2024-01-10'),
    categoria: 'ropa',
    descripcion: 'Chaqueta de cuero genuino para hombre y mujer',
    tienda: {
      id: 'tienda-3',
      nombre: 'Boutique San Gil'
    }
  },
  {
    id: 'prod-4',
    tipo: 'producto',
    titulo: 'Combo Arepa Santandereana',
    imagen: '/imagenes/productos/arepa-santandereana.jpg',
    precio: 25000,
    ubicacion: 'Socorro',
    calificacion: 4.9,
    destacado: true,
    fechaCreacion: new Date('2024-01-08'),
    categoria: 'alimentacion',
    descripcion: 'Tradicional arepa santandereana con chicharrón y hogao',
    tienda: {
      id: 'tienda-4',
      nombre: 'Sabores de Socorro'
    }
  },
  {
    id: 'prod-5',
    tipo: 'producto',
    titulo: 'Suplementos Proteína Whey',
    imagen: '/imagenes/productos/proteina-whey.jpg',
    precio: 180000,
    ubicacion: 'Barrancabermeja',
    calificacion: 4.5,
    destacado: true,
    fechaCreacion: new Date('2024-01-05'),
    categoria: 'salud',
    descripcion: 'Proteína Whey de alta calidad para deportistas',
    tienda: {
      id: 'tienda-5',
      nombre: 'FitSupplements Barranca'
    }
  }
];

// Datos de tiendas destacadas
export const tiendasDestacadas: Tienda[] = [
  {
    id: 'tienda-dest-1',
    tipo: 'tienda',
    titulo: 'Centro Comercial Digital',
    imagen: '/imagenes/tiendas/centro-comercial-digital.jpg',
    precio: 0, // Tiendas no tienen precio
    ubicacion: 'Bucaramanga',
    calificacion: 4.8,
    destacado: true,
    fechaCreacion: new Date('2023-06-15'),
    categoria: 'online',
    descripcion: 'Tu tienda online completa con más de 1000 productos',
    telefono: '+57 317 555 0001',
    horarios: '24/7 Online',
    productos: 1250
  },
  {
    id: 'tienda-dest-2',
    tipo: 'tienda',
    titulo: 'Restaurante El Fogón Llanero',
    imagen: '/imagenes/tiendas/fogon-llanero.jpg',
    precio: 0,
    ubicacion: 'Girón',
    calificacion: 4.9,
    destacado: true,
    fechaCreacion: new Date('2022-03-10'),
    categoria: 'restaurante',
    descripcion: 'Auténtica comida llanera en el corazón de Girón',
    telefono: '+57 317 555 0002',
    horarios: 'Lun-Dom: 11:00-22:00',
    productos: 85
  },
  {
    id: 'tienda-dest-3',
    tipo: 'tienda',
    titulo: 'AutoServicio Piedecuesta',
    imagen: '/imagenes/tiendas/autoservicio-piedecuesta.jpg',
    precio: 0,
    ubicacion: 'Piedecuesta',
    calificacion: 4.7,
    destacado: true,
    fechaCreacion: new Date('2021-11-20'),
    categoria: 'automotriz',
    descripcion: 'Servicio técnico especializado y repuestos originales',
    telefono: '+57 317 555 0003',
    horarios: 'Lun-Vie: 7:00-18:00, Sab: 8:00-16:00',
    productos: 340
  }
];

// Datos de sistemas destacados
export const sistemasDestacados: Sistema[] = [
  {
    id: 'sist-1',
    tipo: 'sistema',
    titulo: 'IA Content Generator Pro',
    imagen: '/imagenes/sistemas/ia-content-generator.jpg',
    precio: 89000, // Precio mensual
    ubicacion: 'Bucaramanga',
    calificacion: 4.8,
    destacado: true,
    fechaCreacion: new Date('2024-01-20'),
    categoria: 'generacion-ia',
    descripcion: 'Genera contenido de alta calidad con inteligencia artificial',
    caracteristicas: [
      'Generación de textos ilimitada',
      'Más de 50 plantillas',
      'Integración con redes sociales',
      'Soporte 24/7'
    ],
    tipoPlan: 'mensual'
  },
  {
    id: 'sist-2',
    tipo: 'sistema',
    titulo: 'ShopManager Plus',
    imagen: '/imagenes/sistemas/shop-manager.jpg',
    precio: 150000, // Precio mensual
    ubicacion: 'Floridablanca',
    calificacion: 4.6,
    destacado: true,
    fechaCreacion: new Date('2024-01-18'),
    categoria: 'ecommerce',
    descripcion: 'Plataforma completa para tu tienda online',
    caracteristicas: [
      'Tienda online personalizable',
      'Gestión de inventarios',
      'Pasarela de pagos integrada',
      'Analytics avanzados'
    ],
    tipoPlan: 'mensual'
  },
  {
    id: 'sist-3',
    tipo: 'sistema',
    titulo: 'ContaPlus Empresarial',
    imagen: '/imagenes/sistemas/conta-plus.jpg',
    precio: 1200000, // Precio anual
    ubicacion: 'San Gil',
    calificacion: 4.7,
    destacado: true,
    fechaCreacion: new Date('2024-01-15'),
    categoria: 'contabilidad',
    descripcion: 'Sistema contable completo para empresas',
    caracteristicas: [
      'Facturación electrónica',
      'Reportes financieros',
      'Integración bancaria',
      'Soporte contable especializado'
    ],
    tipoPlan: 'anual'
  }
];