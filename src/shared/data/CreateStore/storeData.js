// storeData.js - VERSIÓN CORREGIDA

import {
  IconTruckDelivery,
  IconTruck,
  IconCar,
  IconClock,
  IconCalendar,
  IconCheck,
  IconCash,
  IconCashBanknote,
  IconCoin,
  IconCoins,
  IconCurrencyDollar,
  IconCurrencyEuro,
  IconCurrencyBitcoin,
  IconCreditCard,
  IconWallet,
  IconShield,
  IconLock,
  IconLockOpen,
  IconKey,
  IconFingerprint,
  IconEye,
  IconEyeOff,
  IconBadge,
  IconAward,
  IconStar,
  IconCrown,
  IconMedal,
  IconThumbUp,
  IconHeart,
  IconMessage,
  IconMessage2,
  IconMessageCircle,
  IconHeadphones,
  IconUsers,
  IconUserPlus,
  IconUserCheck,
  IconCoffee,
  IconCake,
  IconCup,
  IconWine,
  IconPizza,
  IconBurger,
  IconFish,
  IconEgg,
  IconBread,
  IconCheese,
  IconIceCream,
  IconApple,
  IconDeviceLaptop,
  IconDeviceDesktop,
  IconDeviceTablet,
  IconDeviceTv,
  IconCamera,
  IconCpu,
  IconBattery,
  IconPlug,
  IconWifi,
  IconBluetooth,
  IconRobot,
  IconBuilding,
  IconTools,
  IconHammer,
  IconWrench,
  IconScrewdriver,
  IconBrush,
  IconScissors,
  IconDroplet,
  IconFlame,
  IconSnowflake,
  IconCloud,
  IconCloudRain,
  IconWind,
  IconBook,
  IconNotebook,
  IconPen,
  IconPencil,
  IconCalculator,
  IconBriefcase,
  IconClipboard,
  IconFile,
  IconFileText,
  IconFolder,
  IconArchive,
  IconMenu,
  IconMinus,
  IconArrowUp,
  IconArrowDown,
  IconArrowLeft,
  IconArrowRight,
  IconChevronUp,
  IconChevronLeft,
  IconChevronRight,
  IconFilter,
  IconDashboard,
  IconChartBar,
  IconChartLine,
  IconChartPie,
  IconTrendingUp,
  IconTrendingDown,
  IconAlertTriangle,
  IconHelpCircle,
  IconExclamationMark,
  IconBan,
  IconFlag,
  IconRocket,
  IconTrophy,
  IconRun,
  IconSwimming,
  IconYoga,
  IconBike,
  IconPlane,
  IconShip,
  IconBus,
  IconCalendarTime,
  IconCalendarEvent,
  IconHistory,
  IconHourglass,
  IconAlarm,
  IconBell,
  IconTag,
  IconTags,
  IconDiscount,
  IconPercentage,
  IconGift,
  IconShoppingCart,
  IconBasket,
  IconShieldCheck,
  IconCircleCheck,
  IconPhone,
  IconMail,
  IconUser,
  IconHome,
  IconDeviceMobile,
  IconSearch,
  IconSettings,
  IconX,
  IconPlus,
  IconAlertCircle,
  IconInfoCircle,
  IconMapPin,
  IconBrandWhatsapp,
  IconPhoto,
  IconReceipt,
  IconMap,
  IconBox
} from '@tabler/icons-react';


// Importar utilidad de formateo de WhatsApp
import { formatToWhatsAppURL } from '../../utils/whatsappHelpers';

// ========== ESTRUCTURA PARA GUARDAR DATOS DE USUARIOS ==========
let userStoresData = [];

// ========== CONSTANTES DE ICONOS Y COLORES ==========
export const DEFAULT_TAG_COLOR = '#3b82f6'; // Azul - visible en ambos temas

