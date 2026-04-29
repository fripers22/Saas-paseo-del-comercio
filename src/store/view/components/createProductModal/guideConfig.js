import { helpTexts } from '../../../../shared/data/CreateProduct/productData';

export const fieldGuides = {
  nombre_producto: {
    text: 'Define un nombre claro y atractivo (3-100 caracteres) que ayude a los clientes a identificar tu producto al instante.',
    example: 'Ejemplo: “Camiseta Unisex Algodón Premium”'
  },
  descripcion: {
    text: 'Incluye materiales, beneficios y usos principales. Una descripción completa incrementa la confianza del comprador.',
    example: 'Ejemplo: “Tela 100% algodón, costuras reforzadas y ajuste relajado ideal para uso diario.”'
  },
  categoria: {
    text: 'Selecciona la categoría donde quieres que el producto aparezca dentro del catálogo general.',
    example: 'Ejemplo: Ropa > Camisetas'
  },
  estado: {
    text: helpTexts.estado,
    example: 'Ejemplo: “Publicado” si ya está disponible en la tienda.'
  },
  precio_base: {
    text: 'Precio final en pesos colombianos. Evita símbolos adicionales y usa hasta 12 dígitos.',
    example: 'Ejemplo: 89900'
  },
  cantidad: {
    text: 'Indica cuántas unidades tienes disponibles en inventario. Usa solo números enteros.',
    example: 'Ejemplo: 25'
  },
  images: {
    text: 'Sube hasta 5 imágenes (JPG, PNG o WebP) menores a 5MB. Usa fondos limpios y muestra diferentes ángulos.',
    example: 'Ejemplo: Foto frontal, lateral y detalle del producto.'
  },
  simpleTags: {
    text: helpTexts.simpleTags,
    example: 'Ejemplo: “🇨🇴 Hecho a mano en Colombia”'
  },
  customDetails: {
    text: helpTexts.customDetails,
    example: 'Ejemplo: “Material: Algodón peinado 180 g/m²”'
  },
  detailTitle: {
    text: 'Utiliza títulos cortos (máx. 50 caracteres) para cada característica destacada del producto.',
    example: 'Ejemplo: “Garantía” o “Material principal”'
  },
  detailDescription: {
    text: 'Describe con más detalle cada característica (máx. 500 caracteres) para resolver dudas frecuentes.',
    example: 'Ejemplo: “Garantía de 6 meses por defectos de fabricación.”'
  }
};

export const fieldGuideTitles = {
  nombre_producto: 'Nombre del producto',
  descripcion: 'Descripción',
  categoria: 'Categoría',
  estado: 'Estado del producto',
  precio_base: 'Precio (COP)',
  cantidad: 'Cantidad en stock',
  images: 'Galería del producto',
  simpleTags: 'Etiquetas informativas',
  customDetails: 'Características del producto',
  detailTitle: 'Título de característica',
  detailDescription: 'Detalle de característica'
};
