// 📊 Datos mock para estadísticas del dashboard

export const dashboardMetrics = {
  mainStats: [
    {
      id: 'total_sales',
      label: 'Ventas Totalesss',
      value: 847,
      previousValue: 634,
      change: 33.6,
      icon: '💰',
      format: 'number'
    },
    {
      id: 'total_revenue',
      label: 'Ingresosss',
      value: 125840,
      previousValue: 89560,
      change: 40.5,
      icon: '💵',
      format: 'currency'
    },
    {
      id: 'store_visits',
      label: 'Visitas a la tiendasss',
      value: 8947,
      previousValue: 7234,
      change: 23.7,
      icon: '👥',
      format: 'number'
    },
    {
      id: 'conversion_rate',
      label: 'Tasa de Conversiónsss',
      value: 9.46,
      previousValue: 8.77,
      change: 7.9,
      icon: '📊',
      format: 'percentage'
    },
    {
      id: 'avg_order_value',
      label: 'Valor Promedio Orden',
      value: 148.60,
      previousValue: 141.30,
      change: 5.2,
      icon: '🛒',
      format: 'currency'
    },
    {
      id: 'total_products',
      label: 'Productos Activos',
      value: 127,
      previousValue: 118,
      change: 7.6,
      icon: '📦',
      format: 'number'
    },
    {
      id: 'customer_satisfaction',
      label: 'Satisfacción Cliente',
      value: 4.8,
      previousValue: 4.6,
      change: 4.3,
      icon: '⭐',
      format: 'rating'
    },
    {
      id: 'return_customers',
      label: 'Clientes Recurrentes',
      value: 68.5,
      previousValue: 62.1,
      change: 10.3,
      icon: '🔄',
      format: 'percentage'
    }
  ],
  
  chartData: {
    salesByMonth: [
      { month: 'Ene 2024', sales: 45, revenue: 6750, visits: 1250 },
      { month: 'Feb 2024', sales: 52, revenue: 7840, visits: 1380 },
      { month: 'Mar 2024', sales: 48, revenue: 7200, visits: 1420 },
      { month: 'Abr 2024', sales: 61, revenue: 9150, visits: 1580 },
      { month: 'May 2024', sales: 58, revenue: 8700, visits: 1650 },
      { month: 'Jun 2024', sales: 73, revenue: 10950, visits: 1820 },
      { month: 'Jul 2024', sales: 85, revenue: 12750, visits: 2100 },
      { month: 'Ago 2024', sales: 92, revenue: 13800, visits: 2250 },
      { month: 'Sep 2024', sales: 78, revenue: 11700, visits: 2180 },
      { month: 'Oct 2024', sales: 89, revenue: 13350, visits: 2320 },
      { month: 'Nov 2024', sales: 105, revenue: 15750, visits: 2480 },
      { month: 'Dic 2024', sales: 124, revenue: 18600, visits: 2650 }
    ],
    
    topProducts: [
      { name: 'Smartphone Pro X1', sales: 156, revenue: 124800, category: 'Tecnología' },
      { name: 'Auriculares Bluetooth', sales: 89, revenue: 13350, category: 'Tecnología' },
      { name: 'Smartwatch Sport', sales: 67, revenue: 20100, category: 'Tecnología' },
      { name: 'Cámara Digital 4K', sales: 34, revenue: 20400, category: 'Tecnología' },
      { name: 'Tablet Ultra Slim', sales: 45, revenue: 22500, category: 'Tecnología' }
    ],
    
    deviceUsage: [
      { name: 'Móviles', value: 58.3, color: '#3b82f6' },
      { name: 'Ordenadores', value: 32.1, color: '#60a5fa' },
      { name: 'Tablets', value: 9.6, color: '#1e40af' }
    ],
    
    trafficSources: [
      { name: 'Búsqueda Orgánica', value: 42.5, color: '#10b981' },
      { name: 'Redes Sociales', value: 28.7, color: '#f59e0b' },
      { name: 'Publicidad', value: 18.2, color: '#ef4444' },
      { name: 'Directo', value: 10.6, color: '#8b5cf6' }
    ]
  },
  
  filters: {
    timeRanges: [
      { value: 'today', label: 'Hoy' },
      { value: 'yesterday', label: 'Ayer' },
      { value: 'last7days', label: 'Últimos 7 días' },
      { value: 'last30days', label: 'Últimos 30 días' },
      { value: 'last3months', label: 'Últimos 3 meses' },
      { value: 'last6months', label: 'Últimos 6 meses' },
      { value: 'lastyear', label: 'Último año' },
      { value: 'custom', label: 'Personalizado' }
    ],
    
    products: [
      { value: 'all', label: 'Todos los productos' },
      { value: 'electronics', label: 'Electrónicos' },
      { value: 'fashion', label: 'Moda' },
      { value: 'home', label: 'Hogar' },
      { value: 'beauty', label: 'Belleza' },
      { value: 'sports', label: 'Deportes' }
    ]
  }
};