export const AVAILABLE_ICONS = [
  { id: 'truck-delivery', name: 'Envío Rápido', component: IconTruckDelivery, defaultColor: '#4CAF50' },
  { id: 'truck', name: 'Transporte', component: IconTruck, defaultColor: '#795548' },
  { id: 'car', name: 'Delivery', component: IconCar, defaultColor: '#FF5722' },
  { id: 'bike', name: 'Bicicleta', component: IconBike, defaultColor: '#00BCD4' },
  { id: 'plane', name: 'Avión', component: IconPlane, defaultColor: '#2196F3' },
  { id: 'ship', name: 'Barco', component: IconShip, defaultColor: '#3F51B5' },
  { id: 'bus', name: 'Bus', component: IconBus, defaultColor: '#FF9800' },
  { id: 'clock', name: 'Reloj', component: IconClock, defaultColor: '#00BCD4' },
  { id: 'calendar', name: 'Calendario', component: IconCalendar, defaultColor: '#FF9800' },
  { id: 'calendar-time', name: 'Horario', component: IconCalendarTime, defaultColor: '#FF9800' },
  { id: 'calendar-event', name: 'Evento', component: IconCalendarEvent, defaultColor: '#E91E63' },
  { id: 'history', name: 'Historial', component: IconHistory, defaultColor: '#795548' },
  { id: 'hourglass', name: 'Tiempo limitado', component: IconHourglass, defaultColor: '#FF5722' },
  { id: 'alarm', name: 'Alarma', component: IconAlarm, defaultColor: '#FF9800' },
  { id: 'bell', name: 'Notificación', component: IconBell, defaultColor: '#FFC107' },
  { id: 'tag', name: 'Etiqueta', component: IconTag, defaultColor: '#FF5722' },
  { id: 'tags', name: 'Etiquetas', component: IconTags, defaultColor: '#FF5722' },
  { id: 'discount', name: 'Descuento', component: IconDiscount, defaultColor: '#9C27B0' },
  { id: 'percentage', name: 'Porcentaje', component: IconPercentage, defaultColor: '#673AB7' },
  { id: 'gift', name: 'Regalo', component: IconGift, defaultColor: '#E91E63' },
  { id: 'shopping-cart', name: 'Carrito', component: IconShoppingCart, defaultColor: '#2196F3' },
  { id: 'basket', name: 'Canasta', component: IconBasket, defaultColor: '#FF9800' },
  { id: 'shield', name: 'Escudo', component: IconShield, defaultColor: '#757575' },
  { id: 'shield-check', name: 'Garantía', component: IconShieldCheck, defaultColor: '#FF9800' },
  { id: 'lock', name: 'Candado', component: IconLock, defaultColor: '#795548' },
  { id: 'lock-open', name: 'Candado abierto', component: IconLockOpen, defaultColor: '#795548' },
  { id: 'key', name: 'Llave', component: IconKey, defaultColor: '#795548' },
  { id: 'check', name: 'Check', component: IconCheck, defaultColor: '#4CAF50' },
  { id: 'circle-check', name: 'Verificado', component: IconCircleCheck, defaultColor: '#4CAF50' },
  { id: 'thumb-up', name: 'Pulgar arriba', component: IconThumbUp, defaultColor: '#4CAF50' },
  { id: 'star', name: 'Estrella', component: IconStar, defaultColor: '#FFC107' },
  { id: 'heart', name: 'Corazón', component: IconHeart, defaultColor: '#F44336' },
  { id: 'phone', name: 'Teléfono', component: IconPhone, defaultColor: '#4CAF50' },
  { id: 'mail', name: 'Correo', component: IconMail, defaultColor: '#E91E63' },
  { id: 'user', name: 'Usuario', component: IconUser, defaultColor: '#FF9800' },
  { id: 'users', name: 'Usuarios', component: IconUsers, defaultColor: '#FF9800' },
  { id: 'home', name: 'Hogar', component: IconHome, defaultColor: '#FF9800' },
  { id: 'device-mobile', name: 'Móvil', component: IconDeviceMobile, defaultColor: '#2196F3' },
  { id: 'search', name: 'Buscar', component: IconSearch, defaultColor: '#757575' },
  { id: 'settings', name: 'Configuración', component: IconSettings, defaultColor: '#757575' },
  { id: 'x', name: 'Cerrar', component: IconX, defaultColor: '#F44336' },
  { id: 'plus', name: 'Agregar', component: IconPlus, defaultColor: '#4CAF50' },
  { id: 'alert-circle', name: 'Alerta', component: IconAlertCircle, defaultColor: '#FF9800' },
  { id: 'brush', name: 'Pincel', component: IconBrush, defaultColor: '#9C27B0' },
  { id: 'info-circle', name: 'Información', component: IconInfoCircle, defaultColor: '#2196F3' },
  { id: 'map-pin', name: 'Ubicación', component: IconMapPin, defaultColor: '#F44336' },
  { id: 'whatsapp', name: 'WhatsApp', component: IconBrandWhatsapp, defaultColor: '#25D366' },
  { id: 'photo', name: 'Foto', component: IconPhoto, defaultColor: '#9C27B0' },
  { id: 'receipt', name: 'Recibo', component: IconReceipt, defaultColor: '#795548' },
  { id: 'map', name: 'Mapa', component: IconMap, defaultColor: '#4CAF50' },
  { id: 'box', name: 'Caja', component: IconBox, defaultColor: '#795548' },
];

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

