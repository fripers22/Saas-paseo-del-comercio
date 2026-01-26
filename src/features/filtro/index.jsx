'use client';

import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { useTheme } from '../../shared/context/ThemeContext';
import Header from '../../shared/components/Header/Header';
import StoresCarousel from './StoresCarousel';
import FilterSidebar from './FilterSidebar';
import ProductGrid from './ProductGrid';
import { ProductDetailModal } from '../../features/products/view/components/ProductDetailModal/ProductDetailModal';
import filtrosData from '../../shared/data/Filtro/index';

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

  // Cargar productos reales de la API
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        
        // Cargar productos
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
            // Ahora la categoría viene de la API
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
          
          console.log('Productos formateados:', productosFormateados.slice(0, 3));
          console.log('Categorías encontradas:', [...new Set(productosFormateados.map(p => p.categoria))]);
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
      } catch (err) {
        console.error('Error cargando datos:', err);
        setError('No se pudieron cargar los datos');
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  // Aplicar búsqueda inicial desde parámetro q
  useEffect(() => {
    if (q) {
      setBusquedaProducto(decodeURIComponent(q));
    }
  }, [q]);

  const aplicarFiltros = () => {
    let resultados = [...productos];

    // Búsqueda por nombre
    if (busquedaProducto.trim()) {
      resultados = resultados.filter(producto =>
        producto.nombre.toLowerCase().includes(busquedaProducto.toLowerCase())
      );
    }

    // Filtro por categoría
    if (filtrosActivos.categoria) {
      console.log('Filtrando por categoría:', filtrosActivos.categoria);
      console.log('Productos antes de filtrar:', resultados.length);
      resultados = resultados.filter(producto => {
        const match = producto.categoria === filtrosActivos.categoria;
        console.log(`Producto: ${producto.nombre}, categoría: ${producto.categoria}, match: ${match}`);
        return match;
      });
      console.log('Productos después de filtrar categoría:', resultados.length);
    }

    // Filtro por tienda
    if (filtrosActivos.tienda) {
      console.log('Filtrando por tienda:', filtrosActivos.tienda);
      console.log('Productos antes de filtrar:', resultados.length);
      resultados = resultados.filter(producto => {
        const match = String(producto.tiendaId) === String(filtrosActivos.tienda);
        if (!match && resultados.length < 5) {
          console.log('Producto tiendaId:', producto.tiendaId, 'tipo:', typeof producto.tiendaId, 'vs filtro:', filtrosActivos.tienda, 'tipo:', typeof filtrosActivos.tienda);
        }
        return match;
      });
      console.log('Productos después de filtrar:', resultados.length);
    }

    // Filtro por rango de precio (mostrar productos sin precio también)
    resultados = resultados.filter(producto =>
      !producto.precio || producto.precio === 0 || (producto.precio >= filtrosActivos.precioMin && 
      producto.precio <= filtrosActivos.precioMax)
    );

    // Filtro por valoración (rating exacto por categoría de estrellas)
    if (filtrosActivos.ratingMin && filtrosActivos.ratingMin > 0) {
      console.log('Filtrando por rating:', filtrosActivos.ratingMin);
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
      
      console.log('Productos después de filtrar rating:', resultados.length);
    }

    // Ordenamiento
    if (filtrosActivos.orden) {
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
    console.log('Seleccionando tienda:', tiendaId, 'tipo:', typeof tiendaId);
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
      
      {/* Carrusel de Tiendas */}
      {!cargando && tiendas && tiendas.length > 0 && (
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
        gridTemplateColumns: windowSize.width > 1200 ? '260px minmax(0, 1100px)' : 
                             windowSize.width > 768 ? '1fr' : '1fr',
        gap: windowSize.width > 768 ? '3.5rem' : '1.5rem',
        maxWidth: '100%', 
        margin: '2rem 0', 
        padding: windowSize.width > 1200 ? '0' : '0 1rem',
        alignItems: 'start',
        position: 'relative',
        transition: 'filter 0.3s ease'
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
        <section style={{ padding: '0' }}>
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