export const notificationsData = [
  {
    id: 1,
    message: 'Nueva venta: Producto "Smartphone XYZ" vendido',
    time: 'Hace 5 min',
    read: false,
    type: 'sale'
  },
  {
    id: 2,
    message: 'Stock bajo: Solo quedan 3 unidades de "Camiseta Algodón"',
    time: 'Hace 15 min',
    read: false,
    type: 'inventory'
  },
  {
    id: 3,
    message: 'Nuevo comentario en "Auriculares Bluetooth"',
    time: 'Hace 1 hora',
    read: true,
    type: 'review'
  },
  {
    id: 4,
    message: 'Pago procesado: $150.00 depositado en tu cuenta',
    time: 'Hace 2 horas',
    read: false,
    type: 'payment'
  },
  {
    id: 5,
    message: 'Promoción activa: 20% descuento en Electrónicos',
    time: 'Hace 1 día',
    read: true,
    type: 'promotion'
  }
];

export const paymentHistory = [
  {
    id: 1,
    date: '2024-12-10',
    amount: 250.50,
    status: 'completed',
    method: 'Transferencia bancaria',
    description: 'Ventas semana 49/2024'
  },
  {
    id: 2,
    date: '2024-12-03',
    amount: 180.25,
    status: 'completed',
    method: 'PayPal',
    description: 'Ventas semana 48/2024'
  },
  {
    id: 3,
    date: '2024-11-26',
    amount: 320.75,
    status: 'completed',
    method: 'Transferencia bancaria',
    description: 'Ventas semana 47/2024'
  },
  {
    id: 4,
    date: '2024-11-19',
    amount: 195.00,
    status: 'pending',
    method: 'Stripe',
    description: 'Ventas semana 46/2024'
  },
  {
    id: 5,
    date: '2024-11-12',
    amount: 275.30,
    status: 'completed',
    method: 'PayPal',
    description: 'Ventas semana 45/2024'
  }
];

export const subscriptionData = {
  currentPlan: {
    name: 'Plan Emprendedor',
    price: 29.99,
    currency: 'USD',
    interval: 'mensual',
    features: [
      'Hasta 100 productos',
      'Estadísticas avanzadas',
      'Soporte prioritario',
      'Promociones ilimitadas'
    ],
    nextPayment: '2025-01-15',
    status: 'active'
  },
  
  availablePlans: [
    {
      id: 'basic',
      name: 'Plan Básico',
      price: 9.99,
      features: ['Hasta 20 productos', 'Estadísticas básicas', 'Soporte estándar']
    },
    {
      id: 'entrepreneur',
      name: 'Plan Emprendedor',
      price: 29.99,
      features: ['Hasta 100 productos', 'Estadísticas avanzadas', 'Soporte prioritario', 'Promociones ilimitadas'],
      popular: true
    },
    {
      id: 'business',
      name: 'Plan Negocio',
      price: 59.99,
      features: ['Productos ilimitados', 'Analytics completos', 'Soporte 24/7', 'API personalizada']
    }
  ]
};

