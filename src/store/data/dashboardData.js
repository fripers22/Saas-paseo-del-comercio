// 📊 Datos mock para estadísticas del dashboard
// ⚠️ IMPORTANTE: Solo métricas de CONEXIÓN, NO de ventas

export const dashboardMetrics = {
  mainStats: [
    {
      id: 'total_visualizaciones',
      label: 'Visualizaciones Totales',
      value: 8947,
      previousValue: 7234,
      change: 23.7,
      icon: '👁️',
      format: 'number',
      descripcion: 'Personas que vieron tus productos'
    },
    {
      id: 'total_contactos_whatsapp',
      label: 'Contactos WhatsApp',
      value: 847,
      previousValue: 634,
      change: 33.6,
      icon: '💬',
      format: 'number',
      descripcion: 'Personas que te contactaron'
    },
    {
      id: 'tasa_contacto',
      label: 'Tasa de Contacto',
      value: 9.46,
      previousValue: 8.77,
      change: 7.9,
      icon: '📊',
      format: 'percentage',
      descripcion: '% de usuarios que contactan después de ver'
    },
    {
      id: 'total_compartidos',
      label: 'Veces Compartido',
      value: 456,
      previousValue: 389,
      change: 17.2,
      icon: '📤',
      format: 'number',
      descripcion: 'Productos compartidos por usuarios'
    },
    {
      id: 'visitas_tienda',
      label: 'Visitas a la Tienda',
      value: 2341,
      previousValue: 2156,
      change: 8.6,
      icon: '🏪',
      format: 'number',
      descripcion: 'Personas que visitaron tu perfil'
    },
    {
      id: 'productos_activos',
      label: 'Productos Activos',
      value: 127,
      previousValue: 118,
      change: 7.6,
      icon: '📦',
      format: 'number',
      descripcion: 'Productos publicados en tu tienda'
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

// ⚠️ DEPRECADO: Productos hardcoded eliminados
// Los productos ahora se consultan desde la base de datos usando:
// import { getProductsByStore } from '@/shared/data/CardsProductos';
// 
// Para obtener productos de una tienda específica:
// const products = await getProductsByStore(storeId);
//
// Estructura de datos retornada por la BD:
// {
//   id: number,
//   nombre: string,
//   precio_base: number,
//   calificacion_promedio: number,
//   total_valoracion: number,
//   total_visualizaciones: number,
//   imagen_productos: [{ url_imagen: string, orden: number }],
//   tienda_id: number,
//   categoria_id: number
// }

export const dashboardProducts = [];

// ⚠️ NOTA: Si necesitas datos mock para desarrollo, usa:
// import { getAllProducts } from '@/shared/data/CardsProductos';
// const mockProducts = await getAllProducts({ limit: 20 });