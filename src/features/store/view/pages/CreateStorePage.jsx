'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '../../../../lib/navigation';
// IMPORTANTE: NO importamos ConfirmModal aquí
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import { IconSun, IconMoon, IconPackage, IconTrash, IconChevronDown } from '@tabler/icons-react';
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
  IconInfoCircle,
  IconMapPin,
  IconBrandWhatsapp,
  IconPhoto,
  IconReceipt,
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
  { name: 'Blanco', value: '#FFFFFF' },
  { name: 'Gris Muy Claro', value: '#EEEEEE' },
  { name: 'Gris Medio', value: '#9E9E9E' },
  { name: 'Gris Pizarra', value: '#616161' },
  { name: 'Gris Carbón', value: '#212121' },
  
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
  { name: 'Beige', value: '#F5F5DC' },
  { name: 'Marfil', value: '#FFFFF0' },
  { name: 'Crema', value: '#FFFDD0' },
  { name: 'Caqui', value: '#C3B091' },
  { name: 'Terra Cotta', value: '#E2725B' },
  { name: 'Siena', value: '#A0522D' },
  { name: 'Magenta', value: '#E91E63' },
  { name: 'Violeta', value: '#673AB7' },
  { name: 'Índigo', value: '#303F9F' },
  { name: 'Cian', value: '#00BCD4' },
  { name: 'Verde Esmeralda', value: '#2E7D32' },
  { name: 'Verde Oliva', value: '#558B2F' },
  { name: 'Mostaza', value: '#FF8F00' },
  { name: 'Rojo Oscuro', value: '#C62828' },
  { name: 'Bermellón', value: '#D84315' },
  { name: 'Granate', value: '#880E4F' },
];

// Color negro por defecto para nuevas etiquetas
const DEFAULT_TAG_COLOR = '#000000';

// ========== LISTA DE ICONOS DISPONIBLES ==========
const AVAILABLE_ICONS = [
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
  { 
    id: 'brush', 
    name: 'Pincel', 
    component: IconBrush, 
    defaultColor: '#9C27B0' 
  },
];

