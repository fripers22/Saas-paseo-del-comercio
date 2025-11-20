import { useState, useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import '../styles/ModernPreviews.css';
import '../styles/Dashboard.css';
import { storeService } from '../data/storeService';
import { productService } from '../data/productService';
import { ratingService } from '../data/ratingService';
import { useNavigate } from 'react-router-dom';
import { toast } from '../components/ui/Toast';
import { Spinner } from '../components/ui/Spinner';
import ProductForm from '../components/ProductForm';
import ProductModal from '../components/ProductModal';
import type { Tienda, Producto } from '../types';


interface Calificacion {
  id: number;
  estrellas: number;
  comentario: string;
  nombre_cliente: string;
  fecha: string;
}

export default function Dashboard() {
    const [modoOscuro, setModoOscuro] = useState(() => {
    const guardado = localStorage.getItem('dashboardModoOscuro');
    return guardado ? JSON.parse(guardado) : true;
  });

  useEffect(() => {
    localStorage.setItem('dashboardModoOscuro', JSON.stringify(modoOscuro));
  }, [modoOscuro]);
  const [tienda, setTienda] = useState<Tienda | null>(null);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [modalProductoAbierto, setModalProductoAbierto] = useState(false);
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
  const [modalDetalleAbierto, setModalDetalleAbierto] = useState(false);
  const [editando, setEditando] = useState(false);
  const [modalEditarTienda, setModalEditarTienda] = useState(false);
const [formData, setFormData] = useState({
  nombre: '',
  descripcion: '',
  foto_perfil: null as File | null,
  foto_perfil_preview: '' // Para mostrar preview
});

  const navigate = useNavigate();
 // Cargar visitas desde localStorage al iniciar
const [visitasProductos, setVisitasProductos] = useState<Record<number, number>>(() => {
  const guardado = localStorage.getItem('visitasProductos');
  return guardado ? JSON.parse(guardado) : {};
});

  // Estados para las pestañas y filtros
  const [activeTab, setActiveTab] = useState<'informacion' | 'productos'>('informacion');
  const [shippingFilter, setShippingFilter] = useState<string>('todos');
  const [categoryFilter, setCategoryFilter] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Estados para reseñas
  const [calificaciones, setCalificaciones] = useState<Calificacion[]>([]);
  const [estrellasSeleccionadas, setEstrellasSeleccionadas] = useState(0);
  const [hoverEstrellas, setHoverEstrellas] = useState(0);
  const [comentario, setComentario] = useState('');
  const [nombreCliente, setNombreCliente] = useState('');
  const [enviandoResena, setEnviandoResena] = useState(false);

  const actualizarVisitas = (productoId: number) => {
  setVisitasProductos(prev => {
    const nuevasVisitas = {
      ...prev,
      [productoId]: (prev[productoId] || 0) + 1
    };
    // Guardar en localStorage
    localStorage.setItem('visitasProductos', JSON.stringify(nuevasVisitas));
    return nuevasVisitas;
  });
};

  useEffect(() => {
    cargarDatos();
 
  }, []);

    // Inicializar formData cuando se cargue la tienda
useEffect(() => {
  if (tienda) {
    setFormData({
      nombre: tienda.nombre,
      descripcion: tienda.descripcion,
      foto_perfil: null,
      foto_perfil_preview: fotoPerfilUrl || ''
    });
  }
}, [tienda]);

// Función para manejar la actualización de la tienda// Función para manejar la actualización de la tienda
const handleActualizarTienda = async () => {
  if (!tienda?.tienda_id) return;

  try {
    setCargando(true);
    
    const formDataToSend = new FormData();
    formDataToSend.append('nombre', formData.nombre);
    formDataToSend.append('descripcion', formData.descripcion);
    
    if (formData.foto_perfil) {
      formDataToSend.append('foto_perfil', formData.foto_perfil);
    }

    await storeService.actualizarMiTienda(formDataToSend);
    
    await cargarDatos();
    setModalEditarTienda(false);
    toast.success('Tienda actualizada exitosamente');
  } catch (error: any) {
    console.error('Error al actualizar tienda:', error);
    toast.error(error.message || 'Error al actualizar la tienda');
  } finally {
    setCargando(false);
  }
};
// Función para manejar cambio de imagen
const handleFotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  if (e.target.files && e.target.files[0]) {
    const file = e.target.files[0];
    setFormData(prev => ({
      ...prev,
      foto_perfil: file,
      foto_perfil_preview: URL.createObjectURL(file)
    }));
  }
};

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const miTienda = await storeService.obtenerMiTienda();
      console.log('🏪 TIENDA RECIBIDA:', miTienda);
      console.log('📸 Foto perfil URL:', miTienda.foto_perfil_url);
      console.log('🖼️ Foto portada URL:', miTienda.foto_portada_url);
      setTienda(miTienda);
      if (miTienda.tienda_id) {
        const listado = await productService.listarPorTienda(miTienda.tienda_id);
        console.log('📦 PRODUCTOS RECIBIDOS:', listado.productos);
        if (listado.productos[0]?.imagenes[0]) {
          console.log('🎨 Primera imagen producto:', listado.productos[0].imagenes[0].url_imagen);
        }
        setProductos(listado.productos);
        
        // Cargar calificaciones
        const calificacionesData = await ratingService.obtenerCalificacionesTienda(miTienda.tienda_id);
        setCalificaciones(calificacionesData.calificaciones);
      }
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setCargando(false);
    }
  };

  const handleEnviarResena = async () => {
    if (!tienda || !tienda.tienda_id) return;
    
    if (estrellasSeleccionadas === 0) {
      toast.error('Por favor selecciona una calificación');
      return;
    }
    
    if (comentario.trim().length < 10) {
      toast.error('El comentario debe tener al menos 10 caracteres');
      return;
    }
    
    if (nombreCliente.trim().length < 2) {
      toast.error('Por favor ingresa tu nombre');
      return;
    }

    try {
      setEnviandoResena(true);
      await ratingService.crearCalificacion({
        tienda_id: tienda.tienda_id,
        estrellas: estrellasSeleccionadas,
        comentario: comentario.trim(),
        nombre_cliente: nombreCliente.trim()
      });
      
      // Recargar calificaciones
      const calificacionesData = await ratingService.obtenerCalificacionesTienda(tienda.tienda_id);
      setCalificaciones(calificacionesData.calificaciones);
      
      // Limpiar formulario
      setEstrellasSeleccionadas(0);
      setComentario('');
      setNombreCliente('');
      
      toast.success('¡Gracias por tu opinión!');
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Error al enviar la reseña');
    } finally {
      setEnviandoResena(false);
    }
  };

  const renderEstrellas = (cantidad: number) => {
    return '⭐'.repeat(Math.floor(cantidad));
  };

  const handleProductoCreado = async () => {
    setModalProductoAbierto(false);
    await cargarDatos();
    toast.success('Producto agregado exitosamente');
  };

  // Mapeo de categorías a emojis e info
  const categoriasData: Record<string, { emoji: string; color: string; nombre: string }> = {
    local: { emoji: '🏪', color: '#f59e0b', nombre: 'Comercio Local' },
    online: { emoji: '🛒', color: '#10b981', nombre: 'Tienda Online' },
    servicios: { emoji: '🔧', color: '#6366f1', nombre: 'Servicios' },
    restaurante: { emoji: '🍽️', color: '#ef4444', nombre: 'Restaurante' },
    belleza: { emoji: '💅', color: '#ec4899', nombre: 'Belleza' },
    automotriz: { emoji: '🚗', color: '#06b6d4', nombre: 'Automotriz' },
    ropa: { emoji: '👕', color: '#8b5cf6', nombre: 'Moda' },
    tecnologia: { emoji: '💻', color: '#3b82f6', nombre: 'Tecnología' },
    hogar: { emoji: '🏠', color: '#f97316', nombre: 'Hogar' },
    salud: { emoji: '⚕️', color: '#14b8a6', nombre: 'Salud' }
  };

  // Días en español
  const diasMap: Record<string, string> = {
    lunes: 'Lun',
    martes: 'Mar',
    miercoles: 'Mié',
    jueves: 'Jue',
    viernes: 'Vie',
    sabado: 'Sáb',
    domingo: 'Dom'
  };

  // URLs de imágenes optimizadas (construir URL completa si es necesario)
  const API_BASE_URL = 'http://localhost:5000';
  
  const fotoPerfilUrl = useMemo(() => {
    if (!tienda?.foto_perfil_url) return null;
    let url;
    // Si la URL ya es completa (http/https), devolverla tal cual
    if (tienda.foto_perfil_url.startsWith('http')) {
      url = tienda.foto_perfil_url;
    }
    // Si empieza con /static/, es una ruta relativa de Flask, construir URL completa
    else if (tienda.foto_perfil_url.startsWith('/static/')) {
      url = `${API_BASE_URL}${tienda.foto_perfil_url}`;
    }
    // Si no empieza con /, añadir /static/ al inicio
    else {
      url = `${API_BASE_URL}/static/${tienda.foto_perfil_url}`;
    }
    console.log('✅ URL FINAL Foto Perfil:', url);
    return url;
  }, [tienda?.foto_perfil_url]);
  
  const fotoPortadaUrl = useMemo(() => {
    if (!tienda?.foto_portada_url) return null;
    let url;
    // Si la URL ya es completa (http/https), devolverla tal cual
    if (tienda.foto_portada_url.startsWith('http')) {
      url = tienda.foto_portada_url;
    }
    // Si empieza con /static/, es una ruta relativa de Flask, construir URL completa
    else if (tienda.foto_portada_url.startsWith('/static/')) {
      url = `${API_BASE_URL}${tienda.foto_portada_url}`;
    }
    // Si no empieza con /, añadir /static/ al inicio
    else {
      url = `${API_BASE_URL}/static/${tienda.foto_portada_url}`;
    }
    console.log('✅ URL FINAL Foto Portada:', url);
    return url;
  }, [tienda?.foto_portada_url]);

  const categoriaInfo = tienda ? (categoriasData[tienda.categoria] || categoriasData.local) : categoriasData.local;

  // Parsear días activos (viene del backend como array ya parseado)
  const diasActivos = Array.isArray(tienda?.dias_activos) ? tienda.dias_activos : [];

  // Productos destacados para la vista de información
  const productosDestacados = productos.slice(0, 3);

  // Filtrar productos
  const productosFiltrados = productos.filter(producto => {
    const matchShipping = shippingFilter === 'todos' || 
                         (shippingFilter === 'gratis' && (producto.precio_envio === 0 || producto.precio_envio === undefined)) ||
                         (shippingFilter === 'pago' && producto.precio_envio !== undefined && producto.precio_envio > 0);
    const matchCategory = categoryFilter === 'todos' || producto.categoria_producto === categoryFilter;
    const matchSearch = producto.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    return matchShipping && matchCategory && matchSearch;
  });

  if (cargando) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner size="large" />
      </div>
    );
  }

  if (!tienda) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">No tienes tienda</h1>
          <p className="text-gray-600">Completa el onboarding para crear tu tienda</p>
        </div>
      </div>
    );
  }

  return (
        <div className={`dashboard-fullscreen-wrapper ${modoOscuro ? 'modo-oscuro' : 'modo-claro'}`}>
      <div className="min-h-screen w-full modern-store-preview" style={{ padding: 0 }}>
        
        {/* Menú de iconos superior derecho */}
        <div className="dashboard-top-menu">

    
          
          <button 
            className="dashboard-menu-icon"
            onClick={() => window.location.href = '/'}
            title="Volver al inicio"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>

          </button>



<button 
  className="dashboard-menu-icon"
  onClick={() => navigate('/estadisticas', { 
    state: { 
      visitasProductos,
      productos 
    }
  })}
  title="Estadísticas"
>
  <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
  </svg>
</button>
          <button 
            className="dashboard-menu-icon"
            onClick={() => setModoOscuro(!modoOscuro)}
            title={modoOscuro ? "Modo claro" : "Modo oscuro"}
            style={{
              background: modoOscuro 
                ? 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' 
                : 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%)'
            }}
          >
            {modoOscuro ? '☀️' : '🌙'}
          </button>
           
        </div>

        {/* Hero Section con Portada */}
        <div className="store-hero">
        {fotoPortadaUrl ? (
          <div className="store-hero-image-wrapper">
            <img src={fotoPortadaUrl} alt="Portada" className="store-hero-image" loading="lazy" />
            <div className="store-hero-overlay"></div>
          </div>
        ) : (
          <div className="store-hero-placeholder">
            <div className="store-hero-placeholder-icon">🖼️</div>
            <span className="store-hero-placeholder-text">Foto de portada</span>
          </div>
        )}
        
        {/* Badge de categoría flotante */}
        <div className="store-category-badge" style={{ backgroundColor: categoriaInfo.color }}>
          <span className="store-category-emoji">{categoriaInfo.emoji}</span>
          <span className="store-category-name">{categoriaInfo.nombre}</span>
        </div>
      </div>

      {/* Header con logo y nombre */}
      <div className="store-header-card">
        <div className="store-logo-wrapper">
          {fotoPerfilUrl ? (
            <img src={fotoPerfilUrl} alt="Logo" className="store-logo-image" loading="lazy" />
          ) : (
            <div className="store-logo-placeholder">
              <span className="store-logo-icon">{categoriaInfo.emoji}</span>
            </div>
          )}
          <div className="store-logo-badge">✓</div>
        </div>
        
        <div className="store-header-info">
          <h1 className="store-name">{tienda.nombre}</h1>
          <div className="store-meta">
            <div className="store-rating">
              <span className="store-stars">⭐⭐⭐⭐⭐</span>
              <span className="store-rating-text">
                {tienda.calificacion_estrellas ? `${tienda.calificacion_estrellas.toFixed(1)}` : '5.0'} (0 reseñas)
              </span>
            </div>
            {diasActivos.length > 0 && (
              <span className="store-status-badge open">
                <span className="store-status-dot"></span>
                Abierto ahora
              </span>
            )}
          </div>
        </div>

        {/* Botón para agregar producto */}
