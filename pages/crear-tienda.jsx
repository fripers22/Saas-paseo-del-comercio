import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import CreateStorePage from '../src/features/store/view/pages/CreateStorePage';
import { useTheme } from '../src/shared/context/ThemeContext';
import { extractPhoneFromURL, extractCountryCode } from '../src/shared/utils/whatsappHelpers';

/**
 * Helper para extraer string de valores que pueden ser string u objeto
 * Maneja múltiples formatos:
 * - string: "https://wa.me/34123456789"
 * - objeto antiguo: {url: "...", phone: "...", valid: true}
 * - objeto con url_imagen: {url_imagen: "..."}
 */
const getValueAsString = (value) => {
  if (!value) return null;
  
  if (typeof value === 'string') {
    return value.trim();
  }
  
  if (typeof value === 'object') {
    // Formato antiguo: {url: '...', phone: '...', valid: true}
    if (value.url && typeof value.url === 'string') {
      return value.url.trim();
    }
    // Formato con url_imagen: {url_imagen: '...'}
    if (value.url_imagen && typeof value.url_imagen === 'string') {
      return value.url_imagen.trim();
    }
  }
  
  return null;
};

/**
 * Remueve el código de país de un número de teléfono
 * Ej: +573025524171 → 3025524171
 * Ej: 573025524171 → 3025524171
 */
const removeCountryCode = (phone) => {
  if (!phone) return '';
  
  const phoneStr = String(phone);
  
  // Remover + si existe
  let cleaned = phoneStr.startsWith('+') ? phoneStr.slice(1) : phoneStr;
  
  // Extraer código de país
  const countryCode = extractCountryCode(cleaned);
  
  if (countryCode) {
    // Remover el código de país del inicio
    cleaned = cleaned.slice(countryCode.length);
  }
  
  return cleaned;
};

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
          console.log('🔍 [CREAR-TIENDA] Cargando tienda ID:', storeId);
          
          // Obtener datos de la tienda con cache-busting
          const timestamp = Date.now();
          const storeResponse = await fetch(`/api/tiendas/${storeId}?_t=${timestamp}`);
          const storeResult = await storeResponse.json();
          
          console.log('🔍 [CREAR-TIENDA] Respuesta de API:', storeResult);
          
          if (storeResult.success && storeResult.store) {
            const tienda = storeResult.store;
            
            // Procesar redes sociales: convertir URLs de WhatsApp a números
            const redesSociales = tienda.redesSociales || {
              whatsapp: '',
              facebook: '',
              instagram: '',
              tiktok: '',
              x: ''
            };
            
            // Si WhatsApp es un objeto antiguo validado, extraer el número COMPLETO con código de país
            if (typeof redesSociales.whatsapp === 'object' && redesSociales.whatsapp?.valid === true && redesSociales.whatsapp?.url) {
              // Extraer el número de la URL y limpiar
              const urlWsp = redesSociales.whatsapp.url;
              const match = urlWsp.match(/wa\.me\/(\+?[\d\s-]+)/);
              if (match && match[1]) {
                // Eliminar espacios, guiones y obtener solo dígitos
                let phoneWithCode = match[1].replace(/[\s\-]/g, '');
                phoneWithCode = phoneWithCode.replace(/[^\d+]/g, ''); // Eliminar caracteres no válidos
                // Mantener el código de país para que PhoneInput lo procese correctamente
                redesSociales.whatsapp = phoneWithCode;
                console.log('📞 [CREAR-TIENDA] WhatsApp (objeto antiguo):', redesSociales.whatsapp);
              } else {
                redesSociales.whatsapp = '';
              }
            } else {
              // Si WhatsApp es una URL de wa.me, extraer el número COMPLETO
              const whatsappValue = getValueAsString(redesSociales.whatsapp);
              if (whatsappValue && whatsappValue.includes('wa.me/')) {
                const phoneNumber = extractPhoneFromURL(whatsappValue);
                if (phoneNumber) {
                  // Mantener el código de país completo
                  redesSociales.whatsapp = phoneNumber;
                  console.log('📞 [CREAR-TIENDA] WhatsApp convertido de URL a número:', phoneNumber);
                }
              } else if (whatsappValue) {
                // Si no es una URL, asegurarse de que sea un string limpio
                let phoneWithCode = whatsappValue.replace(/[\s\-]/g, '').replace(/[^\d+]/g, '');
                // Si no tiene +, agregarlo
                if (phoneWithCode && !phoneWithCode.startsWith('+')) {
                  phoneWithCode = '+' + phoneWithCode;
                }
                redesSociales.whatsapp = phoneWithCode;
                console.log('📞 [CREAR-TIENDA] WhatsApp procesado (string):', phoneWithCode);
              }
            }
            
            // Estructurar datos para el formulario
            const formattedData = {
              storeId: tienda.id,
              storeData: {
                name: tienda.nombre || tienda.name || '',
                description: tienda.descripcion || tienda.description || '',
                contactEmail: tienda.email || '',
                contactPhone: tienda.phone || '',
                location: {
                  enabled: !!(tienda.direccion),
                  address: tienda.direccion || ''
                },
                socialMedia: {
                  whatsapp: getValueAsString(redesSociales.whatsapp) || '',
                  facebook: getValueAsString(redesSociales.facebook) || '',
                  instagram: getValueAsString(redesSociales.instagram) || '',
                  tiktok: getValueAsString(redesSociales.tiktok) || '',
                  x: getValueAsString(redesSociales.x) || ''
                }
              },
              tags: tienda.tags || [],
              businessDays: tienda.businessDays || [],
              logo: tienda.logo || tienda.image || null
            };
            
            console.log('✅ [CREAR-TIENDA] Datos formateados para edición:', {
              storeId: formattedData.storeId,
              name: formattedData.storeData.name,
              description: formattedData.storeData.description,
              email: formattedData.storeData.contactEmail,
              phone: formattedData.storeData.contactPhone,
              address: formattedData.storeData.location.address,
              socialMedia: formattedData.storeData.socialMedia,
              tagsCount: formattedData.tags.length,
              businessDaysCount: formattedData.businessDays.length,
              hasLogo: !!formattedData.logo
            });
            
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
    
    // Detectar si es mobile
    const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
    
    const backgroundStyle = {
      minHeight: '100vh',
      backgroundImage: isMobile
        ? 'none'
        : isDark 
        ? `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(/assets/ImagesBackgroundHome/difuminada2.png)` 
        : `linear-gradient(rgba(255, 255, 255, 0.85), rgba(255, 255, 255, 0.9)), url(/assets/ImagesBackgroundHome/difuminada2.png)`,
      backgroundColor: isMobile ? (isDark ? '#2d2d2d' : '#ffffff') : 'transparent',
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