export const initialBusinessDays = [
  { 
    id: 'lunes', 
    label: 'Lunes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'martes', 
    label: 'Martes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'miercoles', 
    label: 'Miércoles', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'jueves', 
    label: 'Jueves', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'viernes', 
    label: 'Viernes', 
    selected: false, 
    openTime: '09:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'sabado', 
    label: 'Sábado', 
    selected: false, 
    openTime: '10:00', 
    closeTime: '14:00',
    closed: false
  },
  { 
    id: 'domingo', 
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
  name: 'Boutique Elegante',
  description: 'Tienda especializada en moda contemporánea y accesorios exclusivos.',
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
    id: 'lunes', 
    label: 'Lunes', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'martes', 
    label: 'Martes', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'miercoles', 
    label: 'Miércoles', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'jueves', 
    label: 'Jueves', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '20:00',
    closed: false
  },
  { 
    id: 'viernes', 
    label: 'Viernes', 
    selected: true, 
    openTime: '08:00', 
    closeTime: '22:00',
    closed: false
  },
  { 
    id: 'sabado', 
    label: 'Sábado', 
    selected: true, 
    openTime: '10:00', 
    closeTime: '18:00',
    closed: false
  },
  { 
    id: 'domingo', 
    label: 'Domingo', 
    selected: false, 
    openTime: '10:00', 
    closeTime: '14:00',
    closed: true
  }
];

// ========== FUNCIONES DE MAPEO Y TRANSFORMACIÓN ==========

/**
 * Convierte un nombre de usuario o URL parcial a una URL válida de red social
 * @param {string} input - Nombre de usuario (ej: "boutique_elegante") o URL parcial
 * @param {string} platform - Plataforma (instagram, facebook, tiktok)
 * @returns {string|null} - URL válida o null si no es válido
 */
export const convertToValidURL = (input, platform) => {
  if (!input || typeof input !== 'string') return null;
  
  input = input.trim();
  if (!input) return null;

  // Si ya es una URL completa, retornarla tal cual
  if (/^https?:\/\/.+/i.test(input)) {
    return input;
  }

  // Mapear plataformas a sus URLs base
  const platformURLs = {
    instagram: 'https://instagram.com/',
    facebook: 'https://facebook.com/',
    tiktok: 'https://tiktok.com/@',
    youtube: 'https://youtube.com/',
    linkedin: 'https://linkedin.com/in/'
  };

  const baseURL = platformURLs[platform.toLowerCase()];
  
  if (!baseURL) {
    console.warn(`⚠️ Plataforma no reconocida: ${platform}`);
    return input; // Retornar como está si no se reconoce la plataforma
  }

  return `${baseURL}${input}`;
};