// 📦 PRODUCTOS MOCK PARA EL DASHBOARD
export const dashboardProducts = [
  {
    id: 1,
 features/segmentacion-tienda
    name: 'MacBook Pro 14"',
    description: 'Potencia profesional con chip M3, perfecta para creadores de contenido y desarrolladores',
    development
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&q=80&auto=format',
    price: 8999000,
    originalPrice: 9999000,
    discount: 10,
    category: 'Tecnología',
    rating: 4.9,
    reviewCount: 245,
    clicks: 156
  },
  {
    id: 2,
    name: 'iPhone 15 Pro Max',
    description: 'El iPhone más avanzado con cámara de 48MP y titanio premium',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop&q=80&auto=format',
    price: 5499000,
 features/segmentacion-tienda
    rating: 4.87,
    reviewCount: 5323,
    clicks: 891

    originalPrice: 5999000,
    discount: 8,
    category: 'Tecnología',
    rating: 4.8,
    reviewCount: 532,
    clicks: 89
    development
  },
  {
    id: 3,
    name: 'Samsung Galaxy S24',
    description: 'Inteligencia artificial integrada, fotografía nocturna mejorada',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop&q=80&auto=format',
    price: 3899000,
    category: 'Tecnología',
    rating: 4.7,
    reviewCount: 428,
    clicks: 203
  },
  {
    id: 4,
    name: 'AirPods Pro 2',
    description: 'Cancelación de ruido adaptativa, audio espacial personalizado',
    image: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400&h=300&fit=crop&q=80&auto=format',
    price: 899000,
    originalPrice: 1099000,
    discount: 18,
    category: 'Audio',
    rating: 4.6,
    reviewCount: 315,
    clicks: 78
  },
  {
    id: 5,
    name: 'iPad Pro 12.9"',
    description: 'Chip M2, pantalla Liquid Retina XDR, ideal para diseñadores',
    image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&h=300&fit=crop&q=80&auto=format',
    price: 4599000,
    category: 'Tecnología',
    rating: 4.8,
    reviewCount: 189,
    clicks: 134
  },
  {
    id: 6,
 features/segmentacion-tienda
    name: 'PlayStation 10',

    name: 'PlayStation 5',
    description: 'Consola de nueva generación, gráficos 4K, experiencia inmersiva',
          development
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&q=80&auto=format',
    price: 2299000,
    originalPrice: 2599000,
    discount: 12,
    category: 'Gaming',
    rating: 4.9,
    reviewCount: 672,
    clicks: 298
  },
  {
    id: 7,
    name: 'Apple Watch Series 9',
    image: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=400&h=300&fit=crop&q=80&auto=format',
    price: 1899000,
    rating: 4.7,
    reviewCount: 284,
    clicks: 142
  },
  {
    id: 8,
    name: 'Dell XPS 15',
    image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=400&h=300&fit=crop&q=80&auto=format',
    price: 6499000,
    rating: 4.6,
    reviewCount: 198,
    clicks: 112
  },
  {
    id: 9,
    name: 'Sony WH-1000XM5',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&h=300&fit=crop&q=80&auto=format',
    price: 1299000,
    rating: 4.8,
    reviewCount: 456,
    clicks: 189
  },
  {
    id: 10,
    name: 'GoPro HERO 12',
    image: 'https://images.unsplash.com/photo-1519638399535-1b036603ac77?w=400&h=300&fit=crop&q=80&auto=format',
    price: 1899000,
    rating: 4.7,
    reviewCount: 267,
    clicks: 98
  },
  {
    id: 11,
    name: 'Nintendo Switch OLED',
    image: 'https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=400&h=300&fit=crop&q=80&auto=format',
    price: 1599000,
    rating: 4.8,
    reviewCount: 543,
    clicks: 234
  },
  {
    id: 12,
    name: 'DJI Mini 4 Pro',
    image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400&h=300&fit=crop&q=80&auto=format',
    price: 3299000,
    rating: 4.9,
    reviewCount: 167,
    clicks: 145
  },
  {
    id: 13,
    name: 'Canon EOS R6',
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=400&h=300&fit=crop&q=80&auto=format',
    price: 8999000,
    rating: 4.9,
    reviewCount: 312,
    clicks: 178
  },
  {
    id: 14,
    name: 'Samsung Galaxy Tab S9',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&h=300&fit=crop&q=80&auto=format',
    price: 3199000,
    rating: 4.6,
    reviewCount: 223,
    clicks: 156
  },
  {
    id: 15,
    name: 'Logitech MX Master 3S',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=300&fit=crop&q=80&auto=format',
    price: 399000,
    rating: 4.8,
    reviewCount: 489,
    clicks: 201
  },
  {
    id: 16,
    name: 'Keychron K8 Pro',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=300&fit=crop&q=80&auto=format',
    price: 549000,
    rating: 4.7,
    reviewCount: 334,
    clicks: 167
  },
  {
    id: 17,
    name: 'LG UltraWide 34"',
    image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&h=300&fit=crop&q=80&auto=format',
    price: 2899000,
    rating: 4.8,
    reviewCount: 276,
    clicks: 189
  },
  {
    id: 18,
    name: 'Razer DeathAdder V3',
    image: 'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=400&h=300&fit=crop&q=80&auto=format',
    price: 299000,
    rating: 4.72,
    reviewCount: 412,
    clicks: 143
  },
  {
    id: 19,
    name: 'Samsung 980 Pro 2TB',
    image: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=300&fit=crop&q=80&auto=format',
    price: 899000,
    rating: 4.9,
    reviewCount: 567,
    clicks: 234
  },
  {
    id: 20,
    name: 'ASUS ROG Swift PG279Q',
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?w=400&h=300&fit=crop&q=80&auto=format',
    price: 2199000,
    rating: 4.8,
    reviewCount: 298,
    clicks: 176
  }
];