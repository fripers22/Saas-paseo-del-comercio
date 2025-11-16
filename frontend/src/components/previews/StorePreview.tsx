import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import '../../styles/ModernPreviews.css';
import { useMemo, useState } from 'react';

interface StorePreviewProps {
  nombre?: string;
  descripcion?: string;
  categoria?: string;
  horarios?: string;
  telefono?: string;
  whatsapp?: string;
  instagram?: string;
  facebook?: string;
  direccion_fisica?: string;
  fotoPerfil?: File | null;
  fotoPortada?: File | null;
  latitud?: number;
  longitud?: number;
  diasActivos?: string[];
}

export default function StorePreview({
  nombre = 'Nombre de tu tienda',
  descripcion = 'Descripción de tu negocio...',
  categoria = 'local',
  horarios,
  telefono,
  whatsapp,
  instagram,
  facebook,
  direccion_fisica,
  fotoPerfil,
  fotoPortada,
  latitud,
  longitud,
  diasActivos = []
}: StorePreviewProps) {
  
  // Convertir File a URL para mostrar preview (optimizado con useMemo)
  const fotoPerfilUrl = useMemo(() => 
    fotoPerfil ? URL.createObjectURL(fotoPerfil) : null, 
    [fotoPerfil]
  );
  const fotoPortadaUrl = useMemo(() => 
    fotoPortada ? URL.createObjectURL(fotoPortada) : null, 
    [fotoPortada]
  );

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

  const categoriaInfo = categoriasData[categoria] || categoriasData.local;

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

  // Estado para las pestañas
  const [activeTab, setActiveTab] = useState<'informacion' | 'productos'>('informacion');
  
  // Estado para filtros de productos
  const [selectedCategory, setSelectedCategory] = useState<string>('todos');
  const [shippingFilter, setShippingFilter] = useState<string>('todos');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Productos de ejemplo más completos
  const productosEjemplo = [
    { 
      id: 1, 
      nombre: 'Producto Premium 1', 
      precio: 125000, 
      imagen: '🎁',
      categoria: 'destacados',
      envioGratis: true,
      descuento: 15,
      stock: 10
    },
    { 
      id: 2, 
      nombre: 'Producto Especial 2', 
      precio: 85000, 
      imagen: '⭐',
      categoria: 'nuevos',
      envioGratis: false,
      descuento: 0,
      stock: 25
    },
    { 
      id: 3, 
      nombre: 'Oferta del día 3', 
      precio: 45000, 
      imagen: '🔥',
      categoria: 'ofertas',
      envioGratis: true,
      descuento: 30,
      stock: 5
    },
    { 
      id: 4, 
      nombre: 'Producto Popular 4', 
      precio: 95000, 
      imagen: '💎',
      categoria: 'destacados',
      envioGratis: true,
      descuento: 10,
      stock: 15
    },
    { 
      id: 5, 
      nombre: 'Nuevo Producto 5', 
      precio: 65000, 
      imagen: '🎨',
      categoria: 'nuevos',
      envioGratis: false,
      descuento: 0,
      stock: 30
    },
    { 
      id: 6, 
      nombre: 'Mega Oferta 6', 
      precio: 110000, 
      imagen: '🚀',
      categoria: 'ofertas',
      envioGratis: true,
      descuento: 25,
      stock: 8
    },
  ];

  // Productos destacados para la vista de información
  const productosDestacados = productosEjemplo.slice(0, 3).map(p => ({
    nombre: p.nombre,
    precio: `$${p.precio.toLocaleString()}`,
    imagen: p.imagen
  }));

  // Filtrar productos
  const productosFiltrados = productosEjemplo.filter(producto => {
    const matchCategory = selectedCategory === 'todos' || producto.categoria === selectedCategory;
    const matchShipping = shippingFilter === 'todos' || 
                         (shippingFilter === 'gratis' && producto.envioGratis) ||
                         (shippingFilter === 'pago' && !producto.envioGratis);
    const matchSearch = producto.nombre.toLowerCase().includes(searchTerm.toLowerCase());
    return matchCategory && matchShipping && matchSearch;
  });

  return (
    <div className="browser-window">
      {/* Barra de navegador simulada */}
      <div className="browser-header">
        <div className="browser-buttons">
          <span className="browser-button close"></span>
          <span className="browser-button minimize"></span>
          <span className="browser-button maximize"></span>
        </div>
        <div className="browser-address-bar">
          <span className="browser-lock">🔒</span>
          <span className="browser-url">pasajedelcomercio.com/{nombre.toLowerCase().replace(/\s+/g, '-')}</span>
        </div>
      </div>

      {/* Contenido del preview */}
      <div className="browser-content modern-store-preview">
        
        {/* Hero Section con Portada Mejorada */}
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

        {/* Header con logo y nombre - Diseño card flotante */}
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
            <h1 className="store-name">{nombre}</h1>
            <div className="store-meta">
              <div className="store-rating">
                <span className="store-stars">⭐⭐⭐⭐⭐</span>
                <span className="store-rating-text">4.8 (124 reseñas)</span>
              </div>
              {diasActivos.length > 0 && (
                <span className="store-status-badge open">
                  <span className="store-status-dot"></span>
                  Abierto ahora
                </span>
              )}
            </div>
          </div>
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
          /* Contenido de Información - Nueva distribución */
          <div className="store-info-layout">
            
            {/* Primera fila: Acerca de nosotros + Horarios */}
            <div className="store-info-row-two">
              {/* Acerca de nosotros */}
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">📝</span>
                  <h3 className="store-card-title">Acerca de nosotros</h3>
                </div>
                <p className="store-description">{descripcion}</p>
              </div>

              {/* Horarios */}
              {(horarios || diasActivos.length > 0) && (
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
                  {horarios && (
                    <div className="store-hours">
                      <span className="store-hours-icon">⏰</span>
                      <span className="store-hours-text">{horarios}</span>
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
                  {/* Icono de WhatsApp en esquina superior derecha */}
                  {whatsapp && (
                    <a 
                      href={`https://wa.me/${whatsapp}`} 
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
                  {telefono && (
                    <a href={`tel:${telefono}`} className="store-contact-item">
                      <span className="store-contact-icon phone">☎️</span>
                      <div className="store-contact-info">
                        <span className="store-contact-label">Teléfono</span>
                        <span className="store-contact-value">{telefono}</span>
                      </div>
                    </a>
                  )}
                </div>
              </div>

              {/* Redes Sociales */}
              {(instagram || facebook) && (
                <div className="store-card">
                  <div className="store-card-header">
                    <span className="store-card-icon">🌐</span>
                    <h3 className="store-card-title">Síguenos</h3>
                  </div>
                  <div className="store-social-grid">
                    {instagram && (
                      <a href={`https://instagram.com/${instagram}`} className="store-social-btn instagram" target="_blank" rel="noopener noreferrer">
                        <span className="store-social-icon">📸</span>
                        <span className="store-social-text">Instagram</span>
                      </a>
                    )}
                    {facebook && (
                      <a href={`https://facebook.com/${facebook}`} className="store-social-btn facebook" target="_blank" rel="noopener noreferrer">
                        <span className="store-social-icon">👥</span>
                        <span className="store-social-text">Facebook</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Tercera fila: Productos Destacados - Ancho completo */}
            <div className="store-info-row-full">
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">🔥</span>
                  <h3 className="store-card-title">Productos destacados</h3>
                </div>
                <div className="store-products-grid">
                  {productosDestacados.map((producto, index) => (
                    <div key={index} className="store-product-card">
                      <div className="store-product-image">
                        <span className="store-product-emoji">{producto.imagen}</span>
                      </div>
                      <div className="store-product-info">
                        <h4 className="store-product-name">{producto.nombre}</h4>
                        <p className="store-product-price">{producto.precio}</p>
                      </div>
                      <div className="store-product-badge">Nuevo</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Cuarta fila: Opiniones de clientes - Ancho completo */}
            <div className="store-info-row-full">
              <div className="store-card">
                <div className="store-card-header">
                  <span className="store-card-icon">💬</span>
                  <h3 className="store-card-title">Opiniones de clientes</h3>
                </div>
                <div className="store-testimonials">
                  <div className="store-testimonial">
                    <div className="store-testimonial-header">
                      <div className="store-testimonial-avatar">👤</div>
                      <div>
                        <h4 className="store-testimonial-name">María González</h4>
                        <div className="store-testimonial-stars">⭐⭐⭐⭐⭐</div>
                      </div>
                    </div>
                    <p className="store-testimonial-text">
                      Excelente servicio y productos de calidad. ¡Muy recomendado!
                    </p>
                  </div>
                  <div className="store-testimonial">
                    <div className="store-testimonial-header">
                      <div className="store-testimonial-avatar">👤</div>
                      <div>
                        <h4 className="store-testimonial-name">Carlos Ramírez</h4>
                        <div className="store-testimonial-stars">⭐⭐⭐⭐⭐</div>
                      </div>
                    </div>
                    <p className="store-testimonial-text">
                      Atención rápida y precios justos. Volveré a comprar.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quinta fila: Ubicación - Ancho completo */}
            {(direccion_fisica || (latitud && longitud)) && (
              <div className="store-info-row-full">
                <div className="store-card">
                  <div className="store-card-header">
                    <span className="store-card-icon">📍</span>
                    <h3 className="store-card-title">Ubicación</h3>
                  </div>
                  {direccion_fisica && (
                    <p className="store-address">{direccion_fisica}</p>
                  )}
                  {latitud && longitud && (
                    <div className="store-map">
                      <MapContainer
                        center={[latitud, longitud]}
                        zoom={15}
                        style={{ height: '300px', width: '100%', borderRadius: '12px' }}
                        scrollWheelZoom={false}
                        dragging={false}
                        zoomControl={false}
                      >
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[latitud, longitud]} />
                      </MapContainer>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        ) : (
          /* Vista de Productos con diseño profesional */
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
                  <label className="filter-label">Categoría:</label>
                  <select 
                    value={selectedCategory} 
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="filter-select"
                  >
                    <option value="todos">Todos</option>
                    <option value="destacados">Destacados</option>
                    <option value="nuevos">Nuevos</option>
                    <option value="ofertas">Ofertas</option>
                  </select>
                </div>
                
                <div className="filter-group">
                  <label className="filter-label">Envío:</label>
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
            <div className="products-catalog-grid">
              {productosFiltrados.map((producto) => (
                <div key={producto.id} className="product-catalog-card">
                  {/* Badges */}
                  <div className="product-badges">
                    {producto.descuento > 0 && (
                      <span className="product-badge discount">-{producto.descuento}%</span>
                    )}
                    {producto.envioGratis && (
                      <span className="product-badge shipping">Envío gratis</span>
                    )}
                    {producto.stock < 10 && (
                      <span className="product-badge stock">¡Últimas unidades!</span>
                    )}
                  </div>

                  {/* Imagen del producto */}
                  <div className="product-catalog-image">
                    <span className="product-catalog-emoji">{producto.imagen}</span>
                  </div>

                  {/* Info del producto */}
                  <div className="product-catalog-info">
                    <h3 className="product-catalog-name">{producto.nombre}</h3>
                    
                    <div className="product-catalog-pricing">
                      {producto.descuento > 0 && (
                        <span className="product-original-price">
                          ${Math.round(producto.precio / (1 - producto.descuento / 100)).toLocaleString()}
                        </span>
                      )}
                      <span className="product-current-price">
                        ${producto.precio.toLocaleString()}
                      </span>
                    </div>

                    <div className="product-catalog-meta">
                      <div className="product-rating">
                        <span className="rating-stars">⭐⭐⭐⭐⭐</span>
                        <span className="rating-count">(48)</span>
                      </div>
                      <span className="product-stock">{producto.stock} disponibles</span>
                    </div>

                    {/* Botón de acción */}
                    <div className="product-actions">
                      <button className="product-action-btn primary">
                        <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        Agregar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Mensaje si no hay resultados */}
            {productosFiltrados.length === 0 && (
              <div className="products-empty-state">
                <div className="empty-state-icon">🔍</div>
                <h3 className="empty-state-title">No se encontraron productos</h3>
                <p className="empty-state-text">
                  Intenta ajustar los filtros o buscar con otros términos
                </p>
                <button 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCategory('todos');
                    setShippingFilter('todos');
                  }}
                  className="empty-state-button"
                >
                  Limpiar filtros
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

