// ============================================
// DATOS CENTRALIZADOS - CREAR PRODUCTO
// src/shared/data/CreateProduct/productData.js
// ============================================

// ==========================================
// 1. CATEGORÍAS Y OPCIONES
// ==========================================

export const productCategories = [
  { id: 1, name: 'Ropa' },
  { id: 2, name: 'Calzado' },
  { id: 3, name: 'Accesorios' },
  { id: 4, name: 'Electrónica' },
  { id: 5, name: 'Hogar' },
  { id: 6, name: 'Deportes' },
  { id: 7, name: 'Belleza' },
  { id: 8, name: 'Alimentos' },
  { id: 9, name: 'Libros' },
  { id: 10, name: 'Otros' }
];

export const productStatusOptions = [
  { value: 'publicado', label: 'Publicado' },
  { value: 'inactivo', label: 'Inactivo' },
  { value: 'agotado', label: 'Agotado' },
  { value: 'eliminado', label: 'Eliminado' }
];

// ==========================================
// 2. ESTRUCTURA DE DATOS DEL FORMULARIO
// ==========================================

export const initialProductData = {
  nombre_producto: '',
  descripcion: '',
  precio_base: '',
  cantidad: '',
  categoria: '',
  estado: 'publicado',
  images: []
};

export const exampleProductData = {
  nombre_producto: 'Camiseta de Algodón Premium',
  descripcion: 'Camiseta 100% algodón de la más alta calidad, cómoda y duradera. Perfecta para uso diario.',
  precio_base: '49900',
  cantidad: '50',
  categoria: 'Ropa',
  estado: 'publicado',
  images: []
};

// Datos de ejemplo para etiquetas simples
export const exampleSimpleTags = [
  { id: 1, content: '🎁 Envío gratuito en compras mayores a $100.000', color: '#4CAF50' },
  { id: 2, content: '🔄 Cambios y devoluciones en 30 días', color: '#2196F3' },
  { id: 3, content: '✈️ Envío a todo el país', color: '#FF9800' },
  { id: 4, content: '👕 Tallas disponibles: XS, S, M, L, XL', color: '#9C27B0' }
];

// Datos de ejemplo para detalles personalizados
export const exampleCustomDetails = [
  { 
    id: 1, 
    title: 'Material y Cuidado', 
    description: '100% algodón peinado. Lavar a máquina a 30°C, no usar blanqueador, secar a la sombra.',
    unidad: '' 
  },
  { 
    id: 2, 
    title: 'Tallas Disponibles', 
    description: 'XS (Extra Small), S (Small), M (Medium), L (Large), XL (Extra Large). Consulta nuestra guía de tallas.',
    unidad: '' 
  },
  { 
    id: 3, 
    title: 'Garantía', 
    description: 'Garantía de 6 meses contra defectos de fabricación. Contacta con nuestro servicio al cliente.',
    unidad: 'meses'
  }
];

// ==========================================
// 3. CAMPOS CALCULADOS/METADATA
// ==========================================

export const productMetadataDefaults = {
  calificacion_promedio: 0,
  total_valoraciones: 0,
  fecha_cambio: () => new Date().toISOString(),
  created_at: () => new Date().toISOString(),
  updated_at: () => new Date().toISOString()
};

// ==========================================
// 4. CONFIGURACIONES Y LÍMITES
// ==========================================

export const productConfig = {
  // Límites de caracteres
  maxLength: {
    nombre_producto: 50,
    descripcion: 500,
    simpleTag: 100,
    detailTitle: 50,
    detailDescription: 200
  },
  
  // Límites numéricos
  limits: {
    maxImageSize: 5 * 1024 * 1024, // 5MB en bytes
    maxImageSizeMB: 5,
    minPrice: 0,
    minQuantity: 0
  },
  
  // Tipos de archivo permitidos
  allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp']
};

// ==========================================
// 5. PLACEHOLDERS
// ==========================================

export const placeholders = {
  // BasicInfoSection
  nombre_producto: 'Ej: Camiseta de algodón, Zapatos deportivos...',
  descripcion: 'Describe las características, beneficios y usos del producto...',
  precio_base: '49900',
  cantidad: '50',
  
  // SimpleTagsSection
  simpleTag: 'Ej: Envío gratuito, Cambios en 30 días, Productos artesanales...',
  
  // CustomDetailsSection
  detailTitle: 'Ej: Material, Garantía, Tallas...',
  detailDescription: 'Describe este detalle específico...'
};

// ==========================================
// 6. TEXTOS DE AYUDA (HINTS)
// ==========================================

