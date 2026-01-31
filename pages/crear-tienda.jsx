import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import CreateStorePage from '../src/features/store/view/pages/CreateStorePage';
import { useTheme } from '../src/shared/context/ThemeContext';

export default function CrearTienda() {
  const router = useRouter();
  const { edit, storeId } = router.query;
  const { isDark } = useTheme();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const fetchStoreData = async () => {
      
      // Solo cargar datos si AMBOS parámetros están presentes: edit=true Y storeId
      // Esto asegura que solo el botón del dashboard active el modo edición
      if (edit === 'true' && storeId) {
        setLoading(true);
        setInitializing(true);
        try {
          // Obtener datos de la tienda
          const storeResponse = await fetch(`/api/tiendas/${storeId}`);
          const storeResult = await storeResponse.json();
          
          if (storeResult.success && storeResult.store) {
            const tienda = storeResult.store;
            
            // Los datos ya vienen en la respuesta de /api/tiendas/43
            const etiquetas = tienda.tags || [];
            const horarios = tienda.businessDays || [];
            const logoUrl = tienda.logo || tienda.image || null;
            
            // Estructurar datos para el formulario
            const formattedData = {
              storeId: tienda.id,
              storeData: {
                name: tienda.nombre || tienda.name || '',
                description: tienda.descripcion || tienda.description || '',
                contactEmail: tienda.email || tienda.email_contacto || '',
                contactPhone: tienda.phone || tienda.telefono_contacto || '',
                location: {
                  enabled: !!(tienda.direccion || tienda.address),
                  address: tienda.direccion || tienda.address || ''
                },
                socialMedia: tienda.redesSociales || tienda.redes_sociales || {
                  whatsapp: '',
                  facebook: '',
                  instagram: '',
                  tiktok: '',
                  x: ''
                }
              },
              tags: etiquetas,
              businessDays: horarios,
              logo: logoUrl
            };
            
            setStoreData(formattedData);
          } else {
            console.error('❌ Error: No se obtuvieron datos válidos de la tienda');
            console.error('❌ storeResult:', storeResult);
          }
        } catch (error) {
          console.error('❌ Error al cargar datos de la tienda:', error);
          console.error('❌ Error stack:', error.stack);
        } finally {
          setLoading(false);
          setInitializing(false);
        }
      } else {
        // Si no hay parámetros de edición o están incompletos, asegurar modo creación
        console.log('🟣 [CrearTienda] Modo CREACIÓN (sin parámetros de edición)');
        if (router.isReady) {
          console.log('🟣 [CrearTienda] Router listo - Configurando modo creación');
          setStoreData(null);
          setInitializing(false);
        }
      }
    };

    if (router.isReady) {
      console.log('🟣 [CrearTienda] Router listo - Llamando fetchStoreData');
      fetchStoreData();
    } else {
      console.log('🟣 [CrearTienda] Router NO listo aún...');
    }
  }, [router.isReady, edit, storeId]);

  // Mostrar pantalla de carga mientras se inicializa o se cargan datos
  if (initializing || loading) {
    console.log('🟣 [CrearTienda] Mostrando pantalla de carga - initializing:', initializing, '| loading:', loading);
    
    const backgroundStyle = {
      minHeight: '100vh',
      backgroundImage: isDark 
        ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)` 
        : `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.9)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      backgroundRepeat: 'no-repeat',
      backgroundAttachment: 'fixed',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center'
    };

    return (
      <div style={backgroundStyle}>
        <div style={{ 
          padding: '24px', 
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '60vh',
          textAlign: 'center'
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
            color: isDark ? '#a0a0a0' : '#6b7280',
            fontWeight: '500'
          }}>
            Cargando información de la tienda...
          </p>
        </div>
      </div>
    );
  }

  console.log('🟣 [CrearTienda] Render final - Mostrando CreateStorePage');
  console.log('🟣 [CrearTienda] storeData:', storeData);
  
  return <CreateStorePage initialData={storeData} />;
}