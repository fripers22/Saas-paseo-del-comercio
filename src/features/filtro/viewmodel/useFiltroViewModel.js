/**
 * ViewModel: Gestión de Filtros y Productos
 * 
 * Hook que encapsula toda la lógica de negocio para filtrado y búsqueda de productos.
 * Coordina use-cases, estado de UI y transformaciones de datos.
 */

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/router';
import { searchUseCase } from '../application/use-cases/search.use-case';
import { getProductsCardsUseCase } from '../application/use-cases/get-products-cards.use-case';
import {
  formatearProductosBusqueda,
  formatearTiendasBusqueda,
  formatearProductosCards,
  formatearTiendas
} from '../application/services/product-transform.service';
import filtrosData from '../domain/filter-constants';

const DEBUG_LOGS = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

export function useFiltroViewModel() {
  const router = useRouter();
  const { q } = router.query;

  // Estado de datos
  const [productos, setProductos] = useState([]);
  const [productosFiltrados, setProductosFiltrados] = useState([]);
  const [tiendas, setTiendas] = useState([]);
  
  // Estado de búsqueda y filtros
  const [busquedaProducto, setBusquedaProducto] = useState('');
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

  // Estado de UI
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  /**
   * Cargar datos: búsqueda o todos los productos
   */
  const cargarDatos = useCallback(async () => {
    try {
      setCargando(true);
      setError(null);

      // Si hay búsqueda activa (parámetro q), usar searchUseCase
      if (q && q.trim().length >= 2) {
        if (DEBUG_LOGS) {
          console.log('🔍 Usando búsqueda avanzada para:', q);
        }

        const result = await searchUseCase({
          query: q,
          searchType: 'all',
          limit: 100,
          offset: 0
        });

        if (result.success) {
          const productosFormateados = formatearProductosBusqueda(result.products || []);
          const tiendasFormateadas = formatearTiendasBusqueda(result.stores || []);

          if (DEBUG_LOGS) {
            console.log(`✅ Búsqueda: ${productosFormateados.length} productos, ${tiendasFormateadas.length} tiendas`);
          }

          setProductos(productosFormateados);
          setProductosFiltrados(productosFormateados);
          setTiendas(tiendasFormateadas);
        } else {
          setError(result.error);
        }
      } else {
        // Sin búsqueda, cargar todos los productos
        if (DEBUG_LOGS) {
          console.log('📦 Cargando todos los productos...');
        }

        const result = await getProductsCardsUseCase({
          limit: 1000,
          offset: 0
        });

        if (result.success) {
          const productosFormateados = formatearProductosCards(result.products || []);

          if (DEBUG_LOGS) {
            console.log('Productos formateados:', productosFormateados.slice(0, 3));
            console.log('Categorías encontradas:', [...new Set(productosFormateados.map(p => p.categoria))]);
          }

          setProductos(productosFormateados);
          setProductosFiltrados(productosFormateados);

          // Cargar tiendas adicionales si es necesario
          try {
            const respTiendas = await fetch('/api/tiendas?limit=20');
            if (respTiendas.ok) {
              const dataTiendas = await respTiendas.json();
              if (dataTiendas.success && (dataTiendas.data || dataTiendas.stores || dataTiendas.tiendas)) {
                const tiendasFormateadas = formatearTiendas(dataTiendas.data || dataTiendas.stores || dataTiendas.tiendas);
                setTiendas(tiendasFormateadas);
              }
            }
          } catch (err) {
            console.warn('⚠️ Error cargando tiendas (no crítico):', err);
          }
        } else {
          setError(result.error);
        }
      }
    } catch (err) {
      console.error('❌ Error cargando datos:', err);
      setError('No se pudieron cargar los datos');
    } finally {
      setCargando(false);
    }
  }, [q]);

  // Cargar datos al montar o cuando cambia q
  useEffect(() => {
    cargarDatos();
  }, [cargarDatos, router.query.refresh]);

  // Aplicar búsqueda inicial desde parámetro q
  useEffect(() => {
    if (q) {
      setBusquedaProducto(decodeURIComponent(q));
    }
  }, [q]);

  /**
   * Aplicar filtros a los productos
   */
  const aplicarFiltros = useCallback(() => {
    let resultados = [...productos];
    const busquedaNormalizada = String(busquedaProducto || '').toLowerCase();

    // Si vienen de búsqueda avanzada (tienen relevance), NO filtrar por nombre de nuevo
    const esResultadoBusqueda = productos.length > 0 && productos[0].relevance !== undefined;

    // Búsqueda por nombre - solo aplicar si NO es resultado de búsqueda del backend
    if (busquedaNormalizada.trim() && !esResultadoBusqueda) {
      resultados = resultados.filter(producto =>
        String(producto?.nombre || '').toLowerCase().includes(busquedaNormalizada)
      );
    }

    // Filtro por categoría
    if (filtrosActivos.categoria) {
      if (DEBUG_LOGS) {
        console.log('Filtrando por categoría:', filtrosActivos.categoria);
      }
      resultados = resultados.filter(producto =>
        producto.categoria === filtrosActivos.categoria
      );
    }

    // Filtro por tienda
    if (filtrosActivos.tienda) {
      if (DEBUG_LOGS) {
        console.log('Filtrando por tienda:', filtrosActivos.tienda);
      }
      resultados = resultados.filter(producto =>
        String(producto.tiendaId) === String(filtrosActivos.tienda)
      );
    }

    // Filtro por rango de precio
    resultados = resultados.filter(producto =>
      !producto.precio || producto.precio === 0 ||
      (producto.precio >= filtrosActivos.precioMin && producto.precio <= filtrosActivos.precioMax)
    );

    // Filtro por valoración (rating exacto por categoría de estrellas)
    if (filtrosActivos.ratingMin && filtrosActivos.ratingMin > 0) {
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
    }

    // Ordenamiento - solo si NO son resultados de búsqueda
    if (filtrosActivos.orden && !esResultadoBusqueda) {
      resultados = filtrosData.ordenarProductos(resultados, filtrosActivos.orden);
    }

    setProductosFiltrados(resultados);
  }, [productos, busquedaProducto, filtrosActivos]);

  // Aplicar filtros cuando cambian dependencias
  useEffect(() => {
    aplicarFiltros();
  }, [aplicarFiltros]);

  /**
   * Cambiar un filtro específico
   */
  const handleFiltroChange = useCallback((tipo, valor) => {
    setFiltrosActivos(prev => ({ ...prev, [tipo]: valor }));
  }, []);

  /**
   * Seleccionar/deseleccionar tienda
   */
  const handleFiltroTienda = useCallback((tiendaId) => {
    if (DEBUG_LOGS) {
      console.log('Seleccionando tienda:', tiendaId, 'tipo:', typeof tiendaId);
    }
    setFiltrosActivos(prev => ({
      ...prev,
      tienda: prev.tienda === tiendaId ? '' : tiendaId
    }));
  }, []);

  /**
   * Cambiar rango de precio
   */
  const handleRangoPrecioChange = useCallback((min, max) => {
    setRangoPrecio([min, max]);
    setFiltrosActivos(prev => ({ ...prev, precioMin: min, precioMax: max }));
  }, []);

  /**
   * Limpiar todos los filtros
   */
  const limpiarFiltros = useCallback(() => {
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
  }, [router]);

  return {
    // Datos
    productos,
    productosFiltrados,
    tiendas,

    // Búsqueda y filtros
    busquedaProducto,
    setBusquedaProducto,
    filtrosActivos,
    rangoPrecio,

    // Estado de UI
    cargando,
    error,

    // Acciones
    handleFiltroChange,
    handleFiltroTienda,
    handleRangoPrecioChange,
    limpiarFiltros
  };
}