export const helpTexts = {
  // BasicInfoSection
  nombre_producto: 'Nombre descriptivo (máx. 50 caracteres)',
  estado: 'Publicado: Visible para clientes | Inactivo: Solo visible para ti',
  
  // SimpleTagsSection
  simpleTags: 'Agrega información adicional que quieras destacar sobre tu producto',
  
  // CustomDetailsSection
  customDetails: 'Crea cajitas con título y descripción para agregar información adicional',
  detailTitle: (length) => `${length}/50`,
  detailDescription: (length) => `${length}/200`
};

// ==========================================
// 7. MENSAJES DE VALIDACIÓN
// ==========================================

export const validationMessages = {
  // Etiquetas simples
  simpleTag: {
    empty: 'Por favor ingresa un texto para la etiqueta informativa'
  },
  
  // Detalles personalizados
  customDetail: {
    emptyTitle: 'Por favor ingresa un título para el detalle',
    emptyDescription: 'Por favor ingresa una descripción para el detalle'
  },
  
  // Imágenes
  image: {
    tooLarge: '⚠️ La imagen es demasiado grande. Máximo 5MB.',
    invalidType: '⚠️ Por favor, sube solo imágenes.'
  },
  
  // Campos del formulario
  form: {
    nombre_producto: 'El nombre del producto es requerido',
    descripcion: 'La descripción es requerida',
    precio_base: 'El precio es requerido',
    precio_invalid: 'El precio debe ser mayor a 0',
    cantidad: 'La cantidad es requerida',
    cantidad_invalid: 'La cantidad no puede ser negativa',
    categoria: 'La categoría es requerida'
  },
  
  // Mensajes generales
  general: {
    noStore: '⚠️ No tienes una tienda creada. Primero crea una tienda.',
    errorCreating: '❌ Error al crear el producto. Por favor, intenta de nuevo.',
    errorList: (errors) => `⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`
  }
};

// ==========================================
// 8. LABELS Y TÍTULOS
// ==========================================

export const labels = {
  // Secciones
  sections: {
    basicInfo: 'Información Básica',
    simpleTags: 'Etiquetas Informativas',
    customDetails: 'Información Extra',
    images: 'Imágenes del Producto',
    summary: 'Resumen del Producto'
  },
  
  // Campos
  fields: {
    nombre_producto: 'Nombre del Producto *',
    descripcion: 'Descripción *',
    precio_base: 'Precio (COP) *',
    cantidad: 'Cantidad en Stock *',
    categoria: 'Categoría *',
    estado: 'Estado del Producto',
    detailTitle: 'Título del Detalle *',
    detailDescription: 'Descripción *'
  },
  
  // Botones
  buttons: {
    add: '➕ Agregar',
    addDetail: '➕ Agregar Detalle',
    remove: '×',
    submit: 'Crear Producto',
    fillExample: 'Llenar con Ejemplo',
    clearForm: 'Limpiar Formulario'
  },
  
  // Resumen
  summary: {
    price: 'Precio',
    stock: 'Stock',
    tags: 'Etiquetas',
    details: 'Detalles',
    name: 'Nombre',
    category: 'Categoría',
    status: 'Estado',
    images: 'Imágenes',
    imagesUploaded: (count) => `${count} subidas`,
    undefined: 'No definido',
    undefinedCategory: 'No definida'
  }
};

// ==========================================
// 9. COLORES PREDEFINIDOS PARA ETIQUETAS
// ==========================================

export const tagColors = [
  { value: '#4CAF50', label: 'Verde' },
  { value: '#2196F3', label: 'Azul' },
  { value: '#FF9800', label: 'Naranja' },
  { value: '#9C27B0', label: 'Morado' },
  { value: '#F44336', label: 'Rojo' },
  { value: '#00BCD4', label: 'Cian' },
  { value: '#FFC107', label: 'Amarillo' },
  { value: '#607D8B', label: 'Gris' }
];

// ==========================================
// 10. TIPOS DE ICONOS PARA DETALLES
// ==========================================

export const detailIconTypes = {
  ingredients: '🌿',
  delivery: '🚚',
  tips: '💡',
  default: '📋'
};

// Función auxiliar para detectar el tipo de icono basado en el título
export const getIconTypeFromTitle = (title) => {
  const titleLower = title.toLowerCase();
  if (titleLower.includes('ingrediente') || titleLower.includes('material') || titleLower.includes('composición')) {
    return 'ingredients';
  } else if (titleLower.includes('entrega') || titleLower.includes('envío') || titleLower.includes('tiempo')) {
    return 'delivery';
  } else if (titleLower.includes('consejo') || titleLower.includes('tip') || titleLower.includes('recomendación')) {
    return 'tips';
  }
  return 'default';
};