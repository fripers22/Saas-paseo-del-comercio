'use client';

import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { useTheme } from '../../shared/context/ThemeContext';
import { selectBestImageUrl } from '@/components/OptimizedImage';
import Header from '../../shared/components/Header/Header';
import StoresCarousel from './StoresCarousel';
import FilterSidebar from './FilterSidebar';
import ProductGrid from './ProductGrid';
import { ProductDetailModal } from '../../features/products/view/components/ProductDetailModal/ProductDetailModal';
import filtrosData from '../../shared/data/Filtro/index';

const DEBUG_LOGS = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

export default function FiltrosPage() {
  const router = useRouter();
  const { q } = router.query;
  const { isDark } = useTheme();
  
  const [productos, setProductos] = useState([]);
  const [productosFiltrados, setProductosFiltrados] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  const [busquedaProducto, setBusquedaProducto] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [windowSize, setWindowSize] = useState({ width: 0 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [filtrosActivos, setFiltrosActivos] = useState({
    categoria: '',
    precioMin: 0,
    precioMax: 10000000,
    orden: '',
    marca: '',
    tienda: '',
    ratingMin: 0
  });
  const [rangoPrecio, setRangoPrecio] = useState([0, 10000000]);

  // Marcar que el componente está montado en el cliente
  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Cambiar estilo del body cuando el modal se abre/cierra
  useEffect(() => {
    if (isMounted) {
      if (isModalOpen) {
        // Cuando el modal se abre
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        document.body.style.background = isDark ? '#0a0a0a' : '#f5f5f5';
      } else {
        // Cuando el modal se cierra
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
        document.body.style.background = '';
      }
    }

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.background = '';
    };
  }, [isModalOpen, isMounted, isDark]);

  // Detectar cambios de tamaño de ventana
  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth });
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mapeo de nombres de categoría a valores
  const mapearCategoria = (categoriaNombre) => {
    const mapaCategories = {
      'electronica': 'electronica',
      'electrónica': 'electronica',
      'tecnologia': 'tecnologia',
      'tecnología': 'tecnologia',
      'ropa': 'ropa',
      'moda': 'ropa',
      'hogar': 'hogar',
      'deportes': 'deportes',
      'libros': 'libros',
      'alimentos': 'alimentos',
      'comida': 'alimentos',
      'comidas': 'alimentos',
      'food': 'alimentos',
      'belleza': 'belleza',
      'beauty': 'belleza',
      'juguetes': 'juguetes',
      'toys': 'juguetes',
      'muebles': 'muebles',
      'automotriz': 'automotriz',
      'automotive': 'automotriz',
      'salud': 'salud',
      'health': 'salud',
      'servicios': 'servicios',
      'services': 'servicios'
    };
    
    if (!categoriaNombre) return 'sin-categoria';
    const key = categoriaNombre.toLowerCase().trim();
    return mapaCategories[key] || key.replace(/\s+/g, '-');
  };

  // Cargar productos reales de la API (se recarga cuando cambia refresh en URL)
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        
        // Si hay búsqueda activa (parámetro q), usar el nuevo endpoint de búsqueda
        if (q && q.trim().length >= 2) {
          if (DEBUG_LOGS) {
            console.log('🔍 Usando búsqueda avanzada para:', q);
          }
          
          const respBusqueda = await fetch('/api/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query: q,
              searchType: 'all',
              limit: 100,
              offset: 0
            })
          });

          if (respBusqueda.ok) {
            const dataBusqueda = await respBusqueda.json();
            
            if (dataBusqueda.success) {
              // Formatear productos de búsqueda
              const productosFormateados = (dataBusqueda.products || []).map(prod => ({
                id: prod.id,
                nombre: prod.name,
                categoria: mapearCategoria(prod.categoria),
                precio: parseFloat(prod.price) || 0,
                marca: prod.marca || '',
                descripcion: prod.description || '',
                imagen: prod.image,
                tiendaId: prod.storeId,
                tiendaNombre: prod.storeName || 'Tienda',
                rating: prod.rating || 0,
                reviewCount: prod.reviewCount || 0,
                relevance: prod.relevance || 0
              }));
              
              // Formatear tiendas de búsqueda
              const tiendasFormateadas = (dataBusqueda.stores || []).map(store => ({
                id: store.id,
                nombre: store.name,
                descripcion: store.description,
                logo: store.logo,
                image: store.image,
                relevance: store.relevance || 0
              }));
              
              if (DEBUG_LOGS) {
                console.log(`✅ Búsqueda: ${productosFormateados.length} productos, ${tiendasFormateadas.length} tiendas`);
              }
              
              setProductos(productosFormateados);
              setProductosFiltrados(productosFormateados);
              setTiendas(tiendasFormateadas);
            }
          }
        } else {
          // Si NO hay búsqueda, cargar todos los productos (comportamiento normal)
          if (DEBUG_LOGS) {
            console.log('📦 Cargando todos los productos...');
          }
          
          const respProductos = await fetch('/api/cardsproductos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              limit: 1000,
              offset: 0
            })
          });

          if (!respProductos.ok) {
            throw new Error('Error al cargar productos');
          }

          const dataProductos = await respProductos.json();
          
          if (dataProductos.success && (dataProductos.data || dataProductos.products)) {
            const productosRaw = (dataProductos.data || dataProductos.products);
            
            const productosFormateados = productosRaw.map(prod => {
              let categoriaNombre = prod.categoria || 'sin-categoria';
              
              return {
                id: prod.id,
                nombre: prod.nombre || prod.name,
                categoria: mapearCategoria(categoriaNombre),
                precio: parseFloat(prod.precio || prod.price) || 0,
                marca: prod.marca || '',
                descripcion: prod.descripcion || '',
                imagen: prod.imagen || prod.image,
                tiendaId: prod.tienda?.id || prod.storeId || prod.tiendaId,
                tiendaNombre: prod.tienda?.nombre || prod.storeName || 'Tienda',
                rating: prod.rating || 0,
                reviewCount: prod.reviewCount || 0
              };
            });
            
            if (DEBUG_LOGS) {
              console.log('Productos formateados:', productosFormateados.slice(0, 3));
              console.log('Categorías encontradas:', [...new Set(productosFormateados.map(p => p.categoria))]);
            }
            setProductos(productosFormateados);
            setProductosFiltrados(productosFormateados);
          }

          // Cargar tiendas
          const respTiendas = await fetch('/api/tiendas?limit=20');
          
          if (respTiendas.ok) {
            const dataTiendas = await respTiendas.json();
            if (dataTiendas.success && (dataTiendas.data || dataTiendas.stores || dataTiendas.tiendas)) {
              setTiendas(dataTiendas.data || dataTiendas.stores || dataTiendas.tiendas);
            }
          }
        }
      } catch (err) {
        console.error('Error cargando datos:', err);
        setError('No se pudieron cargar los datos');
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, [q, router.query.refresh]); // Recargar cuando cambia q o refresh

  // Aplicar búsqueda inicial desde parámetro q
  useEffect(() => {
    if (q) {
      setBusquedaProducto(decodeURIComponent(q));
    }
  }, [q]);

  const aplicarFiltros = () => {
    let resultados = [...productos];

    // Si vienen de búsqueda avanzada (tienen relevance), NO filtrar por nombre de nuevo
    // porque ya vienen filtrados y ordenados por relevancia del backend
    const esResultadoBusqueda = productos.length > 0 && productos[0].relevance !== undefined;
    
    // Búsqueda por nombre - solo aplicar si NO es resultado de búsqueda del backend
    if (busquedaProducto.trim() && !esResultadoBusqueda) {
      resultados = resultados.filter(producto =>
        producto.nombre.toLowerCase().includes(busquedaProducto.toLowerCase())
      );
    }

    // Filtro por categoría
    if (filtrosActivos.categoria) {
      if (DEBUG_LOGS) {
        console.log('Filtrando por categoría:', filtrosActivos.categoria);
        console.log('Productos antes de filtrar:', resultados.length);
      }
      resultados = resultados.filter(producto => {
        const match = producto.categoria === filtrosActivos.categoria;
        if (DEBUG_LOGS) {
          console.log(`Producto: ${producto.nombre}, categoría: ${producto.categoria}, match: ${match}`);
        }
        return match;
      });
      if (DEBUG_LOGS) {
        console.log('Productos después de filtrar categoría:', resultados.length);
      }
    }

    // Filtro por tienda
    if (filtrosActivos.tienda) {
      if (DEBUG_LOGS) {
        console.log('Filtrando por tienda:', filtrosActivos.tienda);
        console.log('Productos antes de filtrar:', resultados.length);
      }
      resultados = resultados.filter(producto => {
        const match = String(producto.tiendaId) === String(filtrosActivos.tienda);
        if (DEBUG_LOGS && !match && resultados.length < 5) {
          console.log('Producto tiendaId:', producto.tiendaId, 'tipo:', typeof producto.tiendaId, 'vs filtro:', filtrosActivos.tienda, 'tipo:', typeof filtrosActivos.tienda);
        }
        return match;
      });
      if (DEBUG_LOGS) {
        console.log('Productos después de filtrar:', resultados.length);
      }
    }

    // Filtro por rango de precio (mostrar productos sin precio también)
    resultados = resultados.filter(producto =>
      !producto.precio || producto.precio === 0 || (producto.precio >= filtrosActivos.precioMin && 
      producto.precio <= filtrosActivos.precioMax)
    );

    // Filtro por valoración (rating exacto por categoría de estrellas)
    if (filtrosActivos.ratingMin && filtrosActivos.ratingMin > 0) {
      if (DEBUG_LOGS) {
        console.log('Filtrando por rating:', filtrosActivos.ratingMin);
      }
      const rating = filtrosActivos.ratingMin;
      
      if (rating === 5) {
        resultados = resultados.filter(p => (p.rating || 0) >= 4.5);
      } else if (rating === 4) {
        resultados = resultados.filter(p => (p.rating || 0) >= 3.5 && (p.rating || 0) < 4.5);
      } else if (rating === 3) {
        resultados = resultados.filter(p => (p.rating || 0) >= 2.5 && (p.rating || 0) < 3.5);
      } else if (rating === 2) {
        resultados = resultados.filter(p => (p.rating || 0) >= 1.5 && (p.rating || 0) < 2.5);
      } else if (rating === 1) {
        resultados = resultados.filter(p => (p.rating || 0) < 1.5);
      }
      
      if (DEBUG_LOGS) {
        console.log('Productos después de filtrar rating:', resultados.length);
      }
    }

    // Ordenamiento - solo si NO son resultados de búsqueda (que ya vienen ordenados por relevancia)
    if (filtrosActivos.orden && !esResultadoBusqueda) {
      resultados = filtrosData.ordenarProductos(resultados, filtrosActivos.orden);
    }

    setProductosFiltrados(resultados);
  };

  useEffect(() => {
    aplicarFiltros();
  }, [filtrosActivos, busquedaProducto, productos]);

  const handleFiltroChange = (tipo, valor) => {
    setFiltrosActivos(prev => ({ ...prev, [tipo]: valor }));
  };

  const handleFiltroTienda = (tiendaId) => {
    if (DEBUG_LOGS) {
      console.log('Seleccionando tienda:', tiendaId, 'tipo:', typeof tiendaId);
    }
    setFiltrosActivos(prev => ({ 
      ...prev, 
      tienda: prev.tienda === tiendaId ? '' : tiendaId 
    }));
  };

  const handleRangoPrecioChange = (min, max) => {
    setRangoPrecio([min, max]);
    setFiltrosActivos(prev => ({ ...prev, precioMin: min, precioMax: max }));
  };

  const limpiarFiltros = () => {
    setBusquedaProducto('');
    setFiltrosActivos({ 
      categoria: '', 
      precioMin: 0, 
      precioMax: 10000000, 
      orden: '', 
      marca: '',
      tienda: '',
      ratingMin: 0
    });
    setRangoPrecio([0, 10000000]);
    // Limpiar la URL eliminando el parámetro q
    router.push('/filtros', undefined, { shallow: false });
  };

  return (
    <div style={{ background: 'var(--color-bg-primary)', minHeight: '100vh' }}>
      <Header />
      
      {/* Resultados de búsqueda de tiendas (solo si hay búsqueda activa) */}
      {!cargando && q && tiendas && tiendas.length > 0 && tiendas[0]?.relevance !== undefined && (
        <div style={{ 
          background: 'var(--color-bg-secondary)', 
          padding: '1.5rem 0', 
          borderBottom: '2px solid var(--color-border-accent-gtk)'
        }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1.5rem' }}>
            <h2 style={{ 
              color: 'var(--color-text-primary)', 
              fontSize: '1.2rem', 
              fontWeight: '600',
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}>
              🏪 Tiendas encontradas ({tiendas.length})
            </h2>
            <div style={{ 
              display: 'grid',
              gridTemplateColumns: windowSize.width > 768 
                ? 'repeat(auto-fill, minmax(200px, 1fr))' 
                : 'repeat(2, 1fr)',
              gap: '1rem'
            }}>
              {tiendas.map((tienda) => (
                <div
                  key={tienda.id}
                  onClick={() => window.location.href = `/store/${tienda.id}`}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    borderRadius: 'var(--radius-lg)',
                    padding: '1rem',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '0.75rem'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <div style={{
                    width: '80px',
                    height: '80px',
                    borderRadius: '50%',
                    overflow: 'hidden',
                    background: 'var(--color-bg-tertiary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: '2px solid var(--color-border-primary)'
                  }}>
                    {tienda.logo || tienda.image ? (
                      <img
                        src={selectBestImageUrl(tienda.logo || tienda.image, 'thumb')}
                        alt={tienda.nombre}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'contain'
                        }}
                      />
                    ) : (
                      <span style={{ fontSize: '2rem' }}>🏪</span>
                    )}
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <h3 style={{
                      fontSize: '0.9rem',
                      fontWeight: '600',
                      color: 'var(--color-text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      maxWidth: '180px'
                    }}>
                      {tienda.nombre}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Carrusel de Tiendas (solo si NO hay búsqueda activa) */}
      {!cargando && !q && tiendas && tiendas.length > 0 && (
         <div style={{ background: 'var(--color-bg-secondary)', padding: '1rem 0', borderBottom: '1px solid var(--color-border-primary)' }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1rem' }}>
            <StoresCarousel 
          tiendas={tiendas} 
          isDark={isDark} 
          onTiendaClick={handleFiltroTienda}
          tiendaActiva={filtrosActivos.tienda}
          screenWidth={windowSize.width}
        />
          </div>
        </div>
      )}
      
      {/* Grid Principal: Sidebar + Productos */}
<div style={{ 
  display: 'grid', 
  gridTemplateColumns: windowSize.width > 1200
    ? '260px minmax(0, 1fr)'
    : '1fr',
  gap: windowSize.width > 768 ? '2rem' : '1.5rem',
  width: '100%',
  paddingLeft: '1.5rem',   // 👈 AIRE A LA IZQUIERDA
  paddingRight: '1.5rem',  // 👈 equilibrio
  margin: '2rem 0',
  alignItems: 'start'
}}>

        {/* Sidebar - Hidden on mobile, normal on tablet/desktop */}
        {windowSize.width > 768 && (
          <div style={{ padding: windowSize.width > 1200 ? '0 0 0 1rem' : '0' }}>
            <FilterSidebar 
              filtrosActivos={filtrosActivos}
              rangoPrecio={rangoPrecio}
              busquedaProducto={busquedaProducto}
              isDark={isDark}
              onFiltroChange={handleFiltroChange}
              onRangoPrecioChange={handleRangoPrecioChange}
              onBusquedaChange={setBusquedaProducto}
              onLimpiarFiltros={limpiarFiltros}
            />
          </div>
        )}
        
        {/* Sección de Productos */}
        <section style={{ padding: '0', width: '100%', minWidth: 0 }}>

          {/* Sidebar en mobile - collapse */}
          {windowSize.width <= 768 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <FilterSidebar 
                filtrosActivos={filtrosActivos}
                rangoPrecio={rangoPrecio}
                busquedaProducto={busquedaProducto}
                isDark={isDark}
                onFiltroChange={handleFiltroChange}
                onRangoPrecioChange={handleRangoPrecioChange}
                onBusquedaChange={setBusquedaProducto}
                onLimpiarFiltros={limpiarFiltros}
              />
            </div>
          )}
          
          {/* Banner de resultados de búsqueda */}
          {q && q.trim().length >= 2 && (
            <div style={{
              background: isDark 
                ? 'linear-gradient(135deg, rgba(53, 132, 228, 0.1), rgba(53, 132, 228, 0.05))'
                : 'linear-gradient(135deg, rgba(53, 132, 228, 0.08), rgba(53, 132, 228, 0.03))',
              border: '2px solid var(--color-border-accent-gtk)',
              borderRadius: 'var(--radius-lg)',
              padding: '1rem 1.5rem',
              marginBottom: '1.5rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '1rem',
              boxShadow: 'var(--glow-gtk-soft)'
            }}>
              <div>
                <h3 style={{
                  color: 'var(--color-text-primary)',
                  fontSize: '1.1rem',
                  fontWeight: '600',
                  marginBottom: '0.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  🔍 Resultados para: <span style={{ color: 'var(--color-accent-primary)' }}>"{decodeURIComponent(q)}"</span>
                </h3>
                <p style={{
                  color: 'var(--color-text-secondary)',
                  fontSize: '0.9rem',
                  margin: 0
                }}>
                  {productosFiltrados.length} productos encontrados
                  {tiendas.length > 0 && tiendas[0]?.relevance !== undefined && ` • ${tiendas.length} tiendas`}
                </p>
              </div>
              <button
                onClick={limpiarFiltros}
                style={{
                  background: 'var(--btn-gtk-primary-bg)',
                  color: 'var(--btn-gtk-primary-text)',
                  border: 'none',
                  borderRadius: 'var(--radius-md)',
                  padding: '0.6rem 1.2rem',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  boxShadow: 'var(--btn-gtk-primary-shadow)'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'var(--btn-gtk-primary-hover)';
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = 'var(--btn-gtk-primary-shadow-hover)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'var(--btn-gtk-primary-bg)';
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'var(--btn-gtk-primary-shadow)';
                }}
              >
                ✕ Limpiar búsqueda
              </button>
            </div>
          )}
          
          <ProductGrid 
            productos={productosFiltrados}
            isDark={isDark}
            cargando={cargando}
            error={error}

onProductClick={(product) => {

  const key = 'viewed_products';
  const history = JSON.parse(localStorage.getItem(key)) || [];

  const updated = [
    {
      id: product.id,
      nombre: product.nombre,
      imagen: product.imagen,
      precio: product.precio
    },
    ...history.filter(p => p.id !== product.id)
  ].slice(0, 6);

  localStorage.setItem(key, JSON.stringify(updated));

  setSelectedProduct(product);
  setIsModalOpen(true);
}}


          />
        </section>
      </div>

      {/* Modal de Detalle del Producto */}
      {selectedProduct && isModalOpen && (
        <ProductDetailModal 
          product={selectedProduct}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedProduct(null);
          }}
        />
      )}
    </div>
  );
}