<button 
  onClick={() => setModalProductoAbierto(true)} 
  className="dashboard-add-product-btn"
  style={{
    padding: '16px 32px',
    background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 100%)',
    color: 'white',
    borderRadius: '16px',
    border: 'none',
    fontWeight: '700',
    cursor: 'pointer',
    fontSize: '18px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 12px rgba(30, 64, 175, 0.4)'
  }}
  onMouseEnter={(e) => {
    e.currentTarget.style.background = 'linear-gradient(135deg, #1e3a8a 0%, #312e81 100%)';



    e.currentTarget.style.transform = 'translateY(-2px)';
    e.currentTarget.style.boxShadow = '0 6px 16px rgba(30, 64, 175, 0.5)';
  }}
  onMouseLeave={(e) => {
    e.currentTarget.style.background = 'linear-gradient(135deg, #1e40af 0%, #3730a3 100%)';
    e.currentTarget.style.transform = 'translateY(0)';
    e.currentTarget.style.boxShadow = '0 4px 12px rgba(30, 64, 175, 0.4)';
  }}
>
  <span style={{ fontSize: '24px' }}>➕</span>
  Agregar Producto
</button>
        {/* Botón para editar tienda */}
        <button 
       onClick={() => setModalEditarTienda(true)}
          className="dashboard-edit-btn"
          style={{
            padding: '16px 32px',
            background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
            color: 'white',
            borderRadius: '16px',
            border: 'none',
            fontWeight: '700',
            cursor: 'pointer',
            fontSize: '18px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            transition: 'all 0.3s ease',
            boxShadow: '0 4px 12px rgba(245, 158, 11, 0.4)',
            marginLeft: '16px'
          }}
        >
          <span style={{ fontSize: '24px' }}>✏️</span>
          Editar Tienda
        </button>
      </div>

      {/* Tabs de navegación */}
      <div className="store-tabs-container">
        <div className="store-tabs">
          <button 
            className={`store-tab ${activeTab === 'informacion' ? 'active' : ''}`}
            onClick={() => setActiveTab('informacion')}
          >
            <span className="store-tab-icon">ℹ️</span>
            <span className="store-tab-text">Información</span>
          </button>
          <button 
            className={`store-tab ${activeTab === 'productos' ? 'active' : ''}`}
            onClick={() => setActiveTab('productos')}
          >
            <span className="store-tab-icon">🛍️</span>
            <span className="store-tab-text">Productos</span>
          </button>
        </div>
      </div>

      {/* Contenido según la pestaña activa */}
      {activeTab === 'informacion' ? (
        /* Contenido de Información */
        <div className="store-info-layout">
          
          {/* Primera fila: Acerca de nosotros + Horarios */}
          <div className="store-info-row-two">
            {/* Acerca de nosotros */}
            <div className="store-card">
              <div className="store-card-header">
                <span className="store-card-icon">📝</span>
                <h3 className="store-card-title">Acerca de nosotros</h3>
              </div>
              <p className="store-description">{tienda.descripcion}</p>
            </div>

            {/* Horarios */}
            {((tienda.horario_apertura && tienda.horario_cierre) || diasActivos.length > 0) && (
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">🕒</span>
                  <h3 className="store-card-title">Horarios</h3>
                </div>
                {diasActivos.length > 0 && (
                  <div className="store-days-grid">
                    {Object.entries(diasMap).map(([dia, abr]) => (
                      <div
                        key={dia}
                        className={`store-day-chip ${diasActivos.includes(dia) ? 'active' : 'inactive'}`}
                      >
                        {abr}
                      </div>
                    ))}
                  </div>
                )}
                {(tienda.horario_apertura && tienda.horario_cierre) && (
                  <div className="store-hours">
                    <span className="store-hours-icon">⏰</span>
                    <span className="store-hours-text">{tienda.horario_apertura} - {tienda.horario_cierre}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Segunda fila: Contacto + Síguenos */}
          <div className="store-info-row-two">
            {/* Contacto */}
            <div className="store-card store-card-contact">
              <div className="store-card-header">
                <span className="store-card-icon">📱</span>
                <h3 className="store-card-title">Contacto</h3>
                {tienda.whatsapp && (
                  <a 
                    href={`https://wa.me/${tienda.whatsapp}`} 
                    className="store-whatsapp-icon-btn"
                    target="_blank" 
                    rel="noopener noreferrer"
                    title="Contactar por WhatsApp"
                  >
                    <svg className="whatsapp-svg-icon" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                    </svg>
                  </a>
                )}
              </div>
              <div className="store-contact-list">
                {tienda.contacto && (
                  <a href={`tel:${tienda.contacto}`} className="store-contact-item">
                    <span className="store-contact-icon phone">☎️</span>
                    <div className="store-contact-info">
                      <span className="store-contact-label">Teléfono</span>
                      <span className="store-contact-value">{tienda.contacto}</span>
                    </div>
                  </a>
                )}
              </div>
            </div>

            {/* Redes Sociales */}
            {(tienda.instagram || tienda.facebook) && (
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">🌐</span>
                  <h3 className="store-card-title">Síguenos</h3>
                </div>
                <div className="store-social-grid">
                  {tienda.instagram && (
                    <a href={`https://instagram.com/${tienda.instagram}`} className="store-social-btn instagram" target="_blank" rel="noopener noreferrer">
                      <span className="store-social-icon">📸</span>
                      <span className="store-social-text">Instagram</span>
                    </a>
                  )}
                  {tienda.facebook && (
                    <a href={`https://facebook.com/${tienda.facebook}`} className="store-social-btn facebook" target="_blank" rel="noopener noreferrer">
                      <span className="store-social-icon">👥</span>
                      <span className="store-social-text">Facebook</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Tercera fila: Productos Destacados - Ancho completo */}
          {productosDestacados.length > 0 && (
            <div className="store-info-row-full">
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">🔥</span>
                  <h3 className="store-card-title">Productos destacados</h3>
                </div>
                <div className="store-products-grid">
                  {productosDestacados.map((producto) => {
                    const imageUrl = producto.imagenes[0]?.url_imagen 
                      ? (producto.imagenes[0].url_imagen.startsWith('http') 
                          ? producto.imagenes[0].url_imagen 
                          : producto.imagenes[0].url_imagen.startsWith('/static/')
                            ? `${API_BASE_URL}${producto.imagenes[0].url_imagen}`
                            : `${API_BASE_URL}/static/${producto.imagenes[0].url_imagen}`)
                      : null;
                    
                    return (
                      <div key={producto.producto_id} className="store-product-card">
                        <div className="store-product-image">
                          {imageUrl ? (
                            <img 
                              src={imageUrl} 
                              alt={producto.nombre}
                              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '12px' }}
                            />
                          ) : (
                            <span className="store-product-emoji">📦</span>
                          )}
                        </div>
                        <div className="store-product-info">
                          <h4 className="store-product-name">{producto.nombre}</h4>
                          <div className="store-product-meta">
                            <div className="store-product-rating">
                              <span className="store-product-stars">⭐⭐⭐⭐⭐</span>
                              <span className="store-product-rating-count">(0)</span>
                            </div>
                            {producto.precio_envio === 0 && (
                              <div className="store-product-shipping">
                                🚚 Envío gratis
                              </div>
                            )}
                          </div>
                          <p className="store-product-price">${producto.precio?.toLocaleString()}</p>
                        </div>
                        {producto.stock_disponible && (
                          <div className="store-product-badge">Disponible</div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Cuarta fila: Ubicación - Ancho completo */}
          {tienda.direccion && (
            <div className="store-info-row-full">
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">📍</span>
                  <h3 className="store-card-title">Ubicación</h3>
                </div>
                <p className="store-address">{tienda.direccion}</p>
                {tienda.latitud && tienda.longitud && (
                  <div className="store-map">
                    <MapContainer
                      center={[tienda.latitud, tienda.longitud]}
                      zoom={15}
                      style={{ height: '300px', width: '100%', borderRadius: '12px' }}
                      scrollWheelZoom={false}
                      dragging={true}
                      zoomControl={true}
                    >
                      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                      <Marker position={[tienda.latitud, tienda.longitud]} />
                    </MapContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Quinta fila: Opiniones de clientes - Ancho completo */}
          <div className="store-info-row-full">
            <div className="store-card store-reviews-card">
              <div className="store-card-header">
                <span className="store-card-icon">💬</span>
                <h3 className="store-card-title">Opiniones de clientes</h3>
              </div>
              
              {/* Formulario de nueva reseña */}
              <div className="review-form-container">
                <h4 className="review-form-title">Deja tu opinión</h4>
                
                {/* Selector de estrellas interactivo */}
                <div className="review-star-selector">
                  <span className="review-star-label">Calificación:</span>
                  <div className="review-stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        className={`review-star ${star <= (hoverEstrellas || estrellasSeleccionadas) ? 'active' : ''}`}
                        onClick={() => setEstrellasSeleccionadas(star)}
                        onMouseEnter={() => setHoverEstrellas(star)}
                        onMouseLeave={() => setHoverEstrellas(0)}
                      >
                        ⭐
                      </span>
                    ))}
                  </div>
                  {estrellasSeleccionadas > 0 && (
                    <span className="review-star-count">{estrellasSeleccionadas} de 5 estrellas</span>
                  )}
                </div>

                {/* Input para nombre del cliente */}
                <div className="review-input-group">
                  <label htmlFor="nombreCliente" className="review-input-label">
                    Tu nombre:
                  </label>
                  <input
                    id="nombreCliente"
                    type="text"
                    className="review-input"
                    placeholder="¿Cómo te llamas?"
                    value={nombreCliente}
                    onChange={(e) => setNombreCliente(e.target.value)}
                    maxLength={100}
                  />
                </div>

                {/* Textarea para comentario */}
                <div className="review-input-group">
                  <label htmlFor="comentario" className="review-input-label">
                    Tu opinión:
                  </label>
                  <textarea
                    id="comentario"
                    className="review-textarea"
                    placeholder="Cuéntanos tu experiencia con este negocio..."
                    value={comentario}
                    onChange={(e) => setComentario(e.target.value)}
                    maxLength={500}
                    rows={4}
                  />
                  <span className="review-char-count">{comentario.length}/500 caracteres</span>
                </div>

                {/* Botón de envío */}
                <button
                  className="review-submit-btn"
                  onClick={handleEnviarResena}
                  disabled={enviandoResena || estrellasSeleccionadas === 0 || comentario.trim().length < 10 || nombreCliente.trim().length < 2}
                >
                  {enviandoResena ? (
                    <>
                      <span className="review-btn-spinner"></span>
                      Enviando...
                    </>
                  ) : (
                    <>
                      <span className="review-btn-icon">📝</span>
                      Publicar opinión
                    </>
                  )}
                </button>
              </div>

              {/* Lista de reseñas existentes */}
              <div className="store-reviews-container">
                {calificaciones.length === 0 ? (
                  <div className="store-reviews-empty">
                    <div className="reviews-empty-icon">⭐⭐⭐⭐⭐</div>
                    <h4 className="reviews-empty-title">Aún no hay reseñas</h4>
                    <p className="reviews-empty-text">
                      Sé el primero en dejar tu opinión sobre este negocio
                    </p>
                  </div>
                ) : (
                  <div className="reviews-list">
                    <h4 className="reviews-list-title">
                      {calificaciones.length} {calificaciones.length === 1 ? 'reseña' : 'reseñas'}
                    </h4>
                    {calificaciones.map((calificacion) => (
                      <div key={calificacion.id} className="review-card">
                        <div className="review-card-header">
                          <div className="review-card-avatar">
                            {calificacion.nombre_cliente.charAt(0).toUpperCase()}
                          </div>
                          <div className="review-card-info">
                            <h5 className="review-card-name">{calificacion.nombre_cliente}</h5>
                            <div className="review-card-stars">
                              {renderEstrellas(calificacion.estrellas)}
                            </div>
                          </div>
                          <span className="review-card-date">
                            {new Date(calificacion.fecha).toLocaleDateString('es-ES', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </span>
                        </div>
                        <p className="review-card-comment">{calificacion.comentario}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      ) : (
        /* Vista de Productos */
        <div className="store-products-view">
          {/* Barra de búsqueda y filtros */}
          <div className="products-filters-bar">
            <div className="products-search-box">
              <svg className="search-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Buscar productos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="products-search-input"
              />
            </div>
            
            <div className="products-filters">
              <div className="filter-group">
                <label className="filter-label">CATEGORÍA:</label>
                <select 
                  value={categoryFilter} 
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="todos">Todos</option>
                  <option value="tecnologia">💻 Tecnología</option>
                  <option value="ropa">👕 Ropa y Accesorios</option>
                  <option value="hogar">🏠 Hogar y Jardín</option>
                  <option value="alimentacion">🍕 Alimentación</option>
                  <option value="salud">💊 Salud y Belleza</option>
                  <option value="deportes">⚽ Deportes</option>
                </select>
              </div>
              
              <div className="filter-group">
                <label className="filter-label">ENVÍO:</label>
                <select 
                  value={shippingFilter} 
                  onChange={(e) => setShippingFilter(e.target.value)}
                  className="filter-select"
                >
                  <option value="todos">Todos</option>
                  <option value="gratis">Envío gratis</option>
                  <option value="pago">Con costo</option>
                </select>
              </div>
            </div>
          </div>

          {/* Resultados */}
          <div className="products-results-info">
            <p className="results-count">
              {productosFiltrados.length} producto{productosFiltrados.length !== 1 ? 's' : ''} encontrado{productosFiltrados.length !== 1 ? 's' : ''}
            </p>
          </div>

          {/* Grid de productos */}
          {productosFiltrados.length > 0 ? (
            <div className="products-catalog-grid">
              {productosFiltrados.map((producto) => {
                // Crear array de badges disponibles
                const badges = [];
                
                if (producto.descuento_porcentaje && producto.descuento_porcentaje > 0) {
                  badges.push({ type: 'discount', text: `-${producto.descuento_porcentaje}%` });
                }
                
                if (producto.precio_envio === 0) {
                  badges.push({ type: 'shipping', text: 'ENVÍO GRATIS' });
                }
                
                if (producto.cantidad_disponible && producto.cantidad_disponible <= 5 && producto.cantidad_disponible > 0) {
                  badges.push({ type: 'limited', text: '¡ÚLTIMAS UNIDADES!' });
                }
                
                if (!producto.stock_disponible) {
                  badges.push({ type: 'stock', text: 'AGOTADO' });
                }

                return (

              <div 
                key={producto.producto_id} 
                className="product-catalog-card"

onClick={() => {
  // CONTAR LA VISITA (con localStorage)
  actualizarVisitas(producto.producto_id);
  
  setProductoSeleccionado(producto);
  setModalDetalleAbierto(true);
}}

                style={{ cursor: 'pointer' }}
>



                  {/* Badges rotativos */}
                  {badges.length > 0 && (
                    <div className="product-badges-rotating">
                      {badges.map((badge, index) => (
                        <span 
                          key={index}
                          className={`product-badge-animated ${badge.type}`}
                          style={{
                            animationDelay: `${index * 3}s`
                          }}
                        >
                          {badge.text}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Imagen del producto */}
                  <div className="product-catalog-image">
                    {producto.imagenes[0] ? (
                      <img 
                        src={producto.imagenes[0].url_imagen.startsWith('http') 
                          ? producto.imagenes[0].url_imagen 
                          : producto.imagenes[0].url_imagen.startsWith('/static/')
                            ? `${API_BASE_URL}${producto.imagenes[0].url_imagen}`
                            : `${API_BASE_URL}/static/${producto.imagenes[0].url_imagen}`} 
                        alt={producto.nombre}
                      />
                    ) : (
                      <span className="product-catalog-emoji">📦</span>
                    )}
                  </div>

                  {/* Info del producto */}
                  <div className="product-catalog-info">
                    <h3 className="product-catalog-name">{producto.nombre}</h3>
                    
                    <div className="product-catalog-pricing">
                      {producto.precio_descuento && (
                        <span className="product-original-price">
                          ${producto.precio?.toLocaleString()}
                        </span>
                      )}
                      <span className="product-current-price">
                        ${(producto.precio_descuento || producto.precio)?.toLocaleString()}
                      </span>
                    </div>

                    <div className="product-catalog-meta">
                      <div className="product-rating">
                        <span className="rating-stars">⭐⭐⭐⭐⭐</span>
                        <span className="rating-count">(48)</span>
                      </div>
                      <span className="product-stock-badge">
                        {producto.cantidad_disponible || 10} DISPONIBLES
                      </span>
                    </div>

                    {/* Botón de acción */}
                    <div className="product-actions-wrapper">
                      <button className="product-add-btn">
                        <svg className="cart-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24" width="18" height="18">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        AGREGAR
                      </button>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          ) : (
            <div className="products-empty-state">
              <div className="empty-state-icon">🔍</div>
              <h3 className="empty-state-title">No se encontraron productos</h3>
              <p className="empty-state-text">
                {productos.length === 0 
                  ? 'Aún no has agregado productos a tu tienda'
                  : 'Intenta ajustar los filtros o buscar con otros términos'}
              </p>
              {productos.length === 0 ? (
                <button 
                  onClick={() => setModalProductoAbierto(true)}
                  className="empty-state-button"
                >
                  Agregar Primer Producto
                </button>
              ) : (
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setShippingFilter('todos');
                    setCategoryFilter('todos');
                  }}
                  className="empty-state-button"
                >
                  Limpiar filtros
                </button>
              )}
            </div>
          )}
        </div>
      )}

        {/* Modal de detalle del producto */}
        {productoSeleccionado && (
          <ProductModal 
            producto={productoSeleccionado}
            isOpen={modalDetalleAbierto}
            onClose={() => setModalDetalleAbierto(false)}
          />
        )}

        {/* Modal para agregar producto */}
        {modalProductoAbierto && (
          <div className="product-modal-overlay">
            <div className="product-modal-container">
              <div className="product-modal-header">
                <h2 className="product-modal-title">Agregar Producto</h2>
                <button 
                  onClick={() => setModalProductoAbierto(false)} 
                  className="product-modal-close"
                >
                  ✕
                </button>
              </div>
                         <div className="product-modal-content">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  
                  {/* Foto de perfil */}
                  <div>
                    <label className="review-input-label">Foto de Perfil:</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
                      {fotoPerfilUrl && (
                        <img 
                          src={fotoPerfilUrl} 
                          alt="Preview" 
                          style={{ 
                            width: '80px', 
                            height: '80px', 
                            borderRadius: '12px',
                            objectFit: 'cover'
                          }} 
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          if (e.target.files && e.target.files[0]) {
                            setFormData(prev => ({
                              ...prev,
                              foto_perfil: e.target.files![0]
                            }));
                          }
                        }}
                        className="review-input"
                      />
                    </div>
                  </div>

                  {/* Nombre de la tienda */}
                  <div>
                    <label className="review-input-label">Nombre de la Tienda:</label>
                    <input
                      type="text"
                      value={formData.nombre}
                      onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))}
                      className="review-input"
                      placeholder="Nombre de tu tienda"
                    />
                  </div>

                  {/* Descripción */}
                  <div>
                    <label className="review-input-label">Descripción:</label>
                    <textarea
                      value={formData.descripcion}
                      onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
                      className="review-textarea"
                      placeholder="Describe tu tienda..."
                      rows={4}
                    />
                  </div>

                  {/* Botones de acción */}
                  <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => setEditando(false)}
                      style={{
                        padding: '12px 24px',
                        background: '#6b7280',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          // Aquí iría la llamada a tu API para actualizar la tienda
                          // await storeService.actualizarTienda(tienda.tienda_id, formData);
                          
                          // Recargar datos
                          await cargarDatos();
                          setEditando(false);
                          toast.success('Tienda actualizada exitosamente');
                        } catch (error) {
                          toast.error('Error al actualizar la tienda');
                        }
                      }}
                      style={{
                        padding: '12px 24px',
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: '600'
                      }}
                    >
                      Guardar Cambios
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
                )}
        
{/* Modal para editar tienda */}
{modalEditarTienda && (
  <div className="product-modal-overlay">
    <div className="product-modal-container">
      <div className="product-modal-header">
        <h2 className="product-modal-title">Editar Tienda</h2>
        <button 
          onClick={() => setModalEditarTienda(false)} 
          className="product-modal-close"
        >
          ✕
        </button>
      </div>
      <div className="product-modal-content">
        {/* REEMPLAZA TODO ESTE CONTENIDO */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Foto de perfil */}
          <div>
            <label className="review-input-label">Foto de Perfil:</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' }}>
              {formData.foto_perfil_preview ? (
                <img 
                  src={formData.foto_perfil_preview} 
                  alt="Preview" 
                  style={{ 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '12px',
                    objectFit: 'cover'
                  }} 
                />
              ) : (
                <div style={{
                  width: '80px',
                  height: '80px',
                  borderRadius: '12px',
                  background: '#f3f4f6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px'
                }}>
                  🏪
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleFotoChange}
                className="review-input"
              />
            </div>
          </div>

          {/* Nombre de la tienda */}
          <div>
            <label className="review-input-label">Nombre de la Tienda:</label>
            <input
              type="text"
              value={formData.nombre}
              onChange={(e) => setFormData(prev => ({ ...prev, nombre: e.target.value }))}
              className="review-input"
              placeholder="Nombre de tu tienda"
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="review-input-label">Descripción:</label>
            <textarea
              value={formData.descripcion}
              onChange={(e) => setFormData(prev => ({ ...prev, descripcion: e.target.value }))}
              className="review-textarea"
              placeholder="Describe tu tienda..."
              rows={4}
            />
          </div>

          {/* Botones de acción */}
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button
              onClick={() => setModalEditarTienda(false)}
              style={{
                padding: '12px 24px',
                background: '#6b7280',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '600'
              }}
            >
              Cancelar
            </button>
            <button
              onClick={handleActualizarTienda}
              disabled={cargando}
              style={{
                padding: '12px 24px',
                background: cargando ? '#9ca3af' : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: cargando ? 'not-allowed' : 'pointer',
                fontWeight: '600'
              }}
            >
              {cargando ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </div>
        {/* FIN DEL CONTENIDO REEMPLAZADO */}
      </div>
    </div>
  </div>
)}
      </div>
    </div>
        
  );
}