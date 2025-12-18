 'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';

// ========== IMPORTS DE ICONOS SEGUROS ==========
import {
  IconTruckDelivery,
  IconTruck,
  IconCar,
  IconClock,
  IconCalendar,
  IconTag,
  IconGift,
  IconShoppingCart,
  IconShieldCheck,
  IconCheck,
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
  IconPackage,
  IconTrash,
  IconInfoCircle,
  IconMapPin,
  IconBrandWhatsapp,
  IconPhoto,
  IconReceipt,
  IconSun,
  IconBike,
  IconPlane,
  IconShip,
  IconBus,
  IconMap,
  IconBox,
  IconCalendarTime,
  IconHistory,
  IconHourglass,
  IconAlarm,
  IconBell,
  IconCalendarEvent,
  IconTags,
  IconDiscount,
  IconPercentage,
  IconBasket,
  IconReceipt2,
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
  IconBrush, // ← ESTE ES EL QUE SÍ EXISTE (IconPaintBrush no existe)
  IconScissors,
  IconDroplet,
  IconFlame,
  IconSnowflake,
  IconMoon,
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
  IconChevronDown,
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
} from '@tabler/icons-react';

// Importar los datos desde un archivo externo
import {
  categories,
  initialBusinessDays,
  initialStoreData,
  initialAdvancedTags,
  exampleStoreData,
  exampleSimpleTags,
  exampleAdvancedTags,
  exampleBusinessDays
} from '../../data/storeData'; 

// Importar el tema global
import { useTheme } from '../../../../shared/context/ThemeContext';

// ========== COLORES DISPONIBLES ==========
const AVAILABLE_COLORS = [
  // Colores principales (negro por defecto primero)
  { name: 'Negro', value: '#000000' },
  { name: 'Gris Oscuro', value: '#424242' },
  { name: 'Gris', value: '#757575' },
  { name: 'Gris Claro', value: '#BDBDBD' },
  
  // Colores del tema
  { name: 'Oro', value: 'var(--gold-accent)' },
  { name: 'Oro Claro', value: 'var(--gold-accent-light)' },
  
  // Colores estándar
  { name: 'Rojo', value: '#F44336' },
  { name: 'Rosa', value: '#E91E63' },
  { name: 'Púrpura', value: '#9C27B0' },
  { name: 'Azul Oscuro', value: '#3F51B5' },
  { name: 'Azul', value: '#2196F3' },
  { name: 'Celeste', value: '#03A9F4' },
  { name: 'Turquesa', value: '#00BCD4' },
  { name: 'Verde Agua', value: '#009688' },
  { name: 'Verde', value: '#4CAF50' },
  { name: 'Verde Claro', value: '#8BC34A' },
  { name: 'Lima', value: '#CDDC39' },
  { name: 'Amarillo', value: '#FFEB3B' },
  { name: 'Ámbar', value: '#FFC107' },
  { name: 'Naranja', value: '#FF9800' },
  { name: 'Naranja Oscuro', value: '#FF5722' },
  { name: 'Marrón', value: '#795548' },
];

// Color negro por defecto para nuevas etiquetas
const DEFAULT_TAG_COLOR = '#000000';

// ========== LISTA DE ICONOS DISPONIBLES ==========
const AVAILABLE_ICONS = [
  // 🚚 Transporte (Verificados)
  { 
    id: 'truck-delivery', 
    name: 'Envío Rápido', 
    component: IconTruckDelivery, 
    defaultColor: '#4CAF50' 
  },
  { 
    id: 'truck', 
    name: 'Transporte', 
    component: IconTruck, 
    defaultColor: '#795548' 
  },
  { 
    id: 'car', 
    name: 'Delivery', 
    component: IconCar, 
    defaultColor: '#FF5722' 
  },
  { 
    id: 'bike', 
    name: 'Bicicleta', 
    component: IconBike, 
    defaultColor: '#00BCD4' 
  },
  { 
    id: 'plane', 
    name: 'Avión', 
    component: IconPlane, 
    defaultColor: '#2196F3' 
  },
  { 
    id: 'ship', 
    name: 'Barco', 
    component: IconShip, 
    defaultColor: '#3F51B5' 
  },
  { 
    id: 'bus', 
    name: 'Bus', 
    component: IconBus, 
    defaultColor: '#FF9800' 
  },
  
  // ⏰ Tiempo (Verificados)
  { 
    id: 'clock', 
    name: 'Reloj', 
    component: IconClock, 
    defaultColor: '#00BCD4' 
  },
  { 
    id: 'calendar', 
    name: 'Calendario', 
    component: IconCalendar, 
    defaultColor: '#FF9800' 
  },
  { 
    id: 'calendar-time', 
    name: 'Horario', 
    component: IconCalendarTime, 
    defaultColor: '#FF9800' 
  },
  { 
    id: 'calendar-event', 
    name: 'Evento', 
    component: IconCalendarEvent, 
    defaultColor: '#E91E63' 
  },
  { 
    id: 'history', 
    name: 'Historial', 
    component: IconHistory, 
    defaultColor: '#795548' 
  },
  { 
    id: 'hourglass', 
    name: 'Tiempo limitado', 
    component: IconHourglass, 
    defaultColor: '#FF5722' 
  },
  { 
    id: 'alarm', 
    name: 'Alarma', 
    component: IconAlarm, 
    defaultColor: '#FF9800' 
  },
  { 
    id: 'bell', 
    name: 'Notificación', 
    component: IconBell, 
    defaultColor: '#FFC107' 
  },
  
  // 🛒 Comercio (Verificados)
  { 
    id: 'tag', 
    name: 'Etiqueta', 
    component: IconTag, 
    defaultColor: '#FF5722' 
  },
  { 
    id: 'tags', 
    name: 'Etiquetas', 
    component: IconTags, 
    defaultColor: '#FF5722' 
  },
  { 
    id: 'discount', 
    name: 'Descuento', 
    component: IconDiscount, 
    defaultColor: '#9C27B0' 
  },
  { 
    id: 'percentage', 
    name: 'Porcentaje', 
    component: IconPercentage, 
    defaultColor: '#673AB7' 
  },
  { 
    id: 'gift', 
    name: 'Regalo', 
    component: IconGift, 
    defaultColor: '#E91E63' 
  },
  { 
    id: 'shopping-cart', 
    name: 'Carrito', 
    component: IconShoppingCart, 
    defaultColor: '#2196F3' 
  },
  { 
    id: 'basket', 
    name: 'Canasta', 
    component: IconBasket, 
    defaultColor: '#FF9800' 
  },
  
  // 🛡️ Seguridad (Verificados)
  { 
    id: 'shield', 
    name: 'Escudo', 
    component: IconShield, 
    defaultColor: '#757575' 
  },
  { 
    id: 'shield-check', 
    name: 'Garantía', 
    component: IconShieldCheck, 
    defaultColor: '#FF9800' 
  },
  { 
    id: 'lock', 
    name: 'Candado', 
    component: IconLock, 
    defaultColor: '#795548' 
  },
  { 
    id: 'lock-open', 
    name: 'Candado abierto', 
    component: IconLockOpen, 
    defaultColor: '#795548' 
  },
  { 
    id: 'key', 
    name: 'Llave', 
    component: IconKey, 
    defaultColor: '#795548' 
  },
  { 
    id: 'check', 
    name: 'Check', 
    component: IconCheck, 
    defaultColor: '#4CAF50' 
  },
  { 
    id: 'circle-check', 
    name: 'Verificado', 
    component: IconCircleCheck, 
    defaultColor: '#4CAF50' 
  },
  { 
    id: 'thumb-up', 
    name: 'Pulgar arriba', 
    component: IconThumbUp, 
    defaultColor: '#4CAF50' 
  },
  { 
    id: 'star', 
    name: 'Estrella', 
    component: IconStar, 
    defaultColor: '#FFC107' 
  },
  { 
    id: 'heart', 
    name: 'Corazón', 
    component: IconHeart, 
    defaultColor: '#F44336' 
  },
  
  // 👥 Contacto (Verificados)
  { 
    id: 'phone', 
    name: 'Teléfono', 
    component: IconPhone, 
    defaultColor: '#4CAF50' 
  },
  { 
    id: 'mail', 
    name: 'Correo', 
    component: IconMail, 
    defaultColor: '#E91E63' 
  },
  { 
    id: 'user', 
    name: 'Usuario', 
    component: IconUser, 
    defaultColor: '#FF9800' 
  },
  { 
    id: 'users', 
    name: 'Usuarios', 
    component: IconUsers, 
    defaultColor: '#FF9800' 
  },
  
  // 🏠 Hogar/Tec (Verificados)
  { 
    id: 'home', 
    name: 'Hogar', 
    component: IconHome, 
    defaultColor: '#FF9800' 
  },
  { 
    id: 'device-mobile', 
    name: 'Móvil', 
    component: IconDeviceMobile, 
    defaultColor: '#2196F3' 
  },
  
  // 🎯 UI (Verificados)
  { 
    id: 'search', 
    name: 'Buscar', 
    component: IconSearch, 
    defaultColor: '#757575' 
  },
  { 
    id: 'settings', 
    name: 'Configuración', 
    component: IconSettings, 
    defaultColor: '#757575' 
  },
  { 
    id: 'x', 
    name: 'Cerrar', 
    component: IconX, 
    defaultColor: '#F44336' 
  },
  { 
    id: 'plus', 
    name: 'Agregar', 
    component: IconPlus, 
    defaultColor: '#4CAF50' 
  },
  { 
    id: 'alert-circle', 
    name: 'Alerta', 
    component: IconAlertCircle, 
    defaultColor: '#FF9800' 
  },
  
  // 🎨 Icono de pincel para editar colores
  { 
    id: 'brush', 
    name: 'Pincel', 
    component: IconBrush, 
    defaultColor: '#9C27B0' 
  },
];