/**
 * Mapea el ID del día en español a su número correspondiente (1-7)
 * PostgreSQL: 1 = Lunes, 7 = Domingo
 */
export const getDiaSemanaNumero = (diaId) => {
  const diasMap = {
    'lunes': 1,
    'martes': 2,
    'miercoles': 3,
    'miércoles': 3, // Alternativa con acento
    'jueves': 4,
    'viernes': 5,
    'sabado': 6,
    'sábado': 6, // Alternativa con acento
    'domingo': 7
  };
  
  const numero = diasMap[diaId?.toLowerCase()];
  
  if (!numero) {
    console.error(`⚠️ Día no reconocido: "${diaId}". Se esperaba: lunes, martes, miércoles, jueves, viernes, sábado o domingo`);
    throw new Error(`Día inválido: ${diaId}`);
  }
  
  return numero;
};

/**
 * Extrae un string de valores que pueden ser string u objeto
 * Maneja tanto strings como objetos {url_imagen: 'url'}
 */
const getValueAsString = (value) => {
  if (!value) return null;
  if (typeof value === 'string') return value.trim();
  if (typeof value === 'object' && value.url_imagen) return value.url_imagen.trim();
  return null;
};

/**
 * Transforma los datos del formulario al formato esperado por la base de datos
 */
export const mapFormDataToDatabase = (formData) => {
  // Sanitizar textos para prevenir XSS
  const sanitizarTexto = (texto) => {
    if (!texto) return texto;
    return texto
      .replace(/<script[^>]*>.*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '')
      .trim();
  };

  // Validar y preparar redes sociales como JSON
  const redesSocialesJSON = {};
  Object.entries(formData.socialMedia || {}).forEach(([key, value]) => {
    // Extraer string de forma segura (maneja objetos y strings)
    const urlValue = getValueAsString(value);
    
    if (urlValue) {
      // Si es WhatsApp, formatear automáticamente a URL wa.me
      if (key === 'whatsapp') {
        const formattedURL = formatToWhatsAppURL(urlValue);
        if (formattedURL) {
          redesSocialesJSON[key] = formattedURL;
        } else {
          console.warn(`⚠️ Número de WhatsApp inválido: ${urlValue}`);
          // No agregar si no es válido
        }
      } else {
        // Para otras redes sociales, convertir a URL válida si no lo es
        const validURL = convertToValidURL(urlValue, key);
        if (validURL) {
          redesSocialesJSON[key] = validURL;
          console.log(`✅ ${key} convertida a: ${validURL}`);
        } else {
          console.warn(`⚠️ No se pudo procesar ${key}: ${urlValue}`);
        }
      }
    }
  });

  // Validar horarios
  const horariosValidos = (formData.businessDays || [])
    .filter(day => day.selected && !day.closed)
    .map(day => {
      const diaSemana = getDiaSemanaNumero(day.id);
      
      // Validar que apertura < cierre
      const [aperturaH, aperturaM] = day.openTime.split(':').map(Number);
      const [cierreH, cierreM] = day.closeTime.split(':').map(Number);
      const aperturaMinutos = aperturaH * 60 + aperturaM;
      const cierreMinutos = cierreH * 60 + cierreM;
      
      if (aperturaMinutos >= cierreMinutos) {
        throw new Error(`Horario inválido para ${day.label}: la hora de apertura debe ser menor que la de cierre`);
      }
      
      return {
        dia_semana: diaSemana,
        apertura: day.openTime,
        cierre: day.closeTime,
        tipo_horario: 'normal',
        cerrado: false
      };
    });

  return {
    tienda: {
      nombre_tienda: sanitizarTexto(formData.name),
      descripcion: sanitizarTexto(formData.description),
      email_contacto: formData.contactEmail?.trim() || null,
      telefono_contacto: formData.contactPhone?.trim() || null,
      direccion: formData.location?.address || null,
      organizacion_id: null,
      redes_sociales: Object.keys(redesSocialesJSON).length > 0 ? redesSocialesJSON : null
    },
    imagenes: [
      // 🆕 Usar logoData si existe (tiene variantes), sino formData.logo como fallback
      (formData.logoData || formData.logo) && {
        url_imagen: formData.logoData?.url || formData.logo,
        // 🆕 Incluir variantes si están disponibles
        url_thumb: formData.logoData?.url_thumb || null,
        url_medium: formData.logoData?.url_medium || null,
        url_large: formData.logoData?.url_large || null,
        variantes: formData.logoData?.variants || null,
        tipo_imagen: 'logo',
        orden: 1,
        alt_text: `Logo de ${sanitizarTexto(formData.name)}`,
        activa: true
      },
      // 🆕 Usar bannerData si existe (tiene variantes), sino formData.banner como fallback
      (formData.bannerData || formData.banner) && {
        url_imagen: formData.bannerData?.url || formData.banner,
        // 🆕 Incluir variantes si están disponibles
        url_thumb: formData.bannerData?.url_thumb || null,
        url_medium: formData.bannerData?.url_medium || null,
        url_large: formData.bannerData?.url_large || null,
        variantes: formData.bannerData?.variants || null,
        tipo_imagen: 'banner',
        orden: 2,
        alt_text: `Banner de ${sanitizarTexto(formData.name)}`,
        activa: true
      }
    ].filter(Boolean),
    etiquetas: (formData.tags || []).slice(0, 10).map(tag => {
      const etiqueta = {
        nombre: sanitizarTexto(tag.text),
        color: tag.color,
        icono: tag.icon?.id || tag.icon
      };
      console.log('🏷️ Etiqueta mapeada:', etiqueta);
      return etiqueta;
    }),
    horarios: horariosValidos
  };
};

