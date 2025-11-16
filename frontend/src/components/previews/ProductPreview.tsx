import { useState, useMemo, useEffect } from 'react';
import '../../styles/ModernPreviews.css';

interface ProductPreviewProps {
  nombre?: string;
  descripcion?: string;
  precio?: string;
  categoria?: string;
  envioGratis?: boolean;
  stockDisponible?: boolean;
  cantidadDisponible?: number;
  imagenes?: File[];
  // Campos de descuento
  tieneDescuento?: boolean;
  precioOriginal?: string;
  // Campos específicos
  talla?: string;
  color?: string;
  material?: string;
  marca?: string;
  modelo?: string;
  peso?: string;
  dimensiones?: string;
  garantia?: string;
  editorHeight?: number;
}

export default function ProductPreview({
  nombre = 'Nombre del producto',
  descripcion = 'Descripción del producto...',
  precio = '$0',
  categoria = 'tecnologia',
  envioGratis = true,
  stockDisponible = true,
  cantidadDisponible = 0,
  imagenes = [],
  tieneDescuento = false,
  precioOriginal = '$0',
  talla,
  color,
  material,
  marca,
  modelo,
  peso,
  dimensiones,
  garantia,
  editorHeight = 500
}: ProductPreviewProps) {
  
  console.log('🎨 [ProductPreview] RENDER:', {
    cantidadImagenes: imagenes.length,
    nombresImagenes: imagenes.map(img => img.name),
    sonFiles: imagenes.every(img => img instanceof File),
    timestamp: new Date().toISOString()
  });
  
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedTalla, setSelectedTalla] = useState(talla || 'M');
  const [selectedColor, setSelectedColor] = useState(color || 'Azul');
  const [transitionDirection, setTransitionDirection] = useState<'left' | 'right'>('right');
  const [transitionType, setTransitionType] = useState<'slide' | 'fade' | 'zoom' | 'flip' | 'rotate'>('slide');
  const [isPaused, setIsPaused] = useState(false);
  
  // Convertir Files a URLs para preview
  // Usar nombres + lastModified como key para forzar actualización cuando cambian las imágenes
  const imagenesKey = useMemo(() => 
    imagenes.map(img => `${img.name}_${img.lastModified}`).join('|'),
    [imagenes]
  );
  
  const imagenesUrls = useMemo(() => {
    console.log('🖼️ [ProductPreview] useMemo creando URLs:', {
      cantidadImagenes: imagenes.length,
      key: imagenesKey
    });
    const urls = imagenes.map(img => {
      const url = URL.createObjectURL(img);
      console.log('✅ [ProductPreview] URL creada:', { nombre: img.name, url });
      return url;
    });
    console.log('📊 [ProductPreview] URLs totales creadas:', urls.length);
    return urls;
  }, [imagenes, imagenesKey]);

  // Limpiar URLs cuando las imágenes cambien o el componente se desmonte
  useEffect(() => {
    const currentUrls = [...imagenesUrls];
    
    return () => {
      console.log('🧹 [ProductPreview] Limpiando URLs antiguas:', currentUrls.length);
      currentUrls.forEach(url => {
        try {
          URL.revokeObjectURL(url);
        } catch (e) {
          // URL ya liberada
        }
      });
    };
  }, [imagenesKey]); // Limpiar cuando cambie el key (detecta ediciones)

  // Forzar actualización inmediata cuando cambia imagenesKey (detecta ediciones de recorte)
  useEffect(() => {
    console.log('🔄 [ProductPreview] imagenesKey cambió, forzando re-render inmediato');
    // Forzar que la imagen actual se vuelva a renderizar
    setSelectedImage(prev => {
      // Mantener el mismo índice pero forzar actualización
      const newIndex = prev;
      // Trigger re-render inmediato
      setTransitionType('fade');
      return newIndex;
    });
  }, [imagenesKey]);

  // Resetear imagen seleccionada si el índice es inválido
  useEffect(() => {
    if (selectedImage >= imagenesUrls.length && imagenesUrls.length > 0) {
      setSelectedImage(0);
    }
  }, [imagenesUrls.length, selectedImage]);

  // Transición automática de imágenes cada 4 segundos
  useEffect(() => {
    if (imagenesUrls.length <= 1 || isPaused) return;

    const transitionTypes: Array<'slide' | 'fade' | 'zoom' | 'flip' | 'rotate'> = ['slide', 'fade', 'zoom', 'flip', 'rotate'];
    
    const interval = setInterval(() => {
      // Cambiar a tipo de transición aleatorio
      const randomType = transitionTypes[Math.floor(Math.random() * transitionTypes.length)];
      setTransitionType(randomType);
      
      // Avanzar a la siguiente imagen
      setSelectedImage((prev) => {
        const next = prev === imagenesUrls.length - 1 ? 0 : prev + 1;
        setTransitionDirection(next > prev ? 'right' : 'left');
        return next;
      });
    }, 4000); // Cambiar cada 4 segundos

    return () => clearInterval(interval);
  }, [imagenesUrls.length, isPaused]);

  // Categorías con info
  const categoriasData: Record<string, { emoji: string; color: string; nombre: string }> = {
    tecnologia: { emoji: '💻', color: '#3b82f6', nombre: 'Tecnología' },
    ropa: { emoji: '👕', color: '#8b5cf6', nombre: 'Moda' },
    hogar: { emoji: '🏠', color: '#f97316', nombre: 'Hogar' },
    alimentacion: { emoji: '🍔', color: '#ef4444', nombre: 'Alimentación' },
    salud: { emoji: '⚕️', color: '#14b8a6', nombre: 'Salud' },
    deportes: { emoji: '⚽', color: '#10b981', nombre: 'Deportes' },
    electronica: { emoji: '🔌', color: '#6366f1', nombre: 'Electrónica' },
    muebles: { emoji: '🛋️', color: '#f59e0b', nombre: 'Muebles' },
    juguetes: { emoji: '🧸', color: '#ec4899', nombre: 'Juguetes' },
    libros: { emoji: '📚', color: '#06b6d4', nombre: 'Libros' }
  };

  const categoriaInfo = categoriasData[categoria] || categoriasData.tecnologia;

  // Calcular descuento y ahorro
  const precioNumerico = parseFloat(precio.replace(/[^0-9]/g, ''));
  const precioOriginalNumerico = tieneDescuento && precioOriginal 
    ? parseFloat(precioOriginal.replace(/[^0-9]/g, '')) 
    : 0;
  
  const ahorro = tieneDescuento && precioOriginalNumerico > precioNumerico 
    ? precioOriginalNumerico - precioNumerico 
    : 0;
  
  const porcentajeDescuento = tieneDescuento && precioOriginalNumerico > 0 && ahorro > 0
    ? Math.round((ahorro / precioOriginalNumerico) * 100)
    : 0;

  // Tallas y colores de ejemplo
  const tallasDisponibles = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const coloresDisponibles = [
    { nombre: 'Negro', hex: '#1f2937' },
    { nombre: 'Azul', hex: '#3b82f6' },
    { nombre: 'Rojo', hex: '#ef4444' },
    { nombre: 'Verde', hex: '#10b981' },
  ];

  return (
    <div className="browser-window">
      {/* Barra de navegador */}
      <div className="browser-header">
        <div className="browser-buttons">
          <span className="browser-button close"></span>
          <span className="browser-button minimize"></span>
          <span className="browser-button maximize"></span>
        </div>
        <div className="browser-address-bar">
          <span className="browser-lock">🔒</span>
          <span className="browser-url">pasajedelcomercio.com/producto/{nombre.toLowerCase().replace(/\s+/g, '-')}</span>
        </div>
      </div>

      {/* Contenido principal */}
      <div className="browser-content product-preview-modern">
        
        {/* Breadcrumbs minimalistas */}
        <nav className="breadcrumbs-modern">
          <span className="breadcrumb-link">Inicio</span>
          <span className="breadcrumb-sep">→</span>
          <span className="breadcrumb-link">{categoriaInfo.nombre}</span>
          <span className="breadcrumb-sep">→</span>
          <span className="breadcrumb-current">{nombre}</span>
        </nav>

        {/* Layout vertical centrado */}
        <div className="product-layout-vertical">
          
          {/* Sección 1: Galería de imágenes centrada */}
          <div className="gallery-section-centered">
            {imagenesUrls.length > 0 ? (
              <>
                {/* Imagen principal grande centrada con transición */}
                <div className="main-image-container-centered">
                  <img 
                    key={`${imagenesKey}-${selectedImage}`}
                    src={imagenesUrls[selectedImage]} 
                    alt={nombre} 
                    className={`main-product-image-centered image-transition-${transitionType}-${transitionDirection}`}
                  />
                  
                  {/* Badges flotantes */}
                  {porcentajeDescuento > 0 && (
                    <div className="floating-badge discount-badge">
                      <span className="discount-percent">-{porcentajeDescuento}%</span>
                    </div>
                  )}
                  
                  {envioGratis && (
                    <div className="floating-badge shipping-badge-top-right">
                      <svg className="badge-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                      </svg>
                      <span>Envío GRATIS</span>
                    </div>
                  )}
                  
                  {/* Botones de navegación */}
                  {imagenesUrls.length > 1 && (
                    <>
                      <button
                        className="nav-button nav-button-prev"
                        onClick={() => {
                          setTransitionType('slide');
                          setTransitionDirection('left');
                          setSelectedImage((prev) => (prev === 0 ? imagenesUrls.length - 1 : prev - 1));
                        }}
                        type="button"
                        aria-label="Imagen anterior"
                      >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                        </svg>
                      </button>
                      
                      <button
                        className="nav-button nav-button-next"
                        onClick={() => {
                          setTransitionType('slide');
                          setTransitionDirection('right');
                          setSelectedImage((prev) => (prev === imagenesUrls.length - 1 ? 0 : prev + 1));
                        }}
                        type="button"
                        aria-label="Imagen siguiente"
                      >
                        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                        </svg>
                      </button>
                      
                      {/* Indicador de posición con botón play/pause integrado */}
                      <div className="image-position-indicator">
                        <span>{selectedImage + 1}</span>
                        <span className="separator">/</span>
                        <span>{imagenesUrls.length}</span>
                        
                        {/* Botón de play/pause integrado */}
                        <button
                          className="play-pause-btn-inline"
                          onClick={() => setIsPaused(!isPaused)}
                          type="button"
                          aria-label={isPaused ? 'Reproducir' : 'Pausar'}
                          title={isPaused ? 'Reproducir slideshow' : 'Pausar slideshow'}
                        >
                          {isPaused ? (
                            <svg fill="currentColor" viewBox="0 0 24 24">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          ) : (
                            <svg fill="currentColor" viewBox="0 0 24 24">
                              <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="gallery-placeholder-centered">
                <svg className="placeholder-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p>Agrega imágenes del producto</p>
              </div>
            )}
          </div>

          {/* Sección 2: Información del producto */}
          <div className="product-info-centered">
            
            {/* Header con categoría y meta info */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px', width: '100%', alignSelf: 'stretch' }}>
              
              {/* Izquierda: Rating y ventas */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-start' }}>
                <div className="rating-display">
                  {'⭐'.repeat(5)}
                  <span className="rating-number">4.9</span>
                  <span className="rating-count">(89)</span>
                </div>
                <div className="sales-display">
                  <span className="fire-icon">🔥</span>
                  <span className="sales-number">156 vendidos</span>
                </div>
              </div>

              {/* Derecha: Categoría badge */}
              <div className="category-badge-modern" style={{ 
                background: `linear-gradient(135deg, ${categoriaInfo.color}15, ${categoriaInfo.color}05)`,
                borderColor: categoriaInfo.color,
                margin: 0
              }}>
                <span style={{ fontSize: '1.25rem' }}>{categoriaInfo.emoji}</span>
                <span style={{ color: categoriaInfo.color, fontWeight: 600 }}>{categoriaInfo.nombre}</span>
              </div>
            </div>

            {/* Título */}
            <h1 className="product-title-centered">{nombre}</h1>

            {/* Precio */}
            <div style={{ marginBottom: '16px', width: '100%', maxWidth: '500px', alignSelf: 'center' }}>
              <div className="price-card-centered" style={{ margin: 0, maxWidth: 'none', background: 'transparent', border: 'none', padding: 0 }}>
                <div className="price-row">
                  {tieneDescuento && precioOriginalNumerico > 0 && (
                    <span className="price-label-old">${precioOriginalNumerico.toLocaleString('es-CO')}</span>
                  )}
                  <span className="price-current-big">
                    {precioNumerico > 0 ? `$${precioNumerico.toLocaleString('es-CO')}` : precio}
                  </span>
                  {porcentajeDescuento > 0 && (
                    <span className="discount-pill">-{porcentajeDescuento}%</span>
                  )}
                </div>
                {ahorro > 0 && (
                  <div className="savings-row">
                    <svg className="savings-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>Ahorras: ${ahorro.toLocaleString('es-CO')}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Stock */}
            <div className="stock-indicator-centered">
              <div className={`stock-dot ${stockDisponible ? 'available' : 'unavailable'}`}></div>
              <span className="stock-text">
                {stockDisponible ? 'Disponible' : 'Agotado'}
                {stockDisponible && cantidadDisponible > 0 && ` • ${cantidadDisponible} unidades`}
              </span>
            </div>

            {/* Botones de acción */}
            <div className="action-buttons-centered">
              <button className="btn-add-cart" disabled={!stockDisponible}>
                <svg className="btn-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span>Agregar al carrito</span>
              </button>
              
              <button className="btn-whatsapp">
                <svg className="btn-icon" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
                </svg>
                <span>Consultar</span>
              </button>
            </div>
          </div>

          {/* Sección 3: Garantías e información de envío */}
          <div className="guarantees-section-centered">
            <div className="guarantee-item-modern">
              <svg className="guarantee-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <div>
                <strong>Compra protegida</strong>
                <small>Garantía 100%</small>
              </div>
            </div>
            
            <div className="guarantee-item-modern">
              <svg className="guarantee-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <div>
                <strong>Devolución gratis</strong>
                <small>30 días</small>
              </div>
            </div>
            
            <div className="guarantee-item-modern">
              <svg className="guarantee-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
              <div>
                <strong>Envío rápido</strong>
                <small>2-5 días</small>
              </div>
            </div>
          </div>

          {/* Sección 4: Características específicas */}
          {(marca || modelo || material || peso || dimensiones || garantia || talla || color) && (
            <div className="specs-section-centered">
              <h2 className="section-title-modern">
                <svg className="title-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Características
              </h2>
              <div className="specs-grid-centered">
                {marca && <div className="spec-item"><span className="spec-label">Marca:</span><span className="spec-value">{marca}</span></div>}
                {modelo && <div className="spec-item"><span className="spec-label">Modelo:</span><span className="spec-value">{modelo}</span></div>}
                {material && <div className="spec-item"><span className="spec-label">Material:</span><span className="spec-value">{material}</span></div>}
                {talla && <div className="spec-item"><span className="spec-label">Talla:</span><span className="spec-value">{talla}</span></div>}
                {color && <div className="spec-item"><span className="spec-label">Color:</span><span className="spec-value">{color}</span></div>}
                {peso && <div className="spec-item"><span className="spec-label">Peso:</span><span className="spec-value">{peso}</span></div>}
                {dimensiones && <div className="spec-item"><span className="spec-label">Dimensiones:</span><span className="spec-value">{dimensiones}</span></div>}
                {garantia && <div className="spec-item"><span className="spec-label">Garantía:</span><span className="spec-value">{garantia}</span></div>}
              </div>
            </div>
          )}

          {/* Sección 5: Descripción */}
          <div className="description-section-centered">
            <h2 className="section-title-modern">
              <svg className="title-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              Descripción del producto
            </h2>
            <div 
              className="description-text-modern" 
              style={{ minHeight: `${editorHeight}px` }}
              dangerouslySetInnerHTML={{ __html: descripcion }}
            />
          </div>

          {/* Sección 6: Productos recomendados */}
          <div className="recommended-section-centered">
            <h2 className="section-title-modern">
              <svg className="title-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
              </svg>
              Productos recomendados
            </h2>
            <div className="recommended-grid">
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="recommended-card">
                  <div className="recommended-image-placeholder">
                    <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div className="recommended-info">
                    <h3>Producto relacionado {item}</h3>
                    <p className="recommended-price">$19.990</p>
                    <div className="recommended-rating">⭐ 4.8</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
