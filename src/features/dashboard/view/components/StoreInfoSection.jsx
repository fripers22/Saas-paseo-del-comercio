import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';
import { useTheme } from '../../../../shared/context/ThemeContext';
import {
  getStoresByUser,
  getEtiquetas,
  getHorarios,
  getImagenes
} from '@/features/dashboard/viewmodel/dashboard-data.contract';
import { useToast } from '../../../../shared/components/Toast';
import { touchImageUrlsFromData } from '@/shared/utils/imageProxy';

// Componentes modulares
import StoreHeader from './store/StoreHeader';
import StoreDescription from './store/StoreDescription';
import StoreLocation from './store/StoreLocation';
import StoreTags from './store/StoreTags';
import StoreSchedule from './store/StoreSchedule';
import StoreContactInfo from './store/StoreContactInfo';
import StoreSocialMedia from './store/StoreSocialMedia';
import StoreDeleteModal from './store/StoreDeleteModal';

export default function StoreInfoSection() {
  const { user } = useUser();
  const router = useRouter();
  const toast = useToast();
  const { theme, toggleTheme, isDark } = useTheme();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [etiquetas, setEtiquetas] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [imagenes, setImagenes] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showFechaCreacion, setShowFechaCreacion] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Hook responsive para detectar tamaño de pantalla
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 767);
      setIsTablet(width > 767 && width <= 1023);
      setIsDesktop(width >= 1024);
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    setIsDarkMode(theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFechaCreacion(true);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!user) return;

    const fetchStoreData = async () => {
      try {
        setLoading(true); // Agregar loading al inicio
        
        const result = await getStoresByUser(user.id);
        
        if (result.success && result.data.length > 0) {
          const store = result.data[0];
          setStoreData(store);
          
          const [etiquetasData, horariosData, imagenesData] = await Promise.all([
            getEtiquetas(store.id),
            getHorarios(store.id),
            getImagenes(store.id)
          ]);
          
          setEtiquetas(etiquetasData);
          setHorarios(horariosData);
          setImagenes(imagenesData);
        }
      } catch (error) {
        console.error('❌ Error al cargar datos de la tienda:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStoreData();
  }, [user, router.query.refresh]); // Agregar router.query.refresh como dependencia

  // Función para eliminar la tienda
  const handleDeleteStore = async () => {
    if (!storeData?.id || !user?.id) return;

    setIsDeleting(true);
    
    try {
      const response = await fetch(`/api/tiendas/${storeData.id}/delete`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id
        })
      });

      const data = await response.json();

      if (response.ok && data.success) {
        touchImageUrlsFromData(storeData, imagenes, data);
        toast.success('Tienda eliminada exitosamente', 5000);
        setShowDeleteModal(false);
        
        setTimeout(() => {
          router.push('/crear-tienda');
        }, 1000);
      } else {
        toast.error(data.error || 'Error al eliminar la tienda', 5000);
      }
    } catch (error) {
      console.error('❌ Error al eliminar tienda:', error);
      toast.error('Error al eliminar la tienda', 5000);
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ 
        padding: '24px', 
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '400px'
      }}>
        <img 
          src="/assets/loading/cargando.gif" 
          alt="Cargando..." 
          style={{
            width: '80px',
            height: '80px',
            marginBottom: '1.5rem',
            mixBlendMode: 'multiply',
            filter: 'contrast(1.2)'
          }}
        />
        <p style={{
          fontSize: '16px',
          color: isDarkMode ? '#a0a0a0' : '#6b7280',
          fontWeight: '500'
        }}>
          Cargando información de la tienda...
        </p>
      </div>
    );
  }

  if (!storeData) {
    return (
      <div style={{ padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '18px', color: isDarkMode ? '#9ca3af' : '#6b7280' }}>
          No se encontró información de la tienda
        </div>
      </div>
    );
  }

  const logoImagen = imagenes.find(img => img.tipo_imagen === 'logo');

  return (
    <div style={{
      padding: isMobile ? '12px' : (isTablet ? '20px' : '24px'),
      maxWidth: '1200px',
      margin: '0 auto',
      overflowX: 'hidden',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Header con logo, nombre y acciones - MODULARIZADO ✅ */}
      {/* Logo aumentado + Nombre aumentado + 3-dot menu móvil */}
      <StoreHeader 
        storeData={storeData}
        logoImagen={logoImagen}
        fechaCreacion={storeData.fecha_creacion}
        showFechaCreacion={showFechaCreacion}
        isMobile={isMobile}
        isTablet={isTablet}
        onDeleteStore={() => setShowDeleteModal(true)}
        isDeleting={isDeleting}
      />

      {/* Descripción - MODULARIZADO ✅ */}
      <StoreDescription 
        description={storeData.descripcion}
        isMobile={isMobile}
      />

      {/* Ubicación - MODULARIZADO ✅ */}
      <StoreLocation 
        address={storeData.direccion}
        isMobile={isMobile}
        isTablet={isTablet}
      />

      {/* Etiquetas - MODULARIZADO ✅ (después de descripción y ubicación) */}
      <StoreTags tags={etiquetas} />

      {/* Grid para secciones secundarias */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: isMobile ? '16px' : '20px',
        marginTop: '24px'
      }}>
        {/* Horarios - MODULARIZADO ✅ (domingo centrado) */}
        <StoreSchedule 
          schedules={horarios}
          isMobile={isMobile}
          isTablet={isTablet}
        />

        {/* Información de contacto - MODULARIZADO ✅ */}
        <StoreContactInfo 
          email={storeData.email_contacto}
          phone={storeData.telefono_contacto}
          isMobile={isMobile}
        />

        {/* Redes sociales - MODULARIZADO ✅ (centrado en móvil) */}
        <StoreSocialMedia 
          redesSociales={storeData.redes_sociales}
          isMobile={isMobile}
        />
      </div>

      {/* Nota informativa */}
      <div style={{
        marginTop: '32px',
        padding: '16px 20px',
        background: isDarkMode 
          ? 'rgba(59, 130, 246, 0.1)' 
          : 'rgba(59, 130, 246, 0.05)',
        border: `2px solid ${isDarkMode ? '#3b82f6' : '#60a5fa'}`,
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px'
      }}>
        <span style={{ fontSize: '24px' }}>💡</span>
        <div>
          <div style={{
            fontSize: '14px',
            fontWeight: '600',
            color: isDarkMode ? '#93c5fd' : '#3b82f6',
            marginBottom: '4px'
          }}>
            Tip profesional
          </div>
          <div style={{
            fontSize: '13px',
            color: isDarkMode ? '#bfdbfe' : '#1e40af',
            lineHeight: '1.5'
          }}>
            Mantén actualizada la información de tu tienda para mejorar la experiencia de tus clientes.
          </div>
        </div>
      </div>

      {/* Modal de eliminación - MODULARIZADO ✅ */}
      <StoreDeleteModal 
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteStore}
        isDeleting={isDeleting}
        storeName={storeData?.nombre_tienda}
        isMobile={isMobile}
      />
    </div>
  );
}