/**
 * Crea una tienda con todas sus relaciones en Supabase
 * @param {Object} formData - Datos del formulario
 * @param {string} userId - ID del usuario autenticado
 * @param {string} authProvider - Proveedor de autenticación (clerk/firebase)
 * @returns {Promise<Object>} - Tienda creada con todas sus relaciones
 */
export const createTiendaWithRelations = async (formData, userId, authProvider = 'clerk') => {
  try {
    // Transformar datos del formulario (sin el userId ya que se obtendrá en el backend)
    const dbData = mapFormDataToDatabase(formData, userId);

    const payload = {
      ...dbData,
      authUserId: userId,
      authProvider,
      clerkUserId: authProvider === 'clerk' ? userId : undefined,
      firebaseUserId: authProvider === 'firebase' ? userId : undefined,
    };

    // Llamar a la API route para crear la tienda, enviando IDs compatibles
    const response = await fetch('/api/tiendas/crear', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      // Si hay un error específico, devolverlo tal cual sin lanzar excepción
      if (result.errorType === 'DUPLICATE_STORE' || 
          result.errorType === 'STORE_LIMIT_REACHED' ||
          result.errorType === 'VERIFICATION_REQUIRED') {
        return result;
      }
      
      // Para otros errores, lanzar excepción con mensaje descriptivo
      throw new Error(result.error || result.message || 'Error al crear la tienda');
    }

    console.log('✅ Tienda creada exitosamente:', result.tienda);
    return result;

  } catch (error) {
    console.error('❌ Error al crear tienda:', error);
    
    // Diferenciar errores de red vs errores de validación
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      return {
        success: false,
        error: 'Error de conexión. Verifica tu internet e intenta nuevamente.'
      };
    }
    
    return {
      success: false,
      error: error.message
    };
  }
};