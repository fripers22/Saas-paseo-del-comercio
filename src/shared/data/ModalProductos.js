/**
 * DATOS DE PRODUCTOS PARA MODAL
 * 
 * Estructura basada en el formulario CreateProductPage.
 * Estos datos están preparados para empalme con Supabase.
 * 
 * Campos incluidos (según formulario):
 * - id, id_tienda
 * - nombre_producto, descripcion, categoria
 * - precio_base, cantidad (stock), estado
 * - detalles_adicionales
 * - images (array)
 * - simpleTags (array de etiquetas informativas)
 * - customDetails (array de detalles personalizados)
 * - calificacion_promedio, total_valoraciones
 * - created_at, updated_at
 */

export const modalProducts = [
  {
    id: 'modal-prod-001',
    id_tienda: 'store-tech-001',
    nombre_producto: 'Laptop HP Pavilion 15.6" Intel Core i5',
    descripcion: 'Laptop de alto rendimiento ideal para trabajo y entretenimiento. Procesador Intel Core i5 de 11ª generación, 8GB de RAM DDR4, almacenamiento SSD de 256GB para velocidad óptima. Pantalla Full HD de 15.6 pulgadas con tecnología antirreflejo. Incluye Windows 11 Home pre-instalado y suite de Office. Diseño elegante y portátil, perfecto para profesionales y estudiantes.',
    precio_base: 2499900,
    precio_original: 2999900,
    descuento: 17,
    cantidad: 15,
    categoria: 'Electrónica',
    estado: 'PUBLICADO',
    detalles_adicionales: 'Procesador: Intel Core i5-1135G7 | RAM: 8GB DDR4 | Almacenamiento: 256GB SSD NVMe | Pantalla: 15.6" Full HD (1920x1080) | Gráficos: Intel Iris Xe | Batería: Hasta 8 horas de uso | Peso: 1.75 kg',
    images: [
      'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=800&q=80',
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=800&q=80',
      'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=800&q=80',
      'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=800&q=80'
    ],
    simpleTags: [
      { id: 1, content: '🚚 Envío GRATIS a todo el país' },
      { id: 2, content: '🔄 Devolución en 30 días sin costo' },
      { id: 3, content: '🛡️ Garantía oficial HP de 1 año' },
      { id: 4, content: '💳 Hasta 12 cuotas sin interés' },
      { id: 5, content: '✅ Producto nuevo, sellado de fábrica' }
    ],
    customDetails: [
      {
        id: 1,
        title: 'Especificaciones Técnicas',
        description: 'Procesador Intel Core i5-1135G7 (hasta 4.2 GHz con Intel Turbo Boost), 8GB RAM DDR4-3200MHz (expandible hasta 16GB), SSD NVMe de 256GB, Gráficos Intel Iris Xe integrados, Wi-Fi 6 y Bluetooth 5.0',
        iconType: 'default'
      },
      {
        id: 2,
        title: 'Tiempos de Entrega',
        description: 'Entrega en Bogotá: 1-2 días hábiles. Otras ciudades principales: 2-4 días hábiles. Zonas rurales: 5-7 días hábiles. Todos los envíos incluyen número de rastreo.',
        iconType: 'delivery'
      },
      {
        id: 3,
        title: 'Contenido del Paquete',
        description: 'Laptop HP Pavilion 15.6", Cargador original de 65W, Cable de poder, Manual de usuario en español, Tarjeta de garantía, Software pre-instalado (Windows 11 Home + Office 365 trial 30 días)',
        iconType: 'default'
      },
      {
        id: 4,
        title: 'Recomendaciones de Uso',
        description: 'Ideal para trabajo de oficina, navegación web, streaming de video, edición ligera de fotos y documentos. No recomendado para gaming de alta exigencia o edición de video 4K. Mantener actualizaciones de Windows para mejor rendimiento.',
        iconType: 'tips'
      }
    ],
    calificacion_promedio: 4.5,
    total_valoraciones: 128,
    created_at: '2024-12-01T10:30:00Z',
    updated_at: '2024-12-14T15:45:00Z',
    fecha_cambio: '2024-12-14T15:45:00Z'
  },
  {
    id: 'modal-prod-002',
    id_tienda: 'store-fashion-001',
    nombre_producto: 'Camiseta Básica de Algodón Premium',
    descripcion: 'Camiseta esencial de algodón 100% peinado de alta calidad. Tejido suave y transpirable que proporciona máximo confort durante todo el día. Cuello redondo reforzado que mantiene su forma tras múltiples lavados. Corte clásico unisex que se adapta perfectamente. Ideal para uso diario, combina con cualquier outfit casual o deportivo.',
    precio_base: 49900,
    precio_original: 79900,
    descuento: 38,
    cantidad: 50,
    categoria: 'Ropa',
    estado: 'PUBLICADO',
    detalles_adicionales: 'Material: 100% Algodón Peinado | Gramaje: 180 g/m² | Tallas: XS, S, M, L, XL, XXL | Colores: Blanco, Negro, Gris, Azul Marino, Verde Oliva | Fabricado en Colombia',
    images: [
      'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&q=80',
      'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&q=80',
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?w=800&q=80'
    ],
    simpleTags: [
      { id: 1, content: '👕 Tallas desde XS hasta XXL disponibles' },
      { id: 2, content: '🎨 5 colores diferentes en stock' },
      { id: 3, content: '🔄 Cambio de talla sin costo adicional' },
      { id: 4, content: '🇨🇴 Producto colombiano de calidad' },
      { id: 5, content: '💚 Algodón orgánico certificado' }
    ],
    customDetails: [
      {
        id: 1,
        title: 'Material y Composición',
        description: '100% algodón peinado de fibra larga, tejido jersey de punto. Gramaje premium de 180 g/m² que garantiza durabilidad. Pre-encogido para evitar cambios de talla. Sin mezclas sintéticas, totalmente natural y transpirable.',
        iconType: 'ingredients'
      },
      {
        id: 2,
        title: 'Guía de Tallas',
        description: 'XS (Pecho: 86-91cm), S (Pecho: 91-96cm), M (Pecho: 96-101cm), L (Pecho: 101-106cm), XL (Pecho: 106-112cm), XXL (Pecho: 112-118cm). Medidas tomadas con prenda extendida. Consulta nuestra tabla completa en las imágenes.',
        iconType: 'default'
      },
      {
        id: 3,
        title: 'Cuidado y Lavado',
        description: 'Lavar a máquina a máx 30°C con colores similares. No usar blanqueador. Secar a la sombra en posición horizontal. Planchar a temperatura media si es necesario. No lavar en seco. Evitar secadora para mantener forma original.',
        iconType: 'tips'
      },
      {
        id: 4,
        title: 'Política de Cambios',
        description: 'Aceptamos cambios de talla dentro de los 15 días posteriores a la compra. El producto debe estar sin usar, con etiquetas originales. El envío del cambio es gratuito. Proceso de cambio tarda 3-5 días hábiles.',
        iconType: 'delivery'
      }
    ],
    calificacion_promedio: 4.8,
    total_valoraciones: 342,
    created_at: '2024-11-15T08:20:00Z',
    updated_at: '2024-12-13T11:30:00Z',
    fecha_cambio: '2024-12-13T11:30:00Z'
  },
  {
    id: 'modal-prod-003',
    id_tienda: 'store-food-001',
    nombre_producto: 'Pizza Familiar Suprema (8 Porciones)',
    descripcion: 'Deliciosa pizza artesanal de 40cm con masa fermentada naturalmente por 48 horas. Cargada con pepperoni premium, jamón ahumado, champiñones frescos, pimentón rojo y verde, cebolla morada, aceitunas negras y extra queso mozzarella. Salsa de tomate casera con hierbas italianas. Horneada en horno de piedra a alta temperatura para obtener la corteza perfecta: crujiente por fuera y suave por dentro.',
    precio_base: 38900,
    precio_original: null,
    descuento: null,
    cantidad: 0, // Agotado actualmente
    categoria: 'Alimentos',
    estado: 'AGOTADO',
    detalles_adicionales: 'Tamaño: 40cm de diámetro | Porciones: 8 piezas grandes | Peso aproximado: 900g | Tiempo de preparación: 20-25 minutos | Calorías: ~2400 kcal pizza completa',
    images: [
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80',
      'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=800&q=80'
    ],
    simpleTags: [
      { id: 1, content: '⚠️ AGOTADO - Próxima disponibilidad: Lunes' },
      { id: 2, content: '🍕 Masa artesanal fermentada 48 horas' },
      { id: 3, content: '🔥 Horneada en horno de piedra' },
      { id: 4, content: '🧀 Extra queso mozzarella premium' },
      { id: 5, content: '📦 Empaque eco-friendly reciclable' }
    ],
    customDetails: [
      {
        id: 1,
        title: 'Ingredientes',
        description: 'Masa (harina de trigo, agua, sal, levadura, aceite de oliva), salsa de tomate casera, queso mozzarella, pepperoni, jamón, champiñones, pimentón rojo, pimentón verde, cebolla morada, aceitunas negras, orégano. Puede contener trazas de gluten y lácteos.',
        iconType: 'ingredients'
      },
      {
        id: 2,
        title: 'Tiempo de Entrega',
        description: 'Preparación: 20-25 minutos desde que se confirma el pedido. Entrega a domicilio en radio de 5km: 30-45 minutos. Mantiene temperatura ideal en caja térmica especial. Se recomienda consumir de inmediato para mejor experiencia.',
        iconType: 'delivery'
      },
      {
        id: 3,
        title: 'Información Nutricional',
        description: 'Por porción (1/8 de pizza): Calorías 300, Grasas 12g, Carbohidratos 35g, Proteínas 14g, Sodio 680mg. Pizza completa: ~2400 kcal. Contiene gluten y lácteos. No apto para celíacos o intolerantes a la lactosa.',
        iconType: 'default'
      },
      {
        id: 4,
        title: 'Recomendaciones',
        description: 'Servir caliente recién salida del horno. Si requiere recalentar, usar horno a 180°C por 5-7 minutos (NO microondas para mantener corteza crujiente). Acompaña perfecto con bebida fría. Ideal para compartir en familia o con amigos.',
        iconType: 'tips'
      }
    ],
    calificacion_promedio: 4.9,
    total_valoraciones: 567,
    created_at: '2024-10-20T14:00:00Z',
    updated_at: '2024-12-14T09:15:00Z',
    fecha_cambio: '2024-12-14T09:15:00Z'
  }
];

export default modalProducts;
