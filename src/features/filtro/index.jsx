/**
 * =========================================
 * VISTA: Página de Filtros y Búsqueda de Productos
 * =========================================
 * 
 * Permite filtrar y buscar productos por categoría, precio, tienda y valoración.
 * 
 * ARQUITECTURA: Clean Architecture + MVVM
 * - Esta es una VIEW presentacional
 * - Toda lógica de negocio está en useFiltroViewModel
 * - Usa use-cases para operaciones de datos
 */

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
import { useFiltroViewModel } from './viewmodel/useFiltroViewModel';

const DEBUG_LOGS = process.env.NEXT_PUBLIC_DEBUG_LOGS === 'true';

export default function FiltrosPage() {
  const router = useRouter();
  const { q } = router.query;
  const { isDark } = useTheme();
  
  // ✅ ARQUITECTURA: Toda la lógica de negocio está en el ViewModel
  const {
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
  } = useFiltroViewModel();

  // Estado de UI local (no es lógica de negocio)
  const [windowSize, setWindowSize] = useState({ width: 0 });
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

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
