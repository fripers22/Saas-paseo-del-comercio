import React, { useState } from 'react';
import { useNavigate } from '../../../../lib/navigation';
import { ConfirmModal } from '../../../../shared/components/Modal/Modal';
import './CreateStorePage.css';

export function CreateStorePage() {
  const navigate = useNavigate();
  
  const [storeData, setStoreData] = useState({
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
  });

  const [logoPreview, setLogoPreview] = useState('');
  const [bannerPreview, setBannerPreview] = useState('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReplaceModal, setShowReplaceModal] = useState(false);
  const [newStoreId, setNewStoreId] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Sistema 1: Etiquetas simples (solo contenido)
  const [simpleTags, setSimpleTags] = useState([]);
  const [newSimpleTagContent, setNewSimpleTagContent] = useState('');
  
  // Sistema 2: Etiquetas avanzadas (con título y contenido editables)
  const [advancedTags, setAdvancedTags] = useState([
    { id: 1, title: 'Horario de Atención', content: 'Lunes a Viernes: 9:00 - 18:00' },
    { id: 2, title: 'Métodos de Pago', content: 'Tarjeta, Efectivo, Transferencia' }
  ]);
  const [nextAdvancedTagId, setNextAdvancedTagId] = useState(3);
  
  const [addressInput, setAddressInput] = useState('');

  // ========== NUEVA ESTRUCTURA DE DÍAS - MEJORADA ==========
  const [businessDays, setBusinessDays] = useState([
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
  ]);

  // Horarios por defecto para aplicar
  const [defaultOpenTime, setDefaultOpenTime] = useState('08:00');
  const [defaultCloseTime, setDefaultCloseTime] = useState('22:00');

  const categories = [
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

  const backgroundStyle = {
    minHeight: '100vh',
    backgroundImage: 'url(/assets/ImagesBackgroundHome/difuminada2.png)',
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundAttachment: 'fixed',
    position: 'relative' 
  };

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

  // ========== FUNCIONES PARA ETIQUETAS SIMPLES (solo contenido) ==========
  const addSimpleTag = () => {
    if (newSimpleTagContent.trim() === '') {
      alert('Por favor ingresa un texto para la etiqueta informativa');
      return;
    }
    
    const newTag = {
      id: Date.now(),
      content: newSimpleTagContent.trim()
    };
    
    setSimpleTags([...simpleTags, newTag]);
    setNewSimpleTagContent('');
  };

  const removeSimpleTag = (id) => {
    setSimpleTags(simpleTags.filter(tag => tag.id !== id));
  };

  // ========== FUNCIONES PARA ETIQUETAS AVANZADAS (con título y contenido) ==========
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

  // ========== FUNCIONES PARA DÍAS DE ATENCIÓN - NUEVA ESTRUCTURA ==========
  
  // 1. Seleccionar/des-seleccionar un día
  const toggleDaySelection = (dayId) => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.id === dayId ? { 
          ...day, 
          selected: !day.selected,
          // Si se marca como seleccionado y no estaba cerrado, aplicar horario por defecto
          openTime: !day.selected && !day.closed ? defaultOpenTime : day.openTime,
          closeTime: !day.selected && !day.closed ? defaultCloseTime : day.closeTime
        } : day
      )
    );
  };

  // 2. Marcar/desmarcar un día como cerrado
  const toggleDayClosed = (dayId) => {
    setBusinessDays(prevDays => 
      prevDays.map(day => 
        day.id === dayId ? { 
          ...day, 
          closed: !day.closed,
          // Si se marca como cerrado, deseleccionar
          selected: !day.closed ? false : day.selected
        } : day
      )
    );
  };

  // 3. Aplicar horario a todos los días seleccionados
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

  // 4. Acciones en lote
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
      
      // Preparar los días de atención para guardar
      const businessDaysData = businessDays.map(day => ({
        id: day.id,
        label: day.label,
        selected: day.selected,
        closed: day.closed,
        schedule: day.closed ? 'Cerrado' : `${day.openTime} - ${day.closeTime}`,
        openTime: day.openTime,
        closeTime: day.closeTime
      }));
      
      // Preparar resumen para mostrar
      const selectedDays = businessDays.filter(day => day.selected && !day.closed);
      const closedDays = businessDays.filter(day => day.closed);
      
      const newStore = {
        id: storeId,
        ...storeData,
        simpleTags: simpleTags,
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
    }
  };

  const fillExampleData = () => {
    setStoreData({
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
    });
    
    // Ejemplo para etiquetas simples
    setSimpleTags([
      { id: 1, content: '✓ Envío gratuito en compras superiores a 50€' },
      { id: 2, content: '✓ Cambios y devoluciones en 30 días' },
      { id: 3, content: '✓ Personal shopper disponible' },
      { id: 4, content: '✓ Regalos personalizados' }
    ]);
    
    setAdvancedTags([
      { id: 1, title: '🌿 Ingredientes', content: '✓ Productos 100% naturales\n✓ Sin conservantes artificiales\n✓ Proveedores locales certificados\n✓ Trazabilidad completa de origen' },
      { id: 2, title: '🚛 Entrega Fresca', content: '• Envío en frío garantizado\n• Entrega en el mismo día\n✓ Horarios flexibles de recepción\n✓ Empaques sostenibles y reciclables' },
      { id: 3, title: '👨‍🍳 Recetas y Tips', content: '✓ Recetas exclusivas con cada compra\n✓ Videos tutoriales de preparación\n✓ Asesoramiento nutricional gratuito\n✓ Club de catas virtuales' }
    ]);
    setNextAdvancedTagId(5);
    
    // Ejemplo con horarios específicos
    setBusinessDays([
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
    ]);
    
    setDefaultOpenTime('08:00');
    setDefaultCloseTime('20:00');
    setAddressInput('Calle Gran Vía, 123, Madrid, España');
  };

  const clearForm = () => {
    setStoreData({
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
    });
    setLogoPreview('');
    setBannerPreview('');
    setSimpleTags([]);
    setNewSimpleTagContent('');
    setAdvancedTags([]);
    setNextAdvancedTagId(1);
    setBusinessDays([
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
    ]);
    setDefaultOpenTime('08:00');
    setDefaultCloseTime('22:00');
    setAddressInput('');
  };

  const handleGoToStore = () => {
    setShowSuccessModal(false);
    navigate('/dashboard');
  };

  const handleAddProducts = () => {
    setShowSuccessModal(false);
    navigate('/product/create');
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

    // Agrupar días con mismos horarios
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
              📋 Ver Ejemplo
            </button>
            <button 
              type="button" 
              className="btn-clear"
              onClick={clearForm}
              title="Limpiar formulario"
            >
              🗑️ Limpiar
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="create-store-form">
          <div className="form-section">
            <h2>🏪 Información Básica</h2>
            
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

            {/* ========== ETIQUETAS SIMPLES (solo contenido) ========== */}
            <div className="extra-info-section">
              <h3 style={{ margin: '30px 0 20px 0' }}>💡 Etiquetas Simples </h3>
              
              <div className="extra-info-input">
                <input
                  type="text"
                  value={newSimpleTagContent}
                  onChange={(e) => setNewSimpleTagContent(e.target.value)}
                  placeholder="Ej: Envío gratuito, Cambios en 30 días, Productos artesanales..."
                  maxLength={100}
                />
                <button 
                  type="button" 
                  className="btn-add-info"
                  onClick={addSimpleTag}
                >
                  ➕ Agregar
                </button>
              </div>
              <small className="form-help">
                Agrega información adicional que quieras destacar sobre tu tienda
              </small>
              
              {simpleTags.length > 0 && (
                <div className="extra-info-tags">
                  {simpleTags.map(tag => (
                    <div key={tag.id} className="info-tag">
                      <span>{tag.content}</span>
                      <button 
                        type="button" 
                        className="btn-remove-info"
                        onClick={() => removeSimpleTag(tag.id)}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ========== SECCIÓN DE HORARIOS - NUEVA ESTRUCTURA ========== */}
            <div className="business-days-section">
              <div className="business-days-header">
                <h3>📅 Horarios de Atención</h3>
                <p>Selecciona los días de atención y configura los horarios</p>
              </div>

              {/* ===== PASO 1: 7 CAJAS PARA SELECCIONAR DÍAS ===== */}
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
                          {day.selected && '✓'}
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
                        {day.closed ? '✕' : '○'}
                      </button>
                    </div>
                  ))}
                </div>
                
                <div className="selected-days-info">
                  <span className="selected-days-count">
                    {selectedDaysCount} días seleccionados
                  </span>
                  {closedDaysCount > 0 && (
                    <span style={{ color: '#ff4444' }}>
                      • {closedDaysCount} días cerrados
                    </span>
                  )}
                </div>
              </div>

              {/* ===== PASO 2: CONFIGURAR HORARIO PARA DÍAS SELECCIONADOS ===== */}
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
                    
                    <div className="time-separator">a</div>
                    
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
                    Aplicar a {selectedDaysCount} días seleccionados
                  </button>
                  
                  <p className="hours-help">
                    El horario configurado se aplicará a todos los días seleccionados
                  </p>
                </div>
              </div>

              {/* ===== PASO 3: RESUMEN VISUAL DE HORARIOS ===== */}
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
                          No disponible
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="empty-summary">
                    <div className="empty-icon">📅</div>
                    <p>No hay días seleccionados para mostrar</p>
                    <p style={{ fontSize: '0.9rem', color: '#666' }}>
                      Selecciona días en las casillas superiores y configura sus horarios
                    </p>
                  </div>
                )}
              </div>

              {/* ===== ACCIONES RÁPIDAS ===== */}
              <div className="days-actions">
                <button 
                  type="button" 
                  className="days-action-btn select-all"
                  onClick={selectAllDays}
                >
                  Seleccionar Todos
                </button>
                <button 
                  type="button" 
                  className="days-action-btn"
                  onClick={selectWeekdays}
                >
                  Solo Laborales
                </button>
                <button 
                  type="button" 
                  className="days-action-btn"
                  onClick={selectWeekend}
                >
                  Solo Fin de Semana
                </button>
                <button 
                  type="button" 
                  className="days-action-btn"
                  onClick={deselectAllDays}
                >
                  Limpiar Selección
                </button>
                <button 
                  type="button" 
                  className="days-action-btn clear-all"
                  onClick={markAllClosed}
                >
                  Marcar Todos Cerrados
                </button>
              </div>
            </div>

            {/* Sección de Ubicación */}
            <div className="location-section">
              <div className="location-header">
                <h3 style={{ margin: 0 }}>📍 Ubicación de la Tienda</h3>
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
                        🔍 Buscar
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
            <h2>📞 Información de Contacto</h2>
            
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

          {/* ========== SECCIÓN DE REDES SOCIALES MEJORADA ========== */}
          <div className="form-section">
            <h2>📱 Redes Sociales (opcional)</h2>
            <p className="section-subtitle">Conecta tus redes sociales para que los clientes puedan seguirte</p>
            
            {/* Facebook */}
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

            {/* Instagram */}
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

            {/* TikTok */}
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

            {/* WhatsApp */}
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
            <h2>🖼️ Imágenes de la Tienda</h2>
            <p className="section-subtitle">Sube imágenes para personalizar tu tienda (opcional, máximo 5MB cada una)</p>
            
            <div className="image-upload-group">
              <div className="image-upload">
                <label>Logo de la Tienda</label>
                <div className="upload-area">
                  {logoPreview ? (
                    <>
                      <img src={logoPreview} alt="Logo preview" className="image-preview" />
                      <p className="upload-success">✓ Logo subido</p>
                      <p className="upload-hint">Toca para cambiar</p>
                    </>
                  ) : (
                    <>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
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
                    ✕ Eliminar logo
                  </button>
                )}
              </div>

              <div className="image-upload">
                <label>Banner de la Tienda</label>
                <div className="upload-area">
                  {bannerPreview ? (
                    <>
                      <img src={bannerPreview} alt="Banner preview" className="image-preview" />
                      <p className="upload-success">✓ Banner subido</p>
                      <p className="upload-hint">Toca para cambiar</p>
                    </>
                  ) : (
                    <>
                      <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                        <circle cx="8.5" cy="8.5" r="1.5"/>
                        <polyline points="21 15 16 10 5 21"/>
                      </svg>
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
                    ✕ Eliminar banner
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="form-summary">
            <h3>📋 Resumen de tu Tienda</h3>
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
                <span className="summary-label">Etiquetas simples:</span>
                <span className="summary-value">{simpleTags.length} elementos</span>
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
                '🎉 Crear Mi Tienda'
              )}
            </button>
          </div>
        </form>

        {/* Modales */}
        <ConfirmModal
          isOpen={showSuccessModal}
          onClose={handleGoToStore}
          onConfirm={handleGoToStore}
          title="✅ ¡Tienda Creada!"
          type="success"
          confirmText="Ir a Mi Tienda"
          cancelText="Agregar Productos"
          onCancel={handleAddProducts}
          message={
            <>
              <p><strong>¡Felicidades! Tu tienda ha sido creada exitosamente.</strong></p>
              <p style={{ margin: '15px 0' }}>Nombre: <strong style={{ color: '#D4AF37' }}>{storeData.name}</strong></p>
              
              <div style={{ background: 'rgba(212, 175, 55, 0.05)', padding: '15px', borderRadius: '8px', margin: '20px 0' }}>
                <p style={{ marginBottom: '10px' }}><strong>Resumen de configuración:</strong></p>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#D4AF37' }}>🏷️</span>
                    <span><strong>{simpleTags.length + advancedTags.length}</strong> etiquetas totales</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#D4AF37' }}>📅</span>
                    <span><strong>{selectedDaysCount} días</strong> de atención seleccionados</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#D4AF37' }}>🕐</span>
                    <span>Horario: <strong>{openDays.length > 0 ? getScheduleSummary() : 'No configurado'}</strong></span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#D4AF37' }}>🚫</span>
                    <span><strong>{closedDaysCount} días</strong> cerrados</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#D4AF37' }}>📱</span>
                    <span><strong>{storeData.socialMedia.whatsapp ? 'Sí' : 'No'}</strong> WhatsApp configurado</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: '#D4AF37' }}>📍</span>
                    <span>Ubicación: <strong>{storeData.location.enabled ? (storeData.location.address ? 'Con mapa' : 'Sin dirección') : 'No activada'}</strong></span>
                  </div>
                </div>
              </div>
              
              <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '0.9rem', marginTop: '15px' }}>
                ⚡ Tu tienda está lista para recibir clientes
              </p>
            </>
          }
        />

        <ConfirmModal
          isOpen={showReplaceModal}
          onClose={() => setShowReplaceModal(false)}
          onConfirm={handleReplaceStore}
          title="⚠️ Ya Tienes una Tienda"
          type="warning"
          confirmText="Sí, Reemplazar"
          cancelText="Cancelar"
          message={
            <>
              <p><strong>Ya tienes una tienda creada en este navegador.</strong></p>
              <p style={{ margin: '15px 0' }}>¿Deseas reemplazarla con esta nueva tienda?</p>
              
              <div style={{ background: 'rgba(255, 152, 0, 0.05)', padding: '15px', borderRadius: '8px', margin: '20px 0' }}>
                <p style={{ marginBottom: '10px', color: '#FF9800' }}><strong>Esto eliminará:</strong></p>
                <div style={{ textAlign: 'left' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#FF9800' }}>🏪</span>
                    <span>Tu tienda actual y su configuración</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <span style={{ color: '#FF9800' }}>📦</span>
                    <span>Todos los productos asociados</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ color: '#FF9800' }}>📊</span>
                    <span>Estadísticas e información guardada</span>
                  </div>
                </div>
              </div>
              
              <p style={{ color: '#FF9800', fontWeight: 'bold', fontSize: '1.1rem' }}>
                ⚠️ Esta acción NO se puede deshacer.
              </p>
            </>
          }
        />
      </div>
    </div>
  );
}

export default CreateStorePage;
