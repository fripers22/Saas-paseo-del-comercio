// storeData.js - VERSIÓN CORREGIDA

// ========== ESTRUCTURA PARA GUARDAR DATOS DE USUARIOS ==========
let userStoresData = [];

// ========== FUNCIONES PRINCIPALES ==========

// Cargar datos de usuarios (desde localStorage)
export const loadUserStoresData = () => {
  try {
    const savedData = localStorage.getItem('userStoresData');
    if (savedData) {
      userStoresData = JSON.parse(savedData);
      console.log('📂 Cargadas tiendas de usuario:', userStoresData.length);
    }
  } catch (error) {
    console.error('Error al cargar datos de usuarios:', error);
    userStoresData = [];
  }
  return userStoresData;
};

// Guardar datos en localStorage
export const saveUserStoresData = (data) => {
  try {
    userStoresData = data;
    localStorage.setItem('userStoresData', JSON.stringify(data));
    console.log('💾 Guardadas tiendas de usuario:', data.length);
  } catch (error) {
    console.error('Error al guardar datos de usuarios:', error);
  }
};

// Agregar una nueva tienda
export const addUserStore = (storeData) => {
  console.log('➕ Agregando nueva tienda a userStoresData');
  
  const newStore = {
    id: `user_store_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    ...storeData
  };
  
  userStoresData.push(newStore);
  saveUserStoresData(userStoresData);
  
  // También guardar individualmente para compatibilidad
  localStorage.setItem(`store_${newStore.id}`, JSON.stringify(newStore));
  
  return newStore;
};

// Obtener todas las tiendas del usuario
export const getUserStores = () => {
  return userStoresData;
};

// Obtener una tienda específica por ID
export const getUserStore = (storeId) => {
  return userStoresData.find(store => store.id === storeId);
};

// Actualizar una tienda existente
export const updateUserStore = (storeId, updatedData) => {
  const index = userStoresData.findIndex(store => store.id === storeId);
  if (index !== -1) {
    userStoresData[index] = {
      ...userStoresData[index],
      ...updatedData,
      updatedAt: new Date().toISOString()
    };
    saveUserStoresData(userStoresData);
    return userStoresData[index];
  }
  return null;
};

// Eliminar una tienda
export const deleteUserStore = (storeId) => {
  userStoresData = userStoresData.filter(store => store.id !== storeId);
  saveUserStoresData(userStoresData);
  
  // También eliminar individualmente
  localStorage.removeItem(`store_${storeId}`);
};

// Limpiar todas las tiendas
export const clearAllUserStores = () => {
  // Primero, eliminar todas las tiendas individuales del localStorage
  userStoresData.forEach(store => {
    localStorage.removeItem(`store_${store.id}`);
    localStorage.removeItem(`products_${store.id}`);
  });
  
  // Limpiar el array
  userStoresData = [];
  saveUserStoresData(userStoresData);
  
  // También limpiar la clave 'userStores' por si acaso
  localStorage.removeItem('userStores');
  
  console.log('🧹 Todas las tiendas de usuario han sido eliminadas');
};

// ========== FUNCIONES PARA FORMULARIO EN PROGRESO ==========
export const saveFormInProgress = (formData) => {
  try {
    localStorage.setItem('form_in_progress', JSON.stringify({
      ...formData,
      lastSaved: new Date().toISOString()
    }));
    console.log('📝 Formulario en progreso guardado');
  } catch (error) {
    console.error('Error al guardar formulario en progreso:', error);
  }
};

export const loadFormInProgress = () => {
  try {
    const savedForm = localStorage.getItem('form_in_progress');
    if (savedForm) {
      console.log('📝 Formulario en progreso cargado');
      return JSON.parse(savedForm);
    }
  } catch (error) {
    console.error('Error al cargar formulario en progreso:', error);
  }
  return null;
};

export const clearFormInProgress = () => {
  localStorage.removeItem('form_in_progress');
  console.log('🧹 Formulario en progreso limpiado');
};

// ========== DATOS DE EJEMPLO ==========
export const categories = [
  'Moda y Accesorioss',
  'Belleza y Cuidado Personale',
  'Hogar y Decoracióne',
  'Tecnología',
  'Alimentos y Bebidasscf',
  'Arte y Manualidadesfew',
  'Juguetes y Niñosfeew',
  'Deportes',
  'Libros y Papelería',
  'Otros'
];

export const initialBusinessDays = [
  { 
    id: 'mondaye', 
    label: 'Lunes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'tuesdaye', 
    label: 'Martes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'wednesdaye', 
    label: 'Miércoless', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'thursday', 
    label: 'Jueveses', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'friday', 
    label: 'Vierneess', 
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
  name: 'Boutique ',
  description: 'Tienda especializada en moda contemporánea y accesorios exclusivos.',
  category: 'Moda y Accesorios',
  logo: '',
  banner: '',
  contactEmail: 'ventas@boutiqueelegante.comm',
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
  { 
    iconId: 'truck-delivery', 
    text: '✓ Envío gratuito en compras superiores a 50€',
    color: '#4CAF50',
    iconDefaultColor: '#4CAF50'
  },
  { 
    iconId: 'clock', 
    text: '✓ Cambios y devoluciones en 30 días',
    color: '#2196F3',
    iconDefaultColor: '#2196F3'
  },
  { 
    iconId: 'shield-check', 
    text: '✓ Personal shopper disponible',
    color: '#FF9800',
    iconDefaultColor: '#FF9800'
  },
  { 
    iconId: 'gift', 
    text: '✓ Regalos personalizados',
    color: '#E91E63',
    iconDefaultColor: '#E91E63'
  }
];

export const exampleAdvancedTags = [
  { id: 1, title: '🌿 Ingredientes', content: '✓ Productos 100% naturales\n✓ Sin conservantes artificiales\n✓ Proveedores locales certificados\n✓ Trazabilidad completa de origen' },
  { id: 2, title: '🚛 Entrega Fresca', content: '• Envío en frío garantizado\n• Entrega en el mismo día\n✓ Horarios flexibles de recepción\n✓ Empaques sostenibles y reciclables' },
  { id: 3, title: '👨‍🍳 Recetas y Tips', content: '✓ Recetas exclusivas con cada compra\n✓ Videos tutoriales de preparación\n✓ Asesoramiento nutricional gratuito\n✓ Club de catas virtuales' }
];

export const exampleBusinessDays = [
  { 
    id: 'monday', 
    label: 'Lunesss', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'tuesday', 
    label: 'Martesssss', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'wednesday', 
    label: 'Miérscosssles', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'thursday', 
    label: 'Juesssves', 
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