export function CreateStorePage() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState('light');
  
  // ========== USAR TEMA GLOBAL ==========
  const { isDark, toggleTheme } = useTheme();

  // Detectar iOS y aplicar clase específica
  useEffect(() => {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream) {
      document.documentElement.classList.add('ios-device');
      
      // Aplicar fix adicional a los inputs de hora
      document.addEventListener('DOMContentLoaded', function() {
        const timeInputs = document.querySelectorAll('.time-input');
        timeInputs.forEach(input => {
          // Agregar clase específica para iOS
          input.closest('.time-input-wrapper')?.classList.add('ios-fix');
          
          // Asegurar que el input tenga el tipo correcto
          input.setAttribute('type', 'time');
          
          // Forzar re-render en algunos casos
          setTimeout(() => {
            input.style.fontSize = '1rem';
            input.style.width = '90px';
          }, 100);
        });
      });
    }
  }, []);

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

  // Efecto para cargar tema guardado al inicio
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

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

  // ========== NUEVO EFFECT PARA MANEJAR CLASE popup-open EN BODY ==========
  useEffect(() => {
    if (showIconPicker || showColorPicker) {
      document.body.classList.add('popup-open');
    } else {
      document.body.classList.remove('popup-open');
    }
    
    return () => {
      document.body.classList.remove('popup-open');
    };
  }, [showIconPicker, showColorPicker]);

  // ========== BACKGROUND DINÁMICO SEGÚN TEMA GLOBAL ==========
  const backgroundStyle = {
    minHeight: '100vh',
    backgroundImage: isDark 
      ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)` 
      : `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.9)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative',
    transition: 'background-image 0.5s ease-in-out'
  };

  // ========== FUNCIÓN CORREGIDA PARA DETECTAR DATOS DE EJEMPLO ==========
  const isExampleData = () => {
    console.log('🔍 INICIANDO DETECCIÓN DE DATOS DE EJEMPLO...');
    
    // Verificar datos básicos de la tienda
    const basicDataMatch = 
      storeData.name === exampleStoreData.name &&
      storeData.description === exampleStoreData.description &&
      storeData.category === exampleStoreData.category &&
      storeData.contactEmail === exampleStoreData.contactEmail;
    
    console.log('📊 Datos básicos coinciden:', basicDataMatch);
    console.log('🔍 Tipo de storeData.name:', typeof storeData.name);
    
    // Verificar tags (comparar texto y estructura básica)
    let tagsMatch = false;
    if (tags.length === exampleSimpleTags.length) {
      if (typeof exampleSimpleTags[0] === 'string') {
        tagsMatch = tags.every((tag, index) => tag.text === exampleSimpleTags[index]);
      } 
      else if (exampleSimpleTags[0] && typeof exampleSimpleTags[0] === 'object') {
        tagsMatch = tags.every((tag, index) => {
          const exampleTag = exampleSimpleTags[index];
          return tag.text === exampleTag.text || tag.text === exampleTag;
        });
      }
    }
    console.log('🏷️  Tags coinciden:', tagsMatch);
    
    // Verificar etiquetas avanzadas
    const advancedTagsMatch = advancedTags.length >= 2;
    console.log('📋 Etiquetas avanzadas coinciden:', advancedTagsMatch);
    
    // Verificar horarios
    const hasBusinessDays = businessDays.some(day => day.selected);
    console.log('🕐 Tiene horarios configurados:', hasBusinessDays);
    
    const isExample = basicDataMatch && (tagsMatch || tags.length > 0) && advancedTagsMatch && hasBusinessDays;
    
    console.log('🎯 RESULTADO FINAL - ¿Son datos de ejemplo?:', isExample);
    
    return isExample;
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

  // ========== FUNCIÓN MEJORADA handleSubmit ==========
  const handleSubmit = (e) => {
    e.preventDefault();
    
    console.log('🚀 INICIANDO ENVÍO DEL FORMULARIO...');
    
    // Primero validar el formulario básico
    const errors = validateForm();
    if (errors.length > 0) {
      alert(`⚠️ Por favor corrige los siguientes errores:\n\n• ${errors.join('\n• ')}`);
      return;
    }
    
    console.log('✅ Formulario básico validado');
    
    // Verificar si son datos de ejemplo
    console.log('🔍 Verificando si son datos de ejemplo...');
    const exampleData = isExampleData();
    console.log('🎯 Resultado verificación:', exampleData);
    
    if (exampleData) {
      console.log('⚠️ MOSTRANDO MODAL DE SEGURIDAD...');
      setShowSecurityModal(true);
      return;
    }
    
    console.log('✅ No son datos de ejemplo, continuando...');
    
    setLoading(true);
    
    const existingStores = JSON.parse(localStorage.getItem('userStores')) || [];
    
    if (existingStores.length > 0) {
      console.log('⚠️ Mostrando modal de reemplazo...');
      setShowReplaceModal(true);
      setLoading(false);
      return;
    }
    
    console.log('🛠️ Creando nueva tienda...');
    createNewStore();
  };

  const createNewStore = () => {
    try {
      console.log('🏪 Creando nueva tienda...');
      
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
      
      const newStore = {
        id: storeId,
        ...storeData,
        tags: tags,
        advancedTags: advancedTags,
        businessDays: businessDaysData,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log('📝 Datos de la nueva tienda:', newStore);
      
      localStorage.setItem(`store_${storeId}`, JSON.stringify(newStore));
      
      const userStores = JSON.parse(localStorage.getItem('userStores')) || [];
      userStores.push(newStore);
      localStorage.setItem('userStores', JSON.stringify(userStores));
      
      localStorage.setItem(`products_${storeId}`, JSON.stringify([]));
      
      console.log('✅ Tienda creada con ID:', storeId);
      
      setNewStoreId(storeId);
      setShowSuccessModal(true);
      
    } catch (error) {
      console.error('❌ Error creating store:', error);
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

  // ========== FUNCIÓN fillExampleData ACTUALIZADA ==========
  const fillExampleData = () => {
    console.log('🔄 Cargando datos de ejemplo...');
    
    // Cargar datos básicos
    setStoreData(exampleStoreData);
    
    // Crear tags de ejemplo con la estructura correcta
    const exampleTags = [];
    
    if (exampleSimpleTags && exampleSimpleTags.length > 0) {
      console.log('📋 exampleSimpleTags:', exampleSimpleTags);
      console.log('📋 Tipo del primer elemento:', typeof exampleSimpleTags[0]);
      
      if (typeof exampleSimpleTags[0] === 'string') {
        // Si son strings simples (backwards compatibility)
        const iconIds = ['truck-delivery', 'clock', 'shield-check', 'gift'];
        const colors = ['#4CAF50', '#2196F3', '#FF9800', '#E91E63'];
        
        exampleSimpleTags.forEach((text, index) => {
          const icon = AVAILABLE_ICONS.find(icon => icon.id === iconIds[index]) || AVAILABLE_ICONS[0];
          exampleTags.push({
            id: Date.now() + index,
            icon: icon,
            text: text,
            color: colors[index] || DEFAULT_TAG_COLOR,
            iconDefaultColor: colors[index] || DEFAULT_TAG_COLOR
          });
        });
      } 
      else if (exampleSimpleTags[0] && typeof exampleSimpleTags[0] === 'object') {
        // Si son objetos con estructura completa
        exampleSimpleTags.forEach((tagObj, index) => {
          console.log(`📋 Procesando tag ${index}:`, tagObj);
          
          // Buscar el icono
          const icon = AVAILABLE_ICONS.find(icon => icon.id === tagObj.iconId) || AVAILABLE_ICONS[0];
          
          // Extraer el texto correctamente
          let text = '';
          if (tagObj.text) {
            text = tagObj.text;
          } else if (tagObj.content) {
            text = tagObj.content;
          } else if (typeof tagObj === 'string') {
            text = tagObj;
          }
          
          exampleTags.push({
            id: Date.now() + index,
            icon: icon,
            text: text,
            color: tagObj.color || DEFAULT_TAG_COLOR,
            iconDefaultColor: tagObj.iconDefaultColor || DEFAULT_TAG_COLOR
          });
        });
      }
    }
    
    console.log('✅ Tags creados:', exampleTags);
    setTags(exampleTags);
    
    // Cargar etiquetas avanzadas
    if (exampleAdvancedTags && exampleAdvancedTags.length > 0) {
      setAdvancedTags(exampleAdvancedTags);
      setNextAdvancedTagId(exampleAdvancedTags.length + 1);
    }
    
    // Cargar horarios
    if (exampleBusinessDays && exampleBusinessDays.length > 0) {
      setBusinessDays(exampleBusinessDays);
    }
    
    setDefaultOpenTime('');
    setDefaultCloseTime('');
    setAddressInput('Calle Gran Vía, 123, Madrid, España');
    
    console.log('✅ Datos de ejemplo cargados completamente');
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
          <div className="theme-toggle-container">
            <button 
              type="button" 
              className="theme-toggle-btn"
              onClick={toggleTheme}
              title="Cambiar tema claro/oscuro"
              aria-label="Cambiar tema"
            >
              {isDark ? (
                <>
                  <IconSun size={20} className="theme-icon" />
                  <span className="theme-text">Modo Claro</span>
                </>
              ) : (
                <>
                  <IconMoon size={20} className="theme-icon" />
                  <span className="theme-text">Modo Oscuro</span>
                </>
              )}
            </button>
          </div>
          
          <h1>Crea tu Tienda Virtual</h1>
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

            {/* ========== SECCIÓN DE ETIQUETAS ========== */}
            <div className="tags-section">
              <h3 className="section-title-with-icon">
                <IconTag size={22} />
                Etiquetas 
              </h3>
              
              {/* Overlay para popups */}
              {(showIconPicker || showColorPicker) && (
                <div 
                  className="popup-overlay"
                  onClick={() => {
                    setShowIconPicker(false);
                    setShowColorPicker(false);
                  }}
                />
              )}
              
              <div className="tag-creator">
                
                {/* CONTENEDOR DE SELECTORES (ICONO Y COLOR) */}
                <div className="tag-selectors-container">
                  
                  {/* PICKER DE ICONOS */}
                  <div ref={iconPickerRef} className="tag-icon-picker-wrapper">
                    <div 
                      className="icon-selector"
                      onClick={() => {
                        setShowIconPicker(!showIconPicker);
                        setShowColorPicker(false);
                      }}
                    >
                      <div className="icon-selector-content">
                        <tagIcon.component size={20} color={tagColor} />
                        <span className="icon-selector-text">
                          {tagIcon.name}
                        </span>
                      </div>
                      <IconChevronDown size={16} className="chevron-icon" />
                    </div>
                    
                    {showIconPicker && (
                      <div className="icon-picker-popup">
                        <button 
                          className="close-popup-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowIconPicker(false);
                          }}
                        >
                          ×
                        </button>
                        
                        <div className="icon-search-container">
                          <IconSearch size={18} className="search-icon" />
                          <input
                            type="text"
                            value={searchIcon}
                            onChange={(e) => setSearchIcon(e.target.value)}
                            placeholder="Buscar iconos..."
                            className="icon-search-input"
                          />
                        </div>
                        
                        <div className="icon-count">
                          {filteredIcons.length} de {AVAILABLE_ICONS.length} iconos
                        </div>
                        
                        <div className="icons-grid">
                          {filteredIcons.map((icon) => {
                            const IconComponent = icon.component;
                            return (
                              <div
                                key={icon.id}
                                className={`icon-item ${tagIcon.id === icon.id ? 'selected' : ''}`}
                                onClick={() => selectIcon(icon)}
                                title={icon.name}
                              >
                                <IconComponent size={22} color={tagColor} />
                                <span className="icon-name">{icon.name}</span>
                                
                                {tagIcon.id === icon.id && (
                                  <div className="selected-indicator" />
                                )}
                              </div>
                            );
                          })}
                        </div>
                        
                        {filteredIcons.length === 0 && (
                          <div className="no-icons-found">
                            <IconSearch size={24} />
                            <p>No se encontraron iconos con "{searchIcon}"</p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* PICKER DE COLORES */}
                  <div ref={colorPickerRef} className="tag-color-picker-wrapper">
                    <div 
                      className="color-selector"
                      onClick={() => {
                        setShowColorPicker(!showColorPicker);
                        setShowIconPicker(false);
                      }}
                      title="Cambiar color del icono"
                    >
                      <div className="color-selector-content">
                        <div className="color-preview" style={{ backgroundColor: tagColor }} />
                        <span className="color-selector-text">Color</span>
                      </div>
                      <IconChevronDown size={16} className="chevron-icon" />
                    </div>
                    
                    {showColorPicker && (
                      <div className="color-picker-popup">
                        <button 
                          className="close-popup-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowColorPicker(false);
                          }}
                        >
                          ×
                        </button>
                        
                        <h4>Seleccionar color</h4>
                        
                        <div className="color-grid">
                          {AVAILABLE_COLORS.map((color) => (
                            <button
                              key={color.value}
                              type="button"
                              className={`color-option ${tagColor === color.value ? 'selected' : ''}`}
                              onClick={(e) => {
                                e.preventDefault();
                                setTagColor(color.value);
                                setShowColorPicker(false);
                              }}
                              title={color.name}
                              style={{ backgroundColor: color.value }}
                            >
                              {tagColor === color.value && (
                                <IconCheck size={12} color="#FFFFFF" />
                              )}
                            </button>
                          ))}
                        </div>
                        
                        <div className="custom-color-section">
                          <label>Color personalizado:</label>
                          <div className="custom-color-inputs">
                            <input
                              type="color"
                              value={tagColor}
                              onChange={(e) => setTagColor(e.target.value)}
                              className="color-picker-input"
                            />
                            <input
                              type="text"
                              value={tagColor}
                              onChange={(e) => setTagColor(e.target.value)}
                              placeholder="#000000"
                              className="color-hex-input"
                            />
                          </div>
                        </div>
                        
                        <button
                          type="button"
                          className="reset-color-btn"
                          onClick={() => {
                            setTagColor(DEFAULT_TAG_COLOR);
                            setShowColorPicker(false);
                          }}
                        >
                          <IconX size={12} />
                          Restablecer a negro
                        </button>
                      </div>
                    )}
                  </div>
                  
                </div>

                {/* Input de texto */}
                <div className="tag-text-input">
                  <input
                    type="text"
                    value={tagText}
                    onChange={(e) => setTagText(e.target.value)}
                    placeholder="Ej: Envío gratuito, Cambios en 30 días, Productos artesanales..."
                    maxLength={100}
                    className="tag-input"
                    onKeyPress={(e) => e.key === 'Enter' && addTag()}
                  />
                </div>

                {/* Botón para agregar */}
                <button 
                  type="button" 
                  className="btn-add-tag"
                  onClick={addTag}
                >
                  <IconPlus size={18} />
                  Agregar
                </button>
              </div>
              
              <small className="form-help">
                Crea etiquetas informativas con iconos. Puedes cambiar el color del icono.
              </small>
              
              {/* Lista de etiquetas creadas */}
              {tags.length > 0 && (
                <div className="tags-list">
                  <div className="tags-container">
                    {tags.map(tag => {
                      const IconComponent = tag.icon.component;
                      return (
                        <div key={tag.id} className="tag-item">
                          <IconComponent size={18} color={tag.color} />
                          <span className="tag-text">{tag.text}</span>
                          
                          <button 
                            type="button" 
                            className="btn-edit-color"
                            onClick={() => {
                              const newColor = prompt('Ingresa un nuevo color en hexadecimal (#RRGGBB):', tag.color);
                              updateTagColor(tag.id, newColor);
                            }}
                            title="Cambiar color"
                          >
                            <IconBrush size={14} />
                          </button>
                          
                          <button 
                            type="button" 
                            className="btn-remove-tag"
                            onClick={() => removeTag(tag.id)}
                          >
                            <IconX size={14} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  
                  <div className="tags-info">
                    <IconInfoCircle size={14} />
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
                      <label>apertura:</label>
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
                      <label>cierre:</label>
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
                  fin de semana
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
                  donde  estamos?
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
                <span className="summary-label">Nombre: </span>
                <span className="summary-value">{storeData.name || 'No definido'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Categoría: </span>
                <span className="summary-value">{storeData.category || 'No seleccionada'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Email: </span>
                <span className="summary-value">{storeData.contactEmail || 'No definido'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">WhatsApp: </span>
                <span className="summary-value">{storeData.socialMedia.whatsapp || 'No agregado'}</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Etiquetas: </span>
                <span className="summary-value">{tags.length} con iconos</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Días atención: </span>
                <span className="summary-value">{selectedDaysCount} días seleccionados</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Días cerrados: </span>
                <span className="summary-value">{closedDaysCount} días</span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Horario: </span>
                <span className="summary-value">
                  {openDays.length > 0 ? getScheduleSummary() : 'No configurado'}
                </span>
              </div>
              <div className="summary-item">
                <span className="summary-label">Ubicación: </span>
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

        {/* 1. Modal de Éxito - Usando message (string) */}
        <ConfirmModal
          isOpen={showSuccessModal}
          onClose={handleCloseSuccessModal}
          title="¡Tienda Creada con Éxito! 🎉"
          message={`Tu tienda "${String(storeData.name || '')}" ha sido creada exitosamente.`}
          confirmText="Ir al Dashboard"
          cancelText="Agregar Productos"
          onConfirm={handleGoToDashboard}
          onCancel={handleAddProducts}
          type="success"
        />

        {/* 2. Modal de Reemplazo */}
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

        {/* 3. Modal de Seguridad */}
        <ConfirmModal
          isOpen={showSecurityModal}
          onClose={handleCloseSecurityModal}
          title=" Datos de Ejemplo Detectados"
          message={`
Estás usando datos de ejemplo para crear tu tienda.

¿Qué quieres hacer?
          `.trim()}
          confirmText="Sí, Limpiar Todo"
          cancelText="No, Voy a Editar"
          onConfirm={handleClearAndContinue}
          onCancel={handleCloseSecurityModal}
          type="warning"
        />
      </div>
    </div>
  );
}

export default CreateStorePage;     