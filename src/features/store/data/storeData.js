
// Datos quemados para la aplicación

export const categories = [
  'Moda y Accesorios',
  'Belleza y Cuidado Personal',
  'Hogar y Decoración',
  'Tecnología',
  'Alimentos y Bebidas',
  'Arte y Manualidades',
  'Juguetes y Niños',
  'Deportes',
  'Libros y Papelería',
  'Otros'
];

export const initialBusinessDays = [
  { 
    id: 'monday', 
    label: 'Lunes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'tuesday', 
    label: 'Martes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'wednesday', 
    label: 'Miércoles', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'thursday', 
    label: 'Jueves', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'friday', 
    label: 'Viernes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'saturday', 
    label: 'Sábado', 
    selected: false, 
    openTime: '10:00', 
    closeTime: '14:00',
    closed: false
  },
  { 
    id: 'sunday', 
    label: 'Domingo', 
    selected: false, 
    openTime: '10:00', 
    closeTime: '14:00',
    closed: false
  }
];

export const initialStoreData = {
  name: '',
  description: '',
  category: '',
  logo: '',
  banner: '',
  contactEmail: '',
  contactPhone: '',
  socialMedia: {
    instagram: '',
    facebook: '',
    tiktok: '',
    whatsapp: ''
  },
  location: {
    enabled: false,
    address: '',
    coordinates: null
  }
};

export const initialAdvancedTags = [
  { id: 1, title: 'Horario de Atención', content: 'Lunes a Viernes: 9:00 - 18:00' },
  { id: 2, title: 'Métodos de Pago', content: 'Tarjeta, Efectivo, Transferencia' }
];

export const exampleStoreData = {
  name: 'Boutique de Moda Elegante',
  description: 'Tienda especializada en moda contemporánea y accesorios exclusivos.',
  category: 'Moda y Accesorios',
  logo: '',
  banner: '',
  contactEmail: 'ventas@boutiqueelegante.com',
  contactPhone: '+34 912 345 678',
  socialMedia: {
    instagram: 'boutique_elegante',
    facebook: 'BoutiqueEleganteOficial',
    tiktok: 'boutiqueelegante',
    whatsapp: '+34912345678'
  },
  location: {
    enabled: true,
    address: 'Calle Gran Vía, 123, Madrid, España',
    coordinates: null
  }
};

export const exampleSimpleTags = [
  { id: 1, content: '✓ Envío gratuito en compras superiores a 50€' },
  { id: 2, content: '✓ Cambios y devoluciones en 30 días' },
  { id: 3, content: '✓ Personal shopper disponible' },
  { id: 4, content: '✓ Regalos personalizados' }
];

export const exampleAdvancedTags = [
  { id: 1, title: '🌿 Ingredientes', content: '✓ Productos 100% naturales\n✓ Sin conservantes artificiales\n✓ Proveedores locales certificados\n✓ Trazabilidad completa de origen' },
  { id: 2, title: '🚛 Entrega Fresca', content: '• Envío en frío garantizado\n• Entrega en el mismo día\n✓ Horarios flexibles de recepción\n✓ Empaques sostenibles y reciclables' },
  { id: 3, title: '👨‍🍳 Recetas y Tips', content: '✓ Recetas exclusivas con cada compra\n✓ Videos tutoriales de preparación\n✓ Asesoramiento nutricional gratuito\n✓ Club de catas virtuales' }
];

export const exampleBusinessDays = [
  { 
    id: 'monday', 
    label: 'Lunes', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'tuesday', 
    label: 'Martes', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'wednesday', 
    label: 'Miércoles', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'thursday', 
    label: 'Jueves', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'friday', 
    label: 'Viernes', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '22:00',
    closed: false
  },
  { 
    id: 'saturday', 
    label: 'Sábado', 
    selected: true, 
    openTime: '10:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'sunday', 
    label: 'Domingo', 
    selected: false, 
    openTime: '10:00', 
    closeTime: '14:00',
    closed: true
  }
];