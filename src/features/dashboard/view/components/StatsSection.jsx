import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { getProductsByStore } from '../../../../shared/data/CardsProductos';
import { getProductStats, getChartData, loadStatsFromDB } from '../../../../store/data/dynamicStats';
import { useUser } from '@clerk/nextjs';

const DashboardStats = dynamic(() => import('../../../../store/view/components/DashboardStats'), {
  ssr: false,
  loading: () => <div style={{ padding: '20px', textAlign: 'center' }}>Cargando estadísticas...</div>
});

export default function StatsSection() {
  const { user } = useUser();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('lastyear');
  const [selectedProduct, setSelectedProduct] = useState('all');
  const [statsData, setStatsData] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 5;

  // Cargar productos desde BD
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const storeId = user?.publicMetadata?.storeId || user?.unsafeMetadata?.storeId;
        
        if (!storeId) {
          console.warn('⚠️ Usuario sin tienda asignada');
          setProducts([]);
          return;
        }

        const productsData = await getProductsByStore(storeId, { limit: 100 });
        setProducts(productsData || []);
      } catch (error) {
        console.error('❌ Error al cargar productos:', error);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchProducts();
    }
  }, [user]);

  useEffect(() => {
    loadStatsFromDB();
    if (products.length > 0) {
      updateStatsData();
    }
  }, [products]);

  useEffect(() => {
    updateStatsData();
    setCurrentPage(1);
  }, [selectedProduct, selectedTimeRange]);

  const updateStatsData = () => {
    setTimeout(() => {
      const chartData = getChartData(selectedProduct, selectedTimeRange);
      const productStats = getProductStats(selectedProduct, selectedTimeRange);
      setStatsData({
        chartData,
        stats: productStats.data || {},
        totalViews: chartData.totalViews || 0,
        averageDaily: chartData.averageDaily || 0,
        growthRate: chartData.growthRate || 0
      });
    }, 300);
  };

  // Mapear productos de BD a formato esperado por tabla
  const mappedProducts = products.map(p => ({
    id: p.id,
    name: p.nombre,
    price: p.precio_base,
    rating: p.calificacion_promedio || 0,
    reviewCount: p.total_valoracion || 0,
    clicks: p.total_visualizaciones || 0,
    image: p.imagen_productos?.[0]?.url_imagen || '/placeholder-product.jpg'
  }));

  const chartData = statsData.chartData || { timeBased: [], productViews: [] };
  const isDark = typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') === 'dark' : false;
  const totalPages = Math.ceil(mappedProducts.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const currentProducts = mappedProducts.sort((a, b) => b.clicks - a.clicks).slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push(<span key={i} style={{ color: isDark ? '#f4d03f' : '#f59e0b' }}>★</span>);
      } else if (i === Math.ceil(rating) && rating % 1 >= 0.5) {
        stars.push(<span key={i} style={{ color: isDark ? '#f4d03f' : '#f59e0b', opacity: 0.6 }}>★</span>);
      } else {
        stars.push(<span key={i} style={{ color: isDark ? '#4b5563' : '#e5e7eb' }}>★</span>);
      }
    }
    return stars;
  };

  return (
    <div style={{ width: '100%', padding: '1rem' }}>
      {/* Estadísticas generales */}
      <DashboardStats />

      {/* Sección de vistas por producto */}
      <div style={{
        marginTop: '2rem',
        background: isDark ? '#1a1a1a' : 'white',
        borderRadius: '12px',
        border: isDark ? '1px solid #374151' : '1px solid #e5e7eb',
        boxShadow: isDark ? '0 2px 8px rgba(0, 0, 0, 0.3)' : '0 2px 8px rgba(0, 0, 0, 0.05)',
        overflow: 'hidden'
      }}>
        <div style={{
          padding: '16px 20px',
          borderBottom: isDark ? '2px solid rgba(201, 162, 39, 0.4)' : '2px solid rgba(201, 162, 39, 0.3)',
          background: isDark ? '#2d2d2d' : '#f8f9fa'
        }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937' }}>
            📊 Vistas por Producto
          </h3>
          <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: isDark ? '#a0a0a0' : '#6b7280' }}>
            Productos más vistos en el período seleccionado
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
            <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
            <p>Cargando estadísticas...</p>
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: '#6b7280' }}>
            <p>No hay productos para mostrar estadísticas</p>
          </div>
        ) : (
          <div style={{ padding: '0', overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: isDark ? 'rgba(201, 162, 39, 0.12)' : 'rgba(201, 162, 39, 0.08)', borderBottom: isDark ? '1px solid #374151' : '1px solid #e5e7eb' }}>
                <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Producto</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Vistas</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Calificación</th>
                <th style={{ padding: '12px 16px', textAlign: 'center', fontSize: '12px', fontWeight: '600', color: isDark ? '#a0a0a0' : '#6b7280', textTransform: 'uppercase' }}>Reseñas</th>
              </tr>
            </thead>
            <tbody>
              {currentProducts.map((product, index) => (
                <tr 
                  key={product.id} 
                  style={{ borderBottom: isDark ? '1px solid #374151' : '1px solid #f3f4f6', transition: 'background 0.2s' }}
                  onMouseEnter={(e) => e.currentTarget.style.background = isDark ? 'rgba(201, 162, 39, 0.08)' : 'rgba(201, 162, 39, 0.05)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={{ padding: '14px 16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <img 
                        src={product.image} 
                        alt={product.name}
                        style={{
                          width: '48px',
                          height: '48px',
                          borderRadius: '8px',
                          objectFit: 'cover',
                          border: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
                        }}
                      />
                      <div>
                        <div style={{ fontSize: '14px', fontWeight: '600', color: isDark ? '#ffffff' : '#1f2937', marginBottom: '2px' }}>
                          {product.name}
                        </div>
                        <div style={{ fontSize: '12px', color: isDark ? '#9ca3af' : '#6b7280' }}>
                          {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(product.price)}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '18px' }}>👁️</span>
                      <span style={{ fontSize: '16px', fontWeight: '700', color: isDark ? '#c9a227' : '#1f2937' }}>
                        {product.clicks}
                      </span>
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '2px', fontSize: '14px' }}>
                      {renderStars(product.rating)}
                    </div>
                  </td>
                  <td style={{ padding: '14px 16px', textAlign: 'center', fontSize: '14px', color: isDark ? '#d1d5db' : '#6b7280', fontWeight: '500' }}>
                    {product.reviewCount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

        {/* Paginación */}
        {totalPages > 1 && (
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            padding: '16px',
            borderTop: isDark ? '1px solid #374151' : '1px solid #e5e7eb'
          }}>
            <button
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
              style={{
                padding: '8px 16px',
                background: isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
                color: isDark ? '#c9a227' : '#1f2937',
                border: isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                opacity: currentPage === 1 ? 0.5 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              Anterior
            </button>
            
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                style={{
                  padding: '8px 12px',
                  background: page === currentPage ? 'linear-gradient(135deg, #c9a227, #f4d03f)' : (isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)'),
                  color: page === currentPage ? '#1a1a1a' : (isDark ? '#c9a227' : '#1f2937'),
                  border: page === currentPage ? '1px solid #c9a227' : (isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid #d1d5db'),
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  boxShadow: page === currentPage ? '0 4px 8px rgba(201, 162, 39, 0.3)' : 'none'
                }}
              >
                {page}
              </button>
            ))}
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
              style={{
                padding: '8px 16px',
                background: isDark ? 'linear-gradient(135deg, #1a1a1a, #2d2d2d)' : 'linear-gradient(135deg, #ffffff, #f8f9fa)',
                color: isDark ? '#c9a227' : '#1f2937',
                border: isDark ? '1px solid rgba(201, 162, 39, 0.3)' : '1px solid #d1d5db',
                borderRadius: '8px',
                fontSize: '13px',
                fontWeight: '600',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                opacity: currentPage === totalPages ? 0.5 : 1,
                transition: 'all 0.3s ease'
              }}
            >
              Siguiente
            </button>
          </div>
        )}
          </div>
        )}
      </div>
    </div>
  );
}
