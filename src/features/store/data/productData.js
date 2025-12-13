// En: src/features/store/data/productData.js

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
  { value: 'PUBLICADO', label: 'Publicado' },
  { value: 'BORRADOR', label: 'Borrador' },
  { value: 'AGOTADO', label: 'Agotado' },
  { value: 'ELIMINADO', label: 'Eliminado' }
];

export const initialProductData = {
  nombre_producto: '',
  descripcion: '',
  precio_base: '',
  cantidad: '',
  categoria: '',
  estado: 'BORRADOR',
  detalles_adicionales: '',
  images: []
};

export const exampleProductData = {
  nombre_producto: 'Camiseta de Algodón Premium',
  descripcion: 'Camiseta 100% algodón de la más alta calidad, cómoda y duradera. Perfecta para uso diario.',
  precio_base: '49900',
  cantidad: '50',
  categoria: 'Ropa',
  estado: 'PUBLICADO',
  detalles_adicionales: 'Material: 100% algodón peinado. Tallas disponibles: XS, S, M, L, XL. Colores: Blanco, Negro, Gris, Azul Marino. Lavar a máquina a 30°C.',
  images: []
};

// Datos de ejemplo para etiquetas simples
export const exampleSimpleTags = [
  { id: 1, content: '🎁 Envío gratuito en compras mayores a $100.000' },
  { id: 2, content: '🔄 Cambios y devoluciones en 30 días' },
  { id: 3, content: '✈️ Envío a todo el país' },
  { id: 4, content: '👕 Tallas disponibles: XS, S, M, L, XL' }
];

// Datos de ejemplo para detalles personalizados
export const exampleCustomDetails = [
  { 
    id: 1, 
    title: 'Material y Cuidado', 
    description: '100% algodón peinado. Lavar a máquina a 30°C, no usar blanqueador, secar a la sombra.' 
  },
  { 
    id: 2, 
    title: 'Tallas Disponibles', 
    description: 'XS (Extra Small), S (Small), M (Medium), L (Large), XL (Extra Large). Consulta nuestra guía de tallas.' 
  },
  { 
    id: 3, 
    title: 'Garantía', 
    description: 'Garantía de 6 meses contra defectos de fabricación. Contacta con nuestro servicio al cliente.' 
  }
];