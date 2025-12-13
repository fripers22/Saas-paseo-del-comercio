// 📊 Datos mock para estadísticas del dashboard

export const dashboardMetrics = {
  mainStats: [
    {
      id: 'store_visits',
      label: 'Visitas a la tienda',
      value: 2847,
      previousValue: 2234,
      change: 27.4,
      icon: '🏪'
    },
    {
      id: 'most_viewed_product',
      label: 'Producto más visto',
      value: 'MacBook Pro M3',
      previousValue: 'iPhone 15 Pro',
      change: 0,
      icon: '👁️'
    },
    {
      id: 'total_product_views',
      label: 'Total visitas productos',
      value: 1623,
      previousValue: 1298,
      change: 25.0,
      icon: '📦'
    }
  ],
  
  chartData: {
    last12Months: [
      { month: 'Jul', value: 850 },
      { month: 'Ago', value: 920 },
      { month: 'Sep', value: 1100 },
      { month: 'Oct', value: 1200 },
      { month: 'Nov', value: 1380 },
      { month: 'Dic', value: 1420 },
      { month: 'Ene', value: 1350 },
      { month: 'Feb', value: 1180 },
      { month: 'Mar', value: 950 },
      { month: 'Abr', value: 850 },
      { month: 'May', value: 720 },
      { month: 'Jun', value: 650 }
    ],
    
    deviceUsage: [
      { name: 'Ordenadores', value: 45, color: '#3b82f6' },
      { name: 'Móviles', value: 35, color: '#60a5fa' },
      { name: 'Tablets', value: 20, color: '#1e40af' }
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
    name: 'MacBook Pro 14"',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.9,
    reviewCount: 245,
    clicks: 156
  },
  {
    id: 2,
    name: 'iPhone 15 Pro Max',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 532,
    clicks: 89
  },
  {
    id: 3,
    name: 'Samsung Galaxy S24',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.7,
    reviewCount: 428,
    clicks: 203
  },
  {
    id: 4,
    name: 'AirPods Pro 2',
    image: 'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.6,
    reviewCount: 315,
    clicks: 78
  },
  {
    id: 5,
    name: 'iPad Pro 12.9"',
    image: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.8,
    reviewCount: 189,
    clicks: 134
  },
  {
    id: 6,
    name: 'PlayStation 5',
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400&h=300&fit=crop&q=80&auto=format',
    rating: 4.9,
    reviewCount: 672,
    clicks: 298
  }
];