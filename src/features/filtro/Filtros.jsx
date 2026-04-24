'use client';

import { useRouter } from 'next/router';
import { useState, useEffect } from 'react';
import { useTheme } from '../../shared/context/ThemeContext';
import Header from '../../shared/components/Header/Header';
import StoresCarousel from './StoresCarousel';
import FilterSidebar from './FilterSidebar';
import ProductGrid from './ProductGrid';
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
  const [isMobile, setIsMobile] = useState(false);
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

  // Detectar cambios de tamaño de pantalla
  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Mapeo de nombres de categoría a valores
  const mapearCategoria = (categoriaNombre) => {
    const mapaCategories = {
      'electronica': 'electronica',
      'ropa': 'ropa',
      'hogar': 'hogar',
      'deportes': 'deportes',
      'libros': 'libros',
      'alimentos': 'alimentos',
      'belleza': 'belleza',
      'juguetes': 'juguetes',
      'tecnologia': 'tecnologia',
      'tecnología': 'tecnologia',
      'muebles': 'muebles'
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
          const productosFormateados = (dataProductos.data || dataProductos.products).map(prod => ({
            id: prod.id,
            nombre: prod.nombre || prod.name,
            categoria: mapearCategoria(prod.categoria?.nombre || prod.category),
            precio: parseFloat(prod.precio || prod.price) || 0,
            marca: prod.marca || '',
            descripcion: prod.descripcion || '',
            imagen: prod.imagen || prod.image,
            tiendaId: prod.tienda?.id || prod.storeId || prod.tiendaId,
            tiendaNombre: prod.tienda?.nombre || prod.storeName || 'Tienda',
            rating: prod.rating || 0,
            reviewCount: prod.reviewCount || 0
          }));
          
          if (DEBUG_LOGS) {
            console.log('Productos formateados:', productosFormateados.slice(0, 2));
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
    const busquedaNormalizada = String(busquedaProducto || '').toLowerCase();

    // Búsqueda por nombre
    if (busquedaNormalizada.trim()) {
      resultados = resultados.filter(producto =>
        String(producto?.nombre || '').toLowerCase().includes(busquedaNormalizada)
      );
    }

    // Filtro por categoría
    if (filtrosActivos.categoria) {
      resultados = resultados.filter(producto =>
        producto.categoria === filtrosActivos.categoria
      );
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

    // Filtro por valoración mínima
    if (filtrosActivos.ratingMin > 0) {
      resultados = resultados.filter(producto =>
        (producto.rating || 0) >= filtrosActivos.ratingMin
      );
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
    if (DEBUG_LOGS) {
      console.log('🔧🔧🔧 HANDLEFILTROCHANGE CALLED 🔧🔧🔧');
      console.log('tipo:', tipo, 'valor:', valor);
    }
    setFiltrosActivos(prev => {
      const nuevoEstado = { ...prev, [tipo]: valor };
      if (DEBUG_LOGS) {
        console.log('nuevo estado:', nuevoEstado);
      }
      return nuevoEstado;
    });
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
    <div style={{ background: isDark ? 'var(--color-bg-primary)' : 'var(--color-bg-primary)', minHeight: '100vh' }}>
      <Header />
      
      {/* Carrusel de Tiendas */}
      {!cargando && tiendas && tiendas.length > 0 && (
        <div style={{ background: isDark ? 'var(--color-bg-secondary)' : 'var(--color-bg-secondary)', padding: '1rem 0', borderBottom: `1px solid ${isDark ? 'var(--color-border-primary)' : 'var(--color-border-primary)'}` }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 1rem' }}>
            <StoresCarousel 
          tiendas={tiendas} 
          isDark={isDark} 
          onTiendaClick={handleFiltroTienda}
          tiendaActiva={filtrosActivos.tienda}
        />
          </div>
        </div>
      )}
      
      {/* Grid Principal: Sidebar + Productos */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: isMobile ? '1fr' : '260px 1fr', 
        gap: isMobile ? '0' : '3.5rem', 
        maxWidth: '100%', 
        margin: '2rem auto', 
        padding: isMobile ? '0 0.25rem' : '0 1.5rem',
        width: '100%',
        alignItems: 'start'
      }}>
        {/* Sidebar - Solo en Desktop */}
        {!isMobile && (
          <div style={{ padding: '0 0 0 1rem' }}>
            <FilterSidebar 
              filtrosActivos={filtrosActivos}
              rangoPrecio={rangoPrecio}
              busquedaProducto={busquedaProducto}
              isDark={isDark}
              onFiltroChange={handleFiltroChange}
              onRangoPrecioChange={handleRangoPrecioChange}
              onBusquedaChange={setBusquedaProducto}
              onLimpiarFiltros={limpiarFiltros}
              productos={productos}
            />
          </div>
        )}
        
        {/* Sección de Productos */}
        <section style={{ padding: '0' }}>
          <ProductGrid 
            productos={productosFiltrados}
            isDark={isDark}
            cargando={cargando}
            error={error}
          />
        </section>
      </div>
    </div>
  );
}