export function CreateStorePage() {
  const navigate = useNavigate();
  
  // ========== USAR TEMA GLOBAL ==========
  const { isDark } = useTheme();
  
  // ========== ESTADOS ORIGINALES ==========
  const [storeData, setStoreData] = useState(initialStoreData);
  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [showSecurityModal, setShowSecurityModal] = useState(false);
  const [newStoreId, setNewStoreId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // ========== NUEVO SISTEMA DE ETIQUETAS CON ICONOS ==========
  const [tagIcon, setTagIcon] = useState(AVAILABLE_ICONS[0]);
  const [tagText, setTagText] = useState('');
  const [tagColor, setTagColor] = useState(DEFAULT_TAG_COLOR);
  const [tags, setTags] = useState([]);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [searchIcon, setSearchIcon] = useState('');
  
  // Refs para manejar clicks fuera de los pickers
  const iconPickerRef = useRef(null);
  const colorPickerRef = useRef(null);
  
  // ========== SISTEMA 2: ETIQUETAS AVANZADAS ==========
  const [advancedTags, setAdvancedTags] = useState(initialAdvancedTags);
  const [nextAdvancedTagId, setNextAdvancedTagId] = useState(3);
  
  const [addressInput, setAddressInput] = useState('');

  // ========== NUEVA ESTRUCTURA DE DÍAS - MEJORADA ==========
  const [businessDays, setBusinessDays] = useState(initialBusinessDays);

  // Horarios por defecto para aplicar
  const [defaultOpenTime, setDefaultOpenTime] = useState('08:00');
  const [defaultCloseTime, setDefaultCloseTime] = useState('22:00');

  // ========== BACKGROUND DINÁMICO SEGÚN TEMA GLOBAL ==========
  const backgroundStyle = {
    minHeight: '100vh',
    backgroundImage: isDark 
      ? 'linear-gradient(135deg, #121212 0%, #1e1e1e 100%)'
      : 'url(/assets/ImagesBackgroundHome/difuminada2.png)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative',
    transition: 'background 0.3s ease'
  };

  // ========== EFFECT PARA MANEJAR CLICS FUERA ==========
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (iconPickerRef.current && !iconPickerRef.current.contains(event.target)) {
        setShowIconPicker(false);
      }
      if (colorPickerRef.current && !colorPickerRef.current.contains(event.target)) {
        setShowColorPicker(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ========== FUNCIÓN PARA DETECTAR DATOS DE EJEMPLO ==========
  const isExampleData = () => {
    const isStoreDataExample = 
      storeData.name === exampleStoreData.name &&
      storeData.description === exampleStoreData.description &&
      storeData.category === exampleStoreData.category &&
      storeData.contactEmail === exampleStoreData.contactEmail;
    
    const isTagsExample = tags.length === exampleSimpleTags.length;
    
    const isAdvancedTagsExample = 
      advancedTags.length === exampleAdvancedTags.length &&
      advancedTags.every((tag, index) => 
        index < exampleAdvancedTags.length && 
        tag.title === exampleAdvancedTags[index].title &&
        tag.content === exampleAdvancedTags[index].content
      );
    
    const isBusinessDaysExample = businessDays.length === exampleBusinessDays.length;
    
    return isStoreDataExample && isTagsExample && 
           isAdvancedTagsExample && isBusinessDaysExample;
  };

  // ========== FUNCIONES ORIGINALES ==========
  function handleChange(e) {
    const { name, value } = e.target;
    setStoreData(prev => ({
      ...prev,
      [name]: value
    }));
  }

  const handleSocialMediaChange = (e) => {
    const { name, value } = e.target;
    setStoreData(prev => ({
      ...prev,
      socialMedia: {
        ...prev.socialMedia,
        [name]: value
      }
    }));
  };

  // ========== FUNCIONES PARA ETIQUETAS CON ICONOS ==========
  const addTag = () => {
    if (tagText.trim() === '') {
      alert('Por favor ingresa un texto para la etiqueta informativa');
      return;
    }
    
    const newTag = {
      id: Date.now(),
      icon: tagIcon,
      text: tagText.trim(),
      color: tagColor,
      iconDefaultColor: tagIcon.defaultColor
    };
    
    setTags([...tags, newTag]);
    setTagText('');
    setTagIcon(AVAILABLE_ICONS[0]);
    setTagColor(DEFAULT_TAG_COLOR);
  };

  const removeTag = (id) => {
    setTags(tags.filter(tag => tag.id !== id));
  };

  const updateTagColor = (id, newColor) => {
    if (newColor && /^#[0-9A-F]{6}$/i.test(newColor)) {
      const updatedTags = tags.map(tag => 
        tag.id === id ? { ...tag, color: newColor } : tag
      );
      setTags(updatedTags);
    }
  };

  const selectIcon = (icon) => {
    setTagIcon(icon);
    setShowIconPicker(false);
    setSearchIcon('');
  };

  // Filtrar iconos según búsqueda
  const filteredIcons = AVAILABLE_ICONS.filter(icon =>
    icon.name.toLowerCase().includes(searchIcon.toLowerCase()) ||
    icon.id.toLowerCase().includes(searchIcon.toLowerCase())
  );

  // ========== FUNCIONES PARA ETIQUETAS AVANZADAS ==========
  const addAdvancedTag = () => {
    const newTag = {
      id: nextAdvancedTagId,
      title: `Nueva Etiqueta ${nextAdvancedTagId}`,
      content: 'Contenido de la etiqueta...'
    };
    setAdvancedTags([...advancedTags, newTag]);
    setNextAdvancedTagId(nextAdvancedTagId + 1);
  };

  const removeAdvancedTag = (id) => {
    setAdvancedTags(advancedTags.filter(tag => tag.id !== id));
  };

  const updateAdvancedTagTitle = (id, newTitle) => {
    setAdvancedTags(advancedTags.map(tag => 
      tag.id === id ? { ...tag, title: newTitle } : tag
    ));
  };

  const updateAdvancedTagContent = (id, newContent) => {
    setAdvancedTags(advancedTags.map(tag => 
      tag.id === id ? { ...tag, content: newContent } : tag
    ));
  };

  // ========== FUNCIONES PARA DÍAS DE ATENCIÓN ==========
  const toggleDaySelection = (dayId) => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.id === dayId ? { 
          ...day, 
          selected: !day.selected,
          openTime: !day.selected && !day.closed ? defaultOpenTime : day.openTime,
          closeTime: !day.selected && !day.closed ? defaultCloseTime : day.closeTime
        } : day
      )
    );
  };

  const toggleDayClosed = (dayId) => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.id === dayId ? { 
          ...day, 
          closed: !day.closed,
          selected: !day.closed ? false : day.selected
        } : day
      )
    );
  };

  const applyHoursToSelectedDays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.selected && !day.closed 
          ? { 
              ...day, 
              openTime: defaultOpenTime,
              closeTime: defaultCloseTime
            } 
          : day
      )
    );
  };

  const selectAllDays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => ({ 
        ...day, 
        selected: true,
        closed: false,
        openTime: defaultOpenTime,
        closeTime: defaultCloseTime
      }))
    );
  };

  const deselectAllDays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => ({ 
        ...day, 
        selected: false 
      }))
    );
  };

  const selectWeekdays = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => {
        const isWeekday = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'].includes(day.id);
        return {
          ...day, 
          selected: isWeekday,
          closed: isWeekday ? false : day.closed,
          openTime: isWeekday ? defaultOpenTime : day.openTime,
          closeTime: isWeekday ? defaultCloseTime : day.closeTime
        };
      })
    );
  };

  const selectWeekend = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => {
        const isWeekend = ['saturday', 'sunday'].includes(day.id);
        return {
          ...day, 
          selected: isWeekend,
          closed: isWeekend ? false : day.closed,
          openTime: isWeekend ? defaultOpenTime : day.openTime,
          closeTime: isWeekend ? defaultCloseTime : day.closeTime
        };
      })
    );
  };

  const markAllClosed = () => {
    setBusinessDays(prevDays => 
      prevDays.map(day => ({ 
        ...day, 
        closed: true,
        selected: false
      }))
    );
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es demasiado grande. Máximo 5MB.');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Por favor, sube solo imágenes.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result);
        setStoreData(prev => ({
          ...prev,
          logo: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('⚠️ La imagen es demasiado grande. Máximo 5MB.');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        alert('⚠️ Por favor, sube solo imágenes.');
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result);
        setStoreData(prev => ({
          ...prev,
          banner: reader.result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleLocation = () => {
    setStoreData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        enabled: !prev.location.enabled,
        address: !prev.location.enabled ? prev.location.address : ''
      }
    }));
  };

  const searchLocation = () => {
    if (!addressInput.trim()) {
      alert('Por favor ingresa una dirección para buscar');
      return;
    }
    
    setStoreData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        address: addressInput
      }
    }));
  };

  const validateForm = () => {
    const errors = [];
    
    if (!storeData.name.trim()) {
      errors.push('El nombre de la tienda es requerido');
    }
    
    if (!storeData.description.trim()) {
      errors.push('La descripción es requerida');
    }
    
    if (!storeData.category) {
      errors.push('La categoría es requerida');
    }
    
    if (!storeData.contactEmail.trim()) {
      errors.push('El email de contacto es requerido');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(storeData.contactEmail)) {
      errors.push('El email no es válido');
    }
    
    return errors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (isExampleData()) {
      setShowSecurityModal(true);
      return;
    }
    
    const errors = validateForm();
    if (errors.length > 0) {
      alert(`⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`);
      return;
    }
    
    setLoading(true);
    
    const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
    
    if (existingStores.length > 0) {
      setShowReplaceModal(true);
      setLoading(false);
      return;
    }
    
    createNewStore();
  };

  const createNewStore = () => {
    try {
      const storeId = 'store_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      const businessDaysData = businessDays.map(day => ({
        id: day.id,
        label: day.label,
        selected: day.selected,
        closed: day.closed,
        schedule: day.closed ? 'Cerrado' : `${day.openTime} - ${day.closeTime}`,
        openTime: day.openTime,
        closeTime: day.closeTime
      }));
      
      const selectedDays = businessDays.filter(day => day.selected && !day.closed);
      const closedDays = businessDays.filter(day => day.closed);
      
      const newStore = {
        id: storeId,
        ...storeData,
        tags: tags,
        advancedTags: advancedTags,
        businessDays: businessDaysData,
        selectedDaysCount: selectedDays.length,
        closedDaysCount: closedDays.length,
        scheduleSummary: getScheduleSummary(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      localStorage.setItem(`store_${storeId}`, JSON.stringify(newStore));
      
      const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
      userStores.push(newStore);
      localStorage.setItem('userStores', JSON.stringify(userStores));
      
      localStorage.setItem(`products_${storeId}`, JSON.stringify([]));
      
      setNewStoreId(storeId);
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('Error creating store:', error);
      alert('❌ Error al crear la tienda. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleReplaceStore = () => {
    try {
      const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
      
      if (existingStores.length > 0) {
        const oldStore = existingStores[0];
        localStorage.removeItem(`store_${oldStore.id}`);
        localStorage.removeItem(`products_${oldStore.id}`);
      }
      
      createNewStore();
      setShowReplaceModal(false);
      
    } catch (error) {
      console.error('Error replacing store:', error);
      alert('❌ Error al reemplazar la tienda.');
      setShowReplaceModal(false);
    }
  };

  const fillExampleData = () => {
    setStoreData(exampleStoreData);
    const exampleTags = [
      {
        id: 1,
        icon: AVAILABLE_ICONS.find(icon => icon.id === 'truck-delivery'),
        text: 'Envío gratuito en compras mayores a $50',
        color: '#4CAF50',
        iconDefaultColor: '#4CAF50'
      },
      {
        id: 2,
        icon: AVAILABLE_ICONS.find(icon => icon.id === 'clock'),
        text: 'Cambios y devoluciones en 30 días',
        color: '#2196F3',
        iconDefaultColor: '#00BCD4'
      },
      {
        id: 3,
        icon: AVAILABLE_ICONS.find(icon => icon.id === 'shield-check'),
        text: 'Garantía de 1 año en todos los productos',
        color: '#FF9800',
        iconDefaultColor: '#FF9800'
      }
    ];
    setTags(exampleTags);
    setAdvancedTags(exampleAdvancedTags);
    setNextAdvancedTagId(5);
    setBusinessDays(exampleBusinessDays);
    setDefaultOpenTime('08:00');
    setDefaultCloseTime('20:00');
    setAddressInput('Calle Gran Vía, 123, Madrid, España');
  };

  const clearForm = () => {
    setStoreData(initialStoreData);
    setLogoPreview('');
    setBannerPreview('');
    setTags([]);
    setTagText('');
    setTagIcon(AVAILABLE_ICONS[0]);
    setTagColor(DEFAULT_TAG_COLOR);
    setAdvancedTags(initialAdvancedTags);
    setNextAdvancedTagId(3);
    setBusinessDays(initialBusinessDays);
    setDefaultOpenTime('08:00');
    setDefaultCloseTime('22:00');
    setAddressInput('');
  };

  // ========== FUNCIONES PARA MODALES ==========
  const handleGoToDashboard = () => {
    setShowSuccessModal(false);
    navigate('/dashboard');
  };

  const handleAddProducts = () => {
    setShowSuccessModal(false);
    navigate('/crear-producto');
  };

  const handleCloseSuccessModal = () => {
    setShowSuccessModal(false);
  };

  const handleCloseReplaceModal = () => {
    setShowReplaceModal(false);
  };

  const handleCloseSecurityModal = () => {
    setShowSecurityModal(false);
  };

  const handleClearAndContinue = () => {
    clearForm();
    setShowSecurityModal(false);
  };

  // Funciones auxiliares para horarios
  const selectedDaysCount = businessDays.filter(day => day.selected && !day.closed).length;
  const closedDaysCount = businessDays.filter(day => day.closed).length;
  const openDays = businessDays.filter(day => day.selected && !day.closed);

  // Función para generar el resumen de horarios
  const getScheduleSummary = () => {
    const selectedDays = businessDays.filter(day => day.selected && !day.closed);
    
    if (selectedDays.length === 0) {
      return 'No hay días seleccionados';
    }

    const scheduleMap = {};
    selectedDays.forEach(day => {
      const key = `${day.openTime}-${day.closeTime}`;
      if (!scheduleMap[key]) {
        scheduleMap[key] = [];
      }
      scheduleMap[key].push(day.label);
    });

    return Object.entries(scheduleMap).map(([schedule, days]) => {
      const [open, close] = schedule.split('-');
      return `${days.join(', ')}: ${open} - ${close}`;
    }).join(' | ');
  };

  // Formatear hora para mostrar
  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'pm' : 'am';
    const formattedHour = hour % 12 || 12;
    return `${formattedHour}:${minutes} ${ampm}`;
  };

  return (
    <div 
      className="create-store-page-background"
      style={backgroundStyle}
    >
      <div className="create-store-container">
        <div className="create-store-header">
          <h1> Crea tu Tienda Virtual</h1>
          <p>Comparte tus productos con el mundo en nuestro centro comercial virtual paseo del comercio</p>
          <div className="header-actions">
            <button 
              type="button" 
              className="btn-example"
              onClick={fillExampleData}
              title="Ver ejemplo de tienda"
            >
              <IconPackage size={18} style={{ marginRight: '8px' }} />
              Ver Ejemplo
            </button>
            <button 
              type="button" 
              className="btn-clear"
              onClick={clearForm}
              title="Limpiar formulario"
            >
              <IconTrash size={18} style={{ marginRight: '8px' }} />
              Limpiar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="create-store-form">
          <div className="form-section">
            <h2>
              <IconPackage size={24} style={{ marginRight: '10px' }} />
              Información Básica
            </h2>
            
            <div className="form-group">
              <label htmlFor="name">Nombre de la Tienda *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={storeData.name}
                onChange={handleChange}
                placeholder="Ej: Boutique Elegante, Tech Store, Dulces Artesanales..."
                required
                maxLength={50}
              />
              <small className="form-help">Elige un nombre atractivo y memorable (máx. 50 caracteres)</small>
              <div className="char-counter">
                {storeData.name.length}/50
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Descripción Corta *</label>
              <textarea
                id="description"
                name="description"
                value={storeData.description}
                onChange={handleChange}
                placeholder="Describe brevemente tu tienda en 1-2 líneas..."
                rows="2"
                required
                maxLength={200}
              />
              <small className="form-help">Descripción breve que aparecerá en listados y tarjetas</small>
              <div className="char-counter">
                {storeData.description.length}/100
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="category">Categoría *</label>
              <select
                id="category"
                name="category"
                value={storeData.category}
                onChange={handleChange}
                required
              >
                <option value="">Selecciona una categoría</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <small className="form-help">Ayuda a los clientes a encontrar tu tienda más fácilmente</small>
            </div>

            {/* ========== ETIQUETAS CON ICONOS Y COLORES ========== */}
            <div className="tags-section">
              <h3 style={{ margin: '30px 0 20px 0', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <IconTag size={22} />
                Etiquetas Informativas con Iconos
              </h3>
              
              <div className="tag-creator">
                {/* Selector de iconos */}
                <div ref={iconPickerRef} className="icon-selector-container">
                  <div 
                    className="icon-selector"
                    onClick={() => {
                      setShowIconPicker(!showIconPicker);
                      setShowColorPicker(false);
                    }}
                    style={{
                      cursor: 'pointer',
                      padding: '12px 16px',
                      background: isDark ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      minWidth: '140px',
                      border: '1px solid var(--border-color)',
                      transition: 'all 0.3s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <tagIcon.component size={20} color={tagColor} />
                      <span style={{ 
                        color: 'var(--text-primary)',
                        fontWeight: '500',
                        fontSize: '0.9rem'
                      }}>
                        {tagIcon.name}
                      </span>
                    </div>
                    <IconChevronDown size={16} color="var(--text-muted)" />
                  </div>
                  
                  {showIconPicker && (
                    <div 
                      className="icon-picker"
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        marginTop: '5px',
                        background: 'var(--card-bg-solid)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        padding: '15px',
                        zIndex: 1000,
                        width: '350px',
                        maxHeight: '400px',
                        overflowY: 'auto',
                        boxShadow: 'var(--shadow-lg)',
                      }}
                    >
                      <div style={{ marginBottom: '15px', position: 'relative' }}>
                        <IconSearch 
                          size={18} 
                          style={{
                            position: 'absolute',
                            left: '12px',
                            top: '50%',
                            transform: 'translateY(-50%)',
                            color: 'var(--text-muted)'
                          }} 
                        />
                        <input
                          type="text"
                          value={searchIcon}
                          onChange={(e) => setSearchIcon(e.target.value)}
                          placeholder="Buscar iconos..."
                          style={{
                            width: '100%',
                            padding: '10px 12px 10px 38px',
                            border: '1px solid var(--border-color)',
                            borderRadius: '8px',
                            background: 'var(--input-bg)',
                            color: 'var(--text-primary)',
                            fontSize: '0.9rem'
                          }}
                        />
                      </div>
                      
                      <div style={{ 
                        fontSize: '0.8rem', 
                        color: 'var(--text-muted)',
                        marginBottom: '10px',
                        textAlign: 'center'
                      }}>
                        {filteredIcons.length} de {AVAILABLE_ICONS.length} iconos
                      </div>
                      
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, 1fr)',
                        gap: '12px',
                        maxHeight: '300px',
                        overflowY: 'auto',
                        paddingRight: '5px'
                      }}>
                        {filteredIcons.map((icon) => {
                          const IconComponent = icon.component;
                          return (
                            <div
                              key={icon.id}
                              onClick={() => selectIcon(icon)}
                              style={{
                                padding: '12px',
                                borderRadius: '10px',
                                background: tagIcon.id === icon.id 
                                  ? 'var(--bg-tertiary)' 
                                  : 'transparent',
                                cursor: 'pointer',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                gap: '8px',
                                transition: 'all 0.2s ease',
                                border: `2px solid ${tagIcon.id === icon.id ? tagColor : 'transparent'}`,
                                position: 'relative'
                              }}
                              onMouseEnter={(e) => {
                                e.currentTarget.style.background = 'var(--bg-secondary)';
                                e.currentTarget.style.transform = 'translateY(-2px)';
                                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                              }}
                              onMouseLeave={(e) => {
                                e.currentTarget.style.background = tagIcon.id === icon.id 
                                  ? 'var(--bg-tertiary)' 
                                  : 'transparent';
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = 'none';
                              }}
                              title={icon.name}
                            >
                              <IconComponent size={22} color={tagColor} />
                              <span style={{ 
                                fontSize: '0.7rem',
                                color: 'var(--text-secondary)',
                                textAlign: 'center',
                                lineHeight: '1.2',
                                maxWidth: '100%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {icon.name}
                              </span>
                              
                              {tagIcon.id === icon.id && (
                                <div style={{
                                  position: 'absolute',
                                  top: '5px',
                                  right: '5px',
                                  width: '8px',
                                  height: '8px',
                                  borderRadius: '50%',
                                  background: tagColor,
                                  border: `2px solid var(--card-bg-solid)`
                                }} />
                              )}
                            </div>
                          );
                        })}
                      </div>
                      
                      {filteredIcons.length === 0 && (
                        <div style={{
                          textAlign: 'center',
                          padding: '20px',
                          color: 'var(--text-muted)',
                          fontSize: '0.9rem'
                        }}>
                          <IconSearch size={24} style={{ marginBottom: '10px', opacity: 0.5 }} />
                          <p>No se encontraron iconos con "{searchIcon}"</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Selector de color */}
                <div ref={colorPickerRef} className="color-selector-container">
                  <div 
                    className="color-selector"
                    onClick={() => {
                      setShowColorPicker(!showColorPicker);
                      setShowIconPicker(false);
                    }}
                    style={{
                      cursor: 'pointer',
                      padding: '12px 16px',
                      background: isDark ? 'var(--bg-tertiary)' : 'var(--bg-secondary)',
                      borderRadius: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      minWidth: '140px',
                      border: '1px solid var(--border-color)',
                      transition: 'all 0.3s ease',
                      position: 'relative'
                    }}
                    title="Cambiar color del icono"
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div 
                        style={{
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          backgroundColor: tagColor,
                          border: tagColor === '#000000' || tagColor === '#424242' 
                            ? '1px solid var(--border-color)' 
                            : 'none',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                        }}
                      />
                      <span style={{ 
                        color: 'var(--text-primary)',
                        fontWeight: '500',
                        fontSize: '0.9rem'
                      }}>
                        Color
                      </span>
                    </div>
                    <IconChevronDown size={16} color="var(--text-muted)" />
                  </div>
                  
                  {showColorPicker && (
                    <div 
                      className="color-picker"
                      style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        marginTop: '5px',
                        background: 'var(--card-bg-solid)',
                        border: '1px solid var(--border-color)',
                        borderRadius: '12px',
                        padding: '15px',
                        zIndex: 1000,
                        width: '250px',
                        maxHeight: '300px',
                        overflowY: 'auto',
                        boxShadow: 'var(--shadow-lg)',
                      }}
                    >
                      <h4 style={{ 
                        margin: '0 0 15px 0', 
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)'
                      }}>
                        Seleccionar color
                      </h4>
                      
                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(6, 1fr)',
                        gap: '8px',
                        marginBottom: '15px'
                      }}>
                        {AVAILABLE_COLORS.map((color) => (
                          <button
                            key={color.value}
                            type="button"
                            onClick={() => {
                              setTagColor(color.value);
                              setShowColorPicker(false);
                            }}
                            style={{
                              width: '30px',
                              height: '30px',
                              borderRadius: '50%',
                              backgroundColor: color.value,
                              border: tagColor === color.value 
                                ? '2px solid var(--text-primary)' 
                                : color.value === '#000000' || color.value === '#424242'
                                ? '1px solid var(--border-color)'
                                : 'none',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              padding: 0,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center'
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.transform = 'scale(1.1)';
                              e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.2)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.transform = 'scale(1)';
                              e.currentTarget.style.boxShadow = 'none';
                            }}
                            title={color.name}
                          >
                            {tagColor === color.value && (
                              <IconCheck size={12} color="#FFFFFF" />
                            )}
                          </button>
                        ))}
                      </div>
                      
                      <div style={{ marginTop: '15px' }}>
                        <label style={{
                          display: 'block',
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          marginBottom: '8px'
                        }}>
                          Color personalizado:
                        </label>
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px'
                        }}>
                          <input
                            type="color"
                            value={tagColor}
                            onChange={(e) => setTagColor(e.target.value)}
                            style={{
                              width: '40px',
                              height: '40px',
                              border: 'none',
                              borderRadius: '8px',
                              cursor: 'pointer'
                            }}
                          />
                          <input
                            type="text"
                            value={tagColor}
                            onChange={(e) => setTagColor(e.target.value)}
                            placeholder="#000000"
                            style={{
                              flex: 1,
                              padding: '8px 12px',
                              border: '1px solid var(--border-color)',
                              borderRadius: '6px',
                              background: 'var(--input-bg)',
                              color: 'var(--text-primary)',
                              fontSize: '0.9rem'
                            }}
                          />
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        onClick={() => {
                          setTagColor(DEFAULT_TAG_COLOR);
                          setShowColorPicker(false);
                        }}
                        style={{
                          width: '100%',
                          marginTop: '15px',
                          padding: '8px',
                          background: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          color: 'var(--text-primary)',
                          cursor: 'pointer',
                          fontSize: '0.85rem',
                          transition: 'all 0.2s ease'
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'var(--bg-secondary)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'var(--bg-tertiary)';
                        }}
                      >
                        <IconX size={12} style={{ marginRight: '6px' }} />
                        Restablecer a negro
                      </button>
                    </div>
                  )}
                </div>

                {/* Input de texto */}
                <div className="tag-text-input" style={{ flex: 1 }}>
                  <input
                    type="text"
                    value={tagText}
                    onChange={(e) => setTagText(e.target.value)}
                    placeholder="Ej: Envío gratuito, Cambios en 30 días, Productos artesanales..."
                    maxLength={100}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      background: 'var(--input-bg)',
                      color: 'var(--text-primary)',
                      fontSize: '0.95rem'
                    }}
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  />
                </div>

                {/* Botón para agregar */}
                <button 
                  type="button" 
                  className="btn-add-tag"
                  onClick={addTag}
                  style={{
                    padding: '12px 24px',
                    background: 'linear-gradient(135deg, var(--gold-accent), var(--gold-accent-light))',
                    color: 'var(--text-primary)',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '0.95rem',
                    fontWeight: '600',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <IconPlus size={18} />
                  Agregar
                </button>
              </div>
              
              <small className="form-help" style={{ marginTop: '10px', display: 'block' }}>
                Crea etiquetas informativas con iconos. Puedes cambiar el color del icono.
              </small>
              
              {/* Lista de etiquetas creadas */}
              {tags.length > 0 && (
                <div className="tags-list" style={{ marginTop: '25px' }}>
                  <div style={{ 
                    display: 'flex', 
                    flexWrap: 'wrap', 
                    gap: '12px',
                    alignItems: 'center',
                    justifyContent: 'flex-start'
                  }}>
                    {tags.map(tag => {
                      const IconComponent = tag.icon.component;
                      return (
                        <div 
                          key={tag.id}
                          className="tag-item"
                          style={{
                            background: 'var(--bg-tertiary)',
                            border: '1px solid var(--border-color)',
                            borderRadius: '20px',
                            padding: '10px 16px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '10px',
                            fontSize: '0.9rem',
                            color: 'var(--text-primary)',
                            transition: 'all 0.3s ease',
                            animation: 'fadeIn 0.3s ease-out',
                            maxWidth: '100%',
                            wordBreak: 'break-word',
                            whiteSpace: 'normal',
                            lineHeight: '1.3',
                            flexShrink: 0,
                            position: 'relative'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.transform = 'translateY(-2px)';
                            e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                            e.currentTarget.style.borderColor = tag.color;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.transform = 'translateY(0)';
                            e.currentTarget.style.boxShadow = 'none';
                            e.currentTarget.style.borderColor = 'var(--border-color)';
                          }}
                        >
                          <IconComponent size={18} color={tag.color} />
                          <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {tag.text}
                          </span>
                          
                          {/* Botón para editar color - CAMBIADO A IconBrush */}
                          <button 
                            type="button" 
                            className="btn-edit-color"
                            onClick={() => {
                              const newColor = prompt('Ingresa un nuevo color en hexadecimal (#RRGGBB):', tag.color);
                              updateTagColor(tag.id, newColor);
                            }}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: tag.color,
                              fontSize: '0.9rem',
                              cursor: 'pointer',
                              width: '20px',
                              height: '20px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '50%',
                              transition: 'all 0.2s ease',
                              padding: 0,
                              lineHeight: 1,
                              flexShrink: 0,
                              marginRight: '5px'
                            }}
                            title="Cambiar color"
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(0, 0, 0, 0.1)';
                              e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'none';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                          >
                            <IconBrush size={14} /> {/* ← CAMBIADO DE IconPaintBrush A IconBrush */}
                          </button>
                          
                          <button 
                            type="button" 
                            className="btn-remove-tag"
                            onClick={() => removeTag(tag.id)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--error-color)',
                              fontSize: '1.2rem',
                              cursor: 'pointer',
                              width: '20px',
                              height: '20px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              borderRadius: '50%',
                              transition: 'all 0.2s ease',
                              padding: 0,
                              lineHeight: 1,
                              flexShrink: 0
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'rgba(255, 68, 68, 0.1)';
                              e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'none';
                              e.currentTarget.style.transform = 'scale(1)';
                            }}
                          >
                            <IconX size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div style={{ 
                    marginTop: '15px', 
                    fontSize: '0.85rem', 
                    color: 'var(--text-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <IconInfoCircle size={14} color="var(--text-muted)" />
                    <span>Las etiquetas se mostrarán en la página de tu tienda</span>
                  </div>
                </div>
              )}
            </div>

            {/* ========== SECCIÓN DE HORARIOS ========== */}
            <div className="business-days-section">
              <div className="business-days-header">
                <h3>
                  <IconCalendar size={22} style={{ marginRight: '10px' }} />
                  Horarios de Atención
                </h3>
                <p>Selecciona los días de atención y configura los horarios</p>
              </div>

              <div className="days-selection-container">
                <h4>Selecciona los días de atención:</h4>
                
                <div className="days-grid">
                  {businessDays.map(day => (
                    <div 
                      key={day.id} 
                      className={`day-item ${day.selected ? 'selected' : ''} ${day.closed ? 'closed' : ''}`}
                      onClick={() => toggleDaySelection(day.id)}
                    >
                      <div className="day-content">
                        <h4 className="day-name">{day.label}</h4>
                        <div className={`day-checkbox ${day.selected ? 'selected' : ''}`}>
                          {day.selected && <IconCheck size={14} />}
                        </div>
                      </div>
                      
                      <button
                        type="button"
                        className={`day-close-btn ${day.closed ? 'closed' : ''}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleDayClosed(day.id);
                        }}
                        title={day.closed ? 'Abrir día' : 'Cerrar día'}
                      >
                        {day.closed ? <IconX size={14} /> : <IconClock size={14} />}
                      </button>
                    </div>
                  ))}
                </div>
                
                <div className="selected-days-info">
                  <span className="selected-days-count">
                    {selectedDaysCount} días seleccionados
                  </span>
                  {closedDaysCount > 0 && (
                    <span style={{ color: 'var(--error-color)' }}>
                      • {closedDaysCount} días cerrados
                    </span>
                  )}
                </div>
              </div>

              <div className="hours-config-container">
                <h4>Configurar horario para días seleccionados:</h4>
                <div className="hours-form">
                  <div className="hours-input-group">
                    <div className="time-field">
                      <label>Hora de apertura:</label>
                      <div className="time-input-wrapper">
                        <input
                          type="time"
                          className="time-input"
                          value={defaultOpenTime}
                          onChange={(e) => setDefaultOpenTime(e.target.value)}
                        />
                        <span className="time-format">{formatTime(defaultOpenTime)}</span>
                      </div>
                    </div>
                    
                    <div className="time-separator"></div>
                    
                    <div className="time-field">
                      <label>Hora de cierre:</label>
                      <div className="time-input-wrapper">
                        <input
                          type="time"
                          className="time-input"
                          value={defaultCloseTime}
                          onChange={(e) => setDefaultCloseTime(e.target.value)}
                        />
                        <span className="time-format">{formatTime(defaultCloseTime)}</span>
                      </div>
                    </div>
                  </div>
                  
                  <button 
                    type="button" 
                    className="apply-hours-btn"
                    onClick={applyHoursToSelectedDays}
                    disabled={selectedDaysCount === 0}
                  >
                    <IconCheck size={16} style={{ marginRight: '8px' }} />
                    Aplicar a {selectedDaysCount} días seleccionados
                  </button>
                  
                  <p className="hours-help">
                    El horario configurado se aplicará a todos los días seleccionados
                  </p>
                </div>
              </div>

              <div className="hours-summary-container">
                <h4>Resumen de horarios:</h4>
                
                {openDays.length > 0 ? (
                  <div className="summary-grid">
                    {openDays.map(day => (
                      <div key={day.id} className="summary-day-item">
                        <div className="summary-day-header">
                          <span className="summary-day-name">{day.label}</span>
                          <span className="summary-day-status">Activo</span>
                        </div>
                        <div className="summary-day-hours">
                          <IconClock size={14} style={{ marginRight: '5px' }} />
                          {formatTime(day.openTime)} - {formatTime(day.closeTime)}
                        </div>
                      </div>
                    ))}
                    
                    {businessDays.filter(day => day.closed).map(day => (
                      <div key={day.id} className="summary-day-item">
                        <div className="summary-day-header">
                          <span className="summary-day-name">{day.label}</span>
                          <span className="summary-day-status closed">Cerrado</span>
                        </div>
                        <div className="summary-day-hours">
                          <IconX size={14} style={{ marginRight: '5px' }} />
                          No disponible
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-summary">
                    <div className="empty-icon">📅</div>
                    <p>No hay días seleccionados para mostrar</p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                      Selecciona días en las casillas superiores y configura sus horarios
                    </p>
                  </div>
                )}
              </div>

              <div className="days-actions">
                <button 
                  type="button" 
                  className="days-action-btn select-all"
                  onClick={selectAllDays}
                >
                  <IconCheck size={16} style={{ marginRight: '8px' }} />
                  Seleccionar Todos
                </button>
                <button 
                  type="button" 
                  className="days-action-btn"
                  onClick={selectWeekdays}
                >
                  <IconCalendar size={16} style={{ marginRight: '8px' }} />
                  Solo Laborales
                </button>
                <button 
                  type="button" 
                  className="days-action-btn"
                  onClick={selectWeekend}
                >
                  <IconSun size={16} style={{ marginRight: '8px' }} />
                  Solo Fin de Semana
                </button>
                <button 
                  type="button" 
                  className="days-action-btn"
                  onClick={deselectAllDays}
                >
                  <IconX size={16} style={{ marginRight: '8px' }} />
                  Limpiar Selección
                </button>
                <button 
                  type="button" 
                  className="days-action-btn clear-all"
                  onClick={markAllClosed}
                >
                  <IconAlertCircle size={16} style={{ marginRight: '8px' }} />
                  Marcar Todos Cerrados
                </button>
              </div>
            </div>

            {/* Sección de Ubicación */}
            <div className="location-section">
              <div className="location-header">
                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <IconMapPin size={20} />
                  Ubicación de la Tienda
                </h3>
                <div 
                  className="location-toggle"
                  onClick={toggleLocation}
                >
                  <span>Mostrar ubicación</span>
                  <div className={`toggle-switch ${storeData.location.enabled ? 'active' : ''}`}>
                    <div className="toggle-slider"></div>
                  </div>
                </div>
              </div>
              
              {storeData.location.enabled && (
                <>
                  <div className="map-search-container">
                    <div className="address-search">
                      <input
                        type="text"
                        value={addressInput}
                        onChange={(e) => setAddressInput(e.target.value)}
                        placeholder="Ej: Calle Principal 123, Ciudad, País"
                        onKeyPress={(e) => e.key === 'Enter' && searchLocation()}
                      />
                      <button 
                        type="button" 
                        className="btn-search-location"
                        onClick={searchLocation}
                      >
                        <IconSearch size={16} style={{ marginRight: '8px' }} />
                        Buscar
                      </button>
                    </div>
                    <small className="form-help">Ingresa tu dirección para mostrar en el mapa</small>
                  </div>
                  
                  {storeData.location.address && (
                    <div className="map-container">
                      <iframe
                        width="100%"
                        height="300"
                        style={{ border: 0, borderRadius: '10px' }}
                        loading="lazy"
                        allowFullScreen
                        referrerPolicy="no-referrer-when-downgrade"
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(storeData.location.address)}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                        title="Ubicación de la tienda"
                      >
                      </iframe>
                      <small className="map-credit">
                        Mapa proporcionado por <a href="https://www.google.com/maps" target="_blank" rel="noopener noreferrer">Google Maps</a>
                      </small>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="form-section">
            <h2>
              <IconPhone size={24} style={{ marginRight: '10px' }} />
              Información de Contacto
            </h2>
            
            <div className="form-group">
              <label htmlFor="contactEmail">Email de Contacto *</label>
              <input
                type="email"
                id="contactEmail"
                name="contactEmail"
                value={storeData.contactEmail}
                onChange={handleChange}
                placeholder="contacto@mitienda.com"
                required
              />
              <small className="form-help">Los clientes usarán este email para contactarte</small>
            </div>

            <div className="form-group">
              <label htmlFor="contactPhone">Teléfono (opcional)</label>
              <input
                type="tel"
                id="contactPhone"
                name="contactPhone"
                value={storeData.contactPhone}
                onChange={handleChange}
                placeholder="+34 123 456 789"
                pattern="[+]?[0-9\s\-]+"
              />
              <small className="form-help">Para que los clientes puedan llamarte si lo prefieren</small>
            </div>
          </div>

          <div className="form-section">
            <h2>
              <IconBrandWhatsapp size={24} style={{ marginRight: '10px' }} />
              Redes Sociales (opcional)
            </h2>
            <p className="section-subtitle">Conecta tus redes sociales para que los clientes puedan seguirte</p>
            
            <div className="form-group">
              <div className="social-input">
                <div className="social-prefix">
                  <span className="social-logo facebook"></span>
                  <span>Facebook</span>
                </div>
                <input
                  type="text"
                  id="facebook"
                  name="facebook"
                  value={storeData.socialMedia.facebook}
                  onChange={handleSocialMediaChange}
                  placeholder="https://facebook.com/tu-pagina"
                />
              </div>
              <small className="form-help">URL completa de tu página de Facebook</small>
            </div>

            <div className="form-group">
              <div className="social-input">
                <div className="social-prefix">
                  <span className="social-logo instagram"></span>
                  <span>Instagram</span>
                </div>
                <input
                  type="text"
                  id="instagram"
                  name="instagram"
                  value={storeData.socialMedia.instagram}
                  onChange={handleSocialMediaChange}
                  placeholder="https://instagram.com/tu_usuario"
                />
              </div>
              <small className="form-help">URL completa de tu perfil de Instagram</small>
            </div>

            <div className="form-group">
              <div className="social-input">
                <div className="social-prefix">
                  <span className="social-logo tiktok"></span>
                  <span>TikTok</span>
                </div>
                <input
                  type="text"
                  id="tiktok"
                  name="tiktok"
                  value={storeData.socialMedia.tiktok}
                  onChange={handleSocialMediaChange}
                  placeholder="https://tiktok.com/@tu_usuario"
                />
              </div>
              <small className="form-help">URL completa de tu perfil de TikTok</small>
            </div>

            <div className="form-group">
              <div className="social-input">
                <div className="social-prefix">
                  <span className="social-logo whatsapp"></span>
                  <span>WhatsApp</span>
                </div>
                <input
                  type="text"
                  id="whatsapp"
                  name="whatsapp"
                  value={storeData.socialMedia.whatsapp}
                  onChange={handleSocialMediaChange}
                  placeholder="+34123456789"
                />
              </div>
              <small className="form-help">Número de WhatsApp con código de país</small>
            </div>
          </div>

          <div className="form-section">
            <h2>
              <IconPhoto size={24} style={{ marginRight: '10px' }} />
              Imágenes de la Tienda
            </h2>
            <p className="section-subtitle">Sube imágenes para personalizar tu tienda (opcional, máximo 5MB cada una)</p>
            
            <div className="image-upload-group">
              <div className="image-upload">
                <label>Logo de la Tienda</label>
                <div className="upload-area">
                  {logoPreview ? (
                    <>
                      <img src={logoPreview} alt="Logo preview" className="image-preview" />
                      <p className="upload-success">
                        <IconCheck size={16} style={{ marginRight: '5px' }} />
                        Logo subido
                      </p>
                      <p className="upload-hint">Toca para cambiar</p>
                    </>
                  ) : (
                    <>
                      <IconPhoto size={48} color="var(--gold-accent)" style={{ marginBottom: '15px' }} />
                      <p>Arrastra o haz clic para subir</p>
                      <p className="upload-hint">Recomendado: Cuadrado, mínimo 400x400 px</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleLogoUpload}
                  />
                </div>
                {logoPreview && (
                  <button 
                    type="button" 
                    className="btn-remove"
                    onClick={() => {
                      setLogoPreview('');
                      setStoreData(prev => ({ ...prev, logo: '' }));
                    }}
                  >
                    <IconTrash size={16} style={{ marginRight: '5px' }} />
                    Eliminar logo
                  </button>
                )}
              </div>

              <div className="image-upload">
                <label>Banner de la Tienda</label>
                <div className="upload-area">
                  {bannerPreview ? (
                    <>
                      <img src={bannerPreview} alt="Banner preview" className="image-preview" />
                      <p className="upload-success">
                        <IconCheck size={16} style={{ marginRight: '5px' }} />
                        Banner subido
                      </p>
                      <p className="upload-hint">Toca para cambiar</p>
                    </>
                  ) : (
                    <>
                      <IconPhoto size={48} color="var(--gold-accent)" style={{ marginBottom: '15px' }} />
                      <p>Arrastra o haz clic para subir</p>
                      <p className="upload-hint">Recomendado: 1200x300 px</p>
                    </>
                  )}
                  <input 
                    type="file" 
                    accept="image/*"
                    onChange={handleBannerUpload}
                  />
                </div>
                {bannerPreview && (
                  <button 
                    type="button" 
                    className="btn-remove"
                    onClick={() => {
                      setBannerPreview('');
                      setStoreData(prev => ({ ...prev, banner: '' }));
                    }}
                  >
                    <IconTrash size={16} style={{ marginRight: '5px' }} />
                    Eliminar banner
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="form-summary">
            <h3>
              <IconReceipt size={22} style={{ marginRight: '10px' }} />
              Resumen de tu Tienda
            </h3>
            <div className="summary-content">
              <div className="summary-item">
                <span className="summary-label">Nombre:</span>
                <span className="summary-value">{storeData.name || 'No definido'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Categoría:</span>
                <span className="summary-value">{storeData.category || 'No seleccionada'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Email:</span>
                <span className="summary-value">{storeData.contactEmail || 'No definido'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">WhatsApp:</span>
                <span className="summary-value">{storeData.socialMedia.whatsapp || 'No agregado'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Etiquetas:</span>
                <span className="summary-value">{tags.length} con iconos</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Días atención:</span>
                <span className="summary-value">{selectedDaysCount} días seleccionados</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Días cerrados:</span>
                <span className="summary-value">{closedDaysCount} días</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Horario:</span>
                <span className="summary-value">
                  {openDays.length > 0 ? getScheduleSummary() : 'No configurado'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Ubicación:</span>
                <span className="summary-value">
                  {storeData.location.enabled ? (storeData.location.address ? 'Con mapa' : 'Sin dirección') : 'No activada'}
                </span>
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="btn-secondary"
              onClick={() => navigate('/')}
              disabled={loading}
            >
              <IconX size={18} style={{ marginRight: '8px' }} />
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading || !storeData.name || !storeData.description || !storeData.category || !storeData.contactEmail}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Creando...
                </>
              ) : (
                <>
                  <IconCheck size={18} style={{ marginRight: '8px' }} />
                  Crear Mi Tienda
                </>
              )}
            </button>
          </div>
        </form>

        {/* ========== MODALES ========== */}
        <ConfirmModal
          isOpen={showSuccessModal}
          onClose={handleCloseSuccessModal}
          title="¡Tienda Creada con Éxito! 🎉"
          message={`Tu tienda "${storeData.name}" ha sido creada exitosamente.`}
          confirmText="Ir al Dashboard"
          cancelText="Agregar Productos"
          onConfirm={handleGoToDashboard}
          onCancel={handleAddProducts}
          type="success"
        />

        <ConfirmModal
          isOpen={showReplaceModal}
          onClose={handleCloseReplaceModal}
          title="¿Reemplazar Tienda Existente?"
          message="Ya tienes una tienda creada. Si creas una nueva, la tienda anterior será eliminada."
          confirmText="Sí, Reemplazar"
          cancelText="Cancelar"
          onConfirm={handleReplaceStore}
          onCancel={handleCloseReplaceModal}
          type="warning"
        />

        <ConfirmModal
          isOpen={showSecurityModal}
          onClose={handleCloseSecurityModal}
          title="⚠️ ¿Estás usando datos de ejemplo?"
          message="Parece que estás usando datos de ejemplo. Por seguridad, debes ingresar tus propios datos antes de crear la tienda."
          confirmText="Limpiar y Continuar"
          cancelText="Entendido"
          onConfirm={handleClearAndContinue}
          onCancel={handleCloseSecurityModal}
          type="info"
        />
      </div>

      {/* CSS adicional para el selector de iconos */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .tag-creator {
          display: flex;
          gap: 15px;
          margin-bottom: 15px;
          width: 100%;
          align-items: stretch;
        }

        .icon-selector-container,
        .color-selector-container {
          position: relative;
          min-width: 140px;
        }

        .icon-picker,
        .color-picker {
          position: absolute;
          top: '100%';
          left: 0;
          margin-top: 5px;
          background: var(--card-bg-solid);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 15px;
          z-index: 1000;
          max-height: 400px;
          overflow-y: auto;
          box-shadow: var(--shadow-lg);
          animation: fadeIn 0.2s ease-out;
        }

        .color-picker {
          width: 250px;
          max-height: 350px;
        }

        .icon-picker::-webkit-scrollbar,
        .color-picker::-webkit-scrollbar {
          width: 8px;
        }

        .icon-picker::-webkit-scrollbar-track,
        .color-picker::-webkit-scrollbar-track {
          background: var(--bg-tertiary);
          border-radius: 4px;
        }

        .icon-picker::-webkit-scrollbar-thumb,
        .color-picker::-webkit-scrollbar-thumb {
          background: var(--border-color);
          border-radius: 4px;
        }

        .icon-picker::-webkit-scrollbar-thumb:hover,
        .color-picker::-webkit-scrollbar-thumb:hover {
          background: var(--gold-accent);
        }

        @media (max-width: 768px) {
          .tag-creator {
            flex-direction: column;
            gap: 12px;
          }
          
          .icon-selector-container,
          .color-selector-container,
          .tag-text-input,
          .btn-add-tag {
            width: 100%;
          }
          
          .icon-picker {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 90vw !important;
            max-height: 70vh !important;
          }
          
          .color-picker {
            position: fixed !important;
            top: 50% !important;
            left: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 80vw !important;
            max-height: 60vh !important;
          }
          
          .icon-picker > div > div {
            grid-template-columns: repeat(3, 1fr) !important;
          }
        }

        @media (max-width: 480px) {
          .icon-picker {
            width: 95vw !important;
            padding: 10px !important;
          }
          
          .color-picker {
            width: 90vw !important;
            padding: 10px !important;
          }
          
          .icon-picker > div > div {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 8px !important;
          }
          
          .color-picker > div > div {
            grid-template-columns: repeat(4, 1fr) !important;
            gap: 6px !important;
          }
          
          .tag-item {
            width: 100% !important;
            justify-content: space-between !important;
            padding: 8px 12px !important;
          }
          
          .tag-creator {
            gap: 8px;
          }
        }
      `}</style>
    </div>
  );
}

export default CreateStorePage;