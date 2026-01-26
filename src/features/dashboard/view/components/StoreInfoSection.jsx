import React, { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import { useRouter } from 'next/router';
import * as TablerIcons from '@tabler/icons-react';
import {
  // Servicios
  getStoresByUser,
  getEtiquetas,
  getHorarios,
  getImagenes,
  // Helpers
  formatDate,
  getNombreDia,
  formatHorario,
  groupHorarios,
  getActiveRedesSociales,
  hasRedesSociales,
  // Constantes
  SOCIAL_ICONS
} from '../../../../shared/data';
import { useToast } from '../../../../shared/components/Toast';

// Mapeo de iconos de etiquetas
const ICON_MAP = {
  'truck-delivery': TablerIcons.IconTruckDelivery,
  'truck': TablerIcons.IconTruck,
  'car': TablerIcons.IconCar,
  'bike': TablerIcons.IconBike,
  'plane': TablerIcons.IconPlane,
  'ship': TablerIcons.IconShip,
  'bus': TablerIcons.IconBus,
  'clock': TablerIcons.IconClock,
  'calendar': TablerIcons.IconCalendar,
  'tag': TablerIcons.IconTag,
  'tags': TablerIcons.IconTags,
  'discount': TablerIcons.IconDiscount,
  'percentage': TablerIcons.IconPercentage,
  'gift': TablerIcons.IconGift,
  'shopping-cart': TablerIcons.IconShoppingCart,
  'basket': TablerIcons.IconBasket,
  'shield': TablerIcons.IconShield,
  'shield-check': TablerIcons.IconShieldCheck,
  'check': TablerIcons.IconCheck,
  'circle-check': TablerIcons.IconCircleCheck,
  'star': TablerIcons.IconStar,
  'heart': TablerIcons.IconHeart,
  'phone': TablerIcons.IconPhone,
  'mail': TablerIcons.IconMail,
  'box': TablerIcons.IconBox,
};

export default function StoreInfoSection() {
  const { user } = useUser();
  const router = useRouter();
  const toast = useToast();
  const [storeData, setStoreData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [etiquetas, setEtiquetas] = useState([]);
  const [horarios, setHorarios] = useState([]);
  const [imagenes, setImagenes] = useState([]);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showFechaCreacion, setShowFechaCreacion] = useState(true);
  const [isHoveringContainer, setIsHoveringContainer] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Detectar tema oscuro
  useEffect(() => {
    const checkTheme = () => {
      const theme = document.documentElement.getAttribute('data-theme');
      setIsDarkMode(theme === 'dark');
    };
    
    checkTheme();
    
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    
    return () => observer.disconnect();
  }, []);

  // Ocultar fecha de creación después de 5 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFechaCreacion(false);
    }, 5000);
    
    return () => clearTimeout(timer);
  }, []);

  // Cargar datos de la tienda
  useEffect(() => {
    const fetchStoreData = async () => {
      if (!user?.id) {
        return;
      }
      
      try {
        setLoading(true);
        
        // Obtener tienda del usuario usando servicio centralizado
        const result = await getStoresByUser(user.id);
        
        if (result.success && result.data.length > 0) {
          const store = result.data[0];
          
          setStoreData(store);
          
          // Cargar datos relacionados usando servicios centralizados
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
  }, [user]);

  // Función auxiliar para formatear fechas
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  };

  // Mapeo de días de la semana (sistema 1-7: 1=Lunes, 7=Domingo)
  const getDiaNombre = (diaSemana) => {
    const dias = {
      1: 'Lunes',
      2: 'Martes',
      3: 'Miércoles',
      4: 'Jueves',
      5: 'Viernes',
      6: 'Sábado',
      7: 'Domingo',
      0: 'Domingo' // Por si acaso se usa 0 para domingo
    };
    return dias[diaSemana] || `Día ${diaSemana}`;
  };

  // Función para convertir formato 24h a 12h AM/PM
  const convertTo12Hour = (time24) => {
    if (!time24) return '';
    const [hours, minutes] = time24.split(':');
    let hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    hour = hour % 12 || 12;
    return `${hour}:${minutes} ${ampm}`;
  };

  // Crear array de 7 días con sus horarios correspondientes
  const getDaysSchedule = () => {
    const days = [
      { id: 1, name: 'Lun', fullName: 'Lunes', color: '#10b981' }, // Verde
      { id: 2, name: 'Mar', fullName: 'Martes', color: '#3b82f6' }, // Azul
      { id: 3, name: 'Mié', fullName: 'Miércoles', color: '#ef4444' }, // Rojo
      { id: 4, name: 'Jue', fullName: 'Jueves', color: '#10b981' }, // Verde
      { id: 5, name: 'Vie', fullName: 'Viernes', color: '#3b82f6' }, // Azul
      { id: 6, name: 'Sáb', fullName: 'Sábado', color: '#ef4444' }, // Rojo
      { id: 7, name: 'Dom', fullName: 'Domingo', color: '#10b981' } // Verde
    ];

    return days.map(day => {
      const schedule = horarios.find(h => h.dia_semana === day.id);
      return {
        ...day,
        hasSchedule: !!schedule,
        isClosed: schedule?.cerrado || false,
        apertura: schedule?.apertura || null,
        cierre: schedule?.cierre || null
      };
    });
  };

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
        toast.success('Tienda eliminada exitosamente', 5000);
        setShowDeleteModal(false);
        
        // Redirigir a crear tienda después de 1 segundo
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

  // Obtener redes sociales activas usando helper centralizado
  const redesSocialesActivas = storeData?.redes_sociales 
    ? getActiveRedesSociales(storeData.redes_sociales)
    : [];

  // Obtener logo de la tienda
  const logoImagen = imagenes.find(img => img.tipo_imagen === 'logo');

  return (
    <div style={{
      padding: '24px',
      maxWidth: '1200px',
      margin: '0 auto',
      overflowX: 'hidden',
      width: '100%',
      boxSizing: 'border-box'
    }}>
      {/* Información básica de la tienda */}
      <div 
        style={{
          background: 'transparent',
          borderRadius: '16px',
          padding: '32px',
          marginBottom: '24px',
          boxShadow: 'none',
          border: 'none',
          position: 'relative'
        }}
        onMouseEnter={() => setIsHoveringContainer(true)}
        onMouseLeave={() => setIsHoveringContainer(false)}
      >
        {/* Fecha de creación - Esquina superior derecha */}
        {showFechaCreacion && (
          <div style={{
            position: 'absolute',
            top: '24px',
            right: '32px',
            textAlign: 'right',
            opacity: showFechaCreacion ? 1 : 0,
            transition: 'opacity 0.5s ease-out'
          }}>
            <div style={{
              fontSize: '12px',
              color: isDarkMode ? '#9ca3af' : '#6b7280',
              marginBottom: '4px',
              textTransform: 'uppercase',
              fontWeight: '600'
            }}>
              FECHA DE CREACIÓN
            </div>
            <div style={{
              fontSize: '16px',
              fontWeight: '600',
              color: isDarkMode ? '#f9fafb' : '#1f2937'
            }}>
              {formatDate(storeData.fecha_creacion)}
            </div>
          </div>
        )}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '24px',
          marginBottom: '32px'
        }}>
          {/* Logo de la tienda */}
          <div style={{
            background: logoImagen 
              ? (isDarkMode ? '#ffffff' : 'transparent') 
              : 'linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%)',
            borderRadius: '50%',
            width: '200px',
            height: '200px',
            minWidth: '200px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 16px rgba(251, 191, 36, 0.3)',
            overflow: 'hidden',
            border: isDarkMode ? '2px solid #374151' : '2px solid #e5e7eb'
          }}>
            {logoImagen ? (
              <img 
                src={logoImagen.url_imagen} 
                alt={logoImagen.alt_text || storeData.nombre_tienda}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
                onError={(e) => {
                  console.error('❌ Error al cargar imagen del logo:', e);
                  e.target.style.display = 'none';
                  e.target.parentElement.innerHTML = '<span style="font-size: 64px">🏪</span>';
                }}
              />
            ) : (
              <span style={{ fontSize: '64px' }}>🏪</span>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2 
              style={{
                fontSize: '50px',
                fontWeight: '700',
                color: isDarkMode ? '#f9fafb' : '#1f2937',
                marginBottom: '8px',
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                maxWidth: '100%'
              }}
            >
              {storeData.nombre_tienda}
            </h2>
            {/* Etiquetas */}
            {etiquetas.length > 0 && (
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginTop: '12px'
              }}>
                {etiquetas.map((etiqueta, index) => {
                  // Obtener el componente de icono desde el mapeo
                  const IconComponent = ICON_MAP[etiqueta.icono] || TablerIcons.IconTag;
                  
                  return (
                    <span
                      key={index}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '20px',
                        // Color de fondo estandarizado según tema
                        background: isDarkMode 
                          ? 'rgba(59, 130, 246, 0.15)' 
                          : 'rgba(59, 130, 246, 0.08)',
                        // Borde con color del tema
                        border: `1px solid ${isDarkMode ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.2)'}`,
                        // Color de texto según tema
                        color: isDarkMode ? '#93c5fd' : '#1e40af',
                        fontSize: '14px',
                        fontWeight: '600',
                        transition: 'all 0.2s ease',
                        cursor: 'default',
                        maxWidth: '250px',
                        overflow: 'hidden'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-2px)';
                        e.currentTarget.style.boxShadow = isDarkMode 
                          ? '0 4px 12px rgba(59, 130, 246, 0.2)' 
                          : '0 4px 12px rgba(59, 130, 246, 0.15)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0)';
                        e.currentTarget.style.boxShadow = 'none';
                      }}
                    >
                      {/* Icono de Tabler */}
                      <IconComponent 
                        size={18} 
                        style={{ 
                          flexShrink: 0,
                          // Color del icono desde la base de datos
                          color: etiqueta.color || (isDarkMode ? '#60a5fa' : '#2563eb')
                        }} 
                      />
                      {/* Nombre de la etiqueta */}
                      <span style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>{etiqueta.nombre}</span>
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Botón Editar Tienda - Esquina superior derecha con efecto hover */}
        <div style={{
          position: 'absolute',
          right: '32px',
          top: '24px',
          display: 'flex',
          gap: '12px',
          opacity: isHoveringContainer ? 1 : 0,
          pointerEvents: isHoveringContainer ? 'auto' : 'none',
          transition: 'opacity 0.3s ease',
          zIndex: 10
        }}>
          <a
            href={`/crear-tienda?edit=true&storeId=${storeData.id}`}
            style={{
              padding: '16px 32px',
              border: 'none',
              borderRadius: '12px',
              background: '#f4c542',
              color: '#1a1a1a',
              fontWeight: '700',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(244, 208, 63, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              textDecoration: 'none',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(244, 208, 63, 0.35)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(244, 208, 63, 0.25)';
            }}
          >
            Editar (Tienda)
          </a>

          <button
            onClick={() => setShowDeleteModal(true)}
            style={{
              padding: '16px 32px',
              border: 'none',
              borderRadius: '12px',
              background: '#ef4444',
              color: '#ffffff',
              fontWeight: '700',
              fontSize: '16px',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.25)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'scale(1.05)';
              e.currentTarget.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.35)';
              e.currentTarget.style.background = '#dc2626';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.25)';
              e.currentTarget.style.background = '#ef4444';
            }}
          >
            <TablerIcons.IconTrash size={20} />
            Eliminar
          </button>
        </div>

        {/* Descripción */}
        {storeData.descripcion && (
          <div style={{
            display: 'flex',
            justifyContent: 'flex-start',
            paddingTop: '24px',
            borderTop: isDarkMode ? '1px solid #374151' : '1px solid #e5e7eb',
            width: '100%'
          }}>
            <div style={{ textAlign: 'left', width: '100%' }}>
              <div style={{
                fontSize: '12px',
                color: isDarkMode ? '#9ca3af' : '#6b7280',
                marginBottom: '8px',
                textTransform: 'uppercase',
                fontWeight: '600'
              }}>
                DESCRIPCIÓN
              </div>
              <p style={{
                fontSize: '16px',
                color: isDarkMode ? '#d1d5db' : '#4b5563',
                lineHeight: '1.6',
                margin: 0,
                wordBreak: 'break-word',
                overflowWrap: 'break-word',
                whiteSpace: 'pre-wrap'
              }}>
                {storeData.descripcion}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Tarjetas de información adicional */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }}>
        {/* Ubicación - Ancho completo */}
        <div style={{
          background: 'transparent',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: 'none',
          border: 'none',
          width: '100%'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            📍 Ubicación
          </h3>
          {storeData.direccion ? (
            <>
              <div style={{
                fontSize: '14px',
                color: isDarkMode ? '#f9fafb' : '#1f2937',
                fontWeight: '500',
                lineHeight: '1.6',
                padding: '12px',
                background: isDarkMode ? '#374151' : '#f3f4f6',
                borderRadius: '8px',
                marginBottom: '16px'
              }}>
                {storeData.direccion}
              </div>
              <div style={{
                width: '100%',
                borderRadius: '10px',
                overflow: 'hidden',
                marginBottom: '8px'
              }}>
                <iframe
                  width="100%"
                  height="300"
                  style={{ border: 0, display: 'block' }}
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(storeData.direccion)}&t=h&z=15&ie=UTF8&iwloc=&output=embed`}
                  title="Ubicación de la tienda"
                />
              </div>
              <small style={{
                fontSize: '12px',
                color: isDarkMode ? '#9ca3af' : '#6b7280',
                display: 'block',
                textAlign: 'center'
              }}>
                Mapa proporcionado por <a 
                  href="https://www.google.com/maps" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{
                    color: '#3b82f6',
                    textDecoration: 'none'
                  }}
                  onMouseEnter={e => e.target.style.textDecoration = 'underline'}
                  onMouseLeave={e => e.target.style.textDecoration = 'none'}
                >
                  Google Maps
                </a>
              </small>
            </>
          ) : (
            <div style={{
              fontSize: '14px',
              color: isDarkMode ? '#9ca3af' : '#6b7280',
              fontStyle: 'italic',
              padding: '48px 12px',
              background: isDarkMode ? '#374151' : '#f3f4f6',
              borderRadius: '8px',
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '12px'
            }}>
              <div style={{ fontSize: '48px' }}>🗺️</div>
              <p style={{ margin: 0, fontWeight: '600' }}>Ver en mapa</p>
              <p style={{ margin: 0 }}>⚠️ No hay dirección registrada</p>
            </div>
          )}
        </div>

        {/* Grid para los demás contenedores */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '20px'
        }}>
        {/* Horarios de Atención - Cards por día */}
        <div style={{
          gridColumn: '1 / -1',
          background: 'transparent',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: 'none',
          border: 'none'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            marginBottom: '20px'
          }}>
            🕒 Horarios de Atención
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: '12px'
          }}>
            {getDaysSchedule().map((day) => (
              <div
                key={day.id}
                style={{
                  background: day.hasSchedule 
                    ? `linear-gradient(135deg, ${day.color}15 0%, ${day.color}25 100%)`
                    : (isDarkMode ? 'rgba(55, 65, 81, 0.2)' : 'rgba(243, 244, 246, 0.2)'),
                  borderRadius: '12px',
                  padding: '16px 12px',
                  textAlign: 'center',
                  border: `2px solid ${
                    day.hasSchedule 
                      ? `${day.color}40`
                      : (isDarkMode ? 'rgba(75, 85, 99, 0.2)' : 'rgba(229, 231, 235, 0.2)')
                  }`,
                  opacity: (day.hasSchedule && !day.isClosed) ? 1 : 0.4,
                  transition: 'all 0.2s ease',
                  boxShadow: (day.hasSchedule && !day.isClosed) ? `0 4px 12px ${day.color}20` : 'none'
                }}
              >
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: day.hasSchedule ? day.color : (isDarkMode ? '#9ca3af' : '#6b7280'),
                  marginBottom: '8px'
                }}>
                  {day.name}
                </div>
                {day.hasSchedule ? (
                  day.isClosed ? (
                    <div style={{
                      fontSize: '12px',
                      color: '#ffffff',
                      fontWeight: '600'
                    }}>
                      Cerrado
                    </div>
                  ) : (
                    <div style={{
                      fontSize: '11px',
                      color: isDarkMode ? '#d1d5db' : '#4b5563',
                      lineHeight: '1.4',
                      fontWeight: '500'
                    }}>
                      {convertTo12Hour(day.apertura)}
                      <br />-<br />
                      {convertTo12Hour(day.cierre)}
                    </div>
                  )
                ) : (
                  <div style={{
                    fontSize: '12px',
                    color: isDarkMode ? '#6b7280' : '#9ca3af',
                    fontStyle: 'italic'
                  }}>
                    Sin datos
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Información de Contacto */}
        <div style={{
          background: 'transparent',
          borderRadius: '12px',
          padding: '24px',
          boxShadow: 'none',
          border: 'none',
          gridColumn: 'span 2'
        }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDarkMode ? '#f9fafb' : '#1f2937',
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
            📞 Información de Contacto
          </h3>
          <div style={{ display: 'flex', flexDirection: 'row', gap: '32px', alignItems: 'flex-start', flexWrap: 'wrap', maxWidth: '100%', overflow: 'hidden' }}>
            {storeData.email_contacto && (
              <div>
                <div style={{
                  fontSize: '14px',
                  color: isDarkMode ? '#9ca3af' : '#6b7280',
                  marginBottom: '6px',
                  fontWeight: '600'
                }}>
                  Email
                </div>
                <div style={{
                  fontSize: '16px',
                  color: isDarkMode ? '#f9fafb' : '#1f2937',
                  fontWeight: '500',
                  wordBreak: 'break-all',
                  overflowWrap: 'break-word',
                  maxWidth: '400px'
                }}>
                  {storeData.email_contacto}
                </div>
              </div>
            )}
            {storeData.telefono_contacto && (
              <div>
                <div style={{
                  fontSize: '14px',
                  color: isDarkMode ? '#9ca3af' : '#6b7280',
                  marginBottom: '6px',
                  fontWeight: '600'
                }}>
                  Teléfono
                </div>
                <div style={{
                  fontSize: '16px',
                  color: isDarkMode ? '#f9fafb' : '#1f2937',
                  fontWeight: '500',
                  wordBreak: 'break-all',
                  overflowWrap: 'break-word',
                  maxWidth: '300px'
                }}>
                  {storeData.telefono_contacto}
                </div>
              </div>
            )}
            {!storeData.email_contacto && !storeData.telefono_contacto && (
              <div style={{
                fontSize: '14px',
                color: isDarkMode ? '#9ca3af' : '#6b7280',
                fontStyle: 'italic',
                padding: '12px',
                background: isDarkMode ? '#374151' : '#f3f4f6',
                borderRadius: '8px',
                textAlign: 'center'
              }}>
                ⚠️ No hay información de contacto disponible
              </div>
            )}
          </div>
        </div>

        {hasRedesSociales(storeData?.redes_sociales) && (
          <div style={{
            background: 'transparent',
            borderRadius: '12px',
            padding: '24px',
            boxShadow: 'none',
            border: 'none'
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              color: isDarkMode ? '#f9fafb' : '#1f2937',
              marginBottom: '16px'
            }}>
              🌐 Redes Sociales
            </h3>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              {redesSocialesActivas.map((red, index) => (
                <a 
                  key={index}
                  href={red.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    width: '44px',
                    height: '44px',
                    borderRadius: '50%',
                    background: 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}
                  title={red.network}
                  onMouseEnter={e => {
                    e.currentTarget.style.transform = 'scale(1.2)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  <img 
                    src={red.icon} 
                    alt={red.network} 
                    style={{ width: '24px', height: '24px' }} 
                  />
                </a>
              ))}
            </div>
          </div>
        )}
        </div>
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

      {/* Modal de confirmación de eliminación */}
      {showDeleteModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.7)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px'
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowDeleteModal(false);
            }
          }}
        >
          <div style={{
            background: isDarkMode ? '#1f2937' : '#ffffff',
            borderRadius: '16px',
            padding: '32px',
            maxWidth: '500px',
            width: '100%',
            boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)'
          }}>
            {/* Icono de advertencia */}
            <div style={{
              width: '64px',
              height: '64px',
              borderRadius: '50%',
              background: 'rgba(239, 68, 68, 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 24px'
            }}>
              <TablerIcons.IconAlertTriangle 
                size={32} 
                style={{ color: '#ef4444' }}
              />
            </div>

            {/* Título */}
            <h3 style={{
              fontSize: '24px',
              fontWeight: '700',
              color: isDarkMode ? '#f9fafb' : '#1f2937',
              textAlign: 'center',
              marginBottom: '16px'
            }}>
              ¿Eliminar tienda?
            </h3>

            {/* Descripción */}
            <p style={{
              fontSize: '16px',
              color: isDarkMode ? '#d1d5db' : '#6b7280',
              textAlign: 'center',
              marginBottom: '24px',
              lineHeight: '1.6'
            }}>
              Esta acción es <strong style={{ color: '#ef4444' }}>permanente</strong> y no se puede deshacer.
            </p>

            {/* Detalles de lo que se eliminará */}
            <div style={{
              background: isDarkMode ? '#374151' : '#f9fafb',
              borderRadius: '12px',
              padding: '16px',
              marginBottom: '24px'
            }}>
              <div style={{
                fontSize: '14px',
                fontWeight: '600',
                color: isDarkMode ? '#f9fafb' : '#1f2937',
                marginBottom: '12px'
              }}>
                Se eliminarán:
              </div>
              <ul style={{
                margin: 0,
                paddingLeft: '20px',
                fontSize: '14px',
                color: isDarkMode ? '#d1d5db' : '#6b7280',
                lineHeight: '1.8'
              }}>
                <li>Información de la tienda "{storeData?.nombre_tienda}"</li>
                <li>Todos los productos asociados</li>
                <li>Horarios y etiquetas</li>
                <li>Imágenes del logo</li>
                <li>Toda la información relacionada</li>
              </ul>
            </div>

            {/* Botones */}
            <div style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'center'
            }}>
              <button
                onClick={() => setShowDeleteModal(false)}
                disabled={isDeleting}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  border: isDarkMode ? '2px solid #374151' : '2px solid #e5e7eb',
                  borderRadius: '10px',
                  background: 'transparent',
                  color: isDarkMode ? '#d1d5db' : '#6b7280',
                  fontWeight: '600',
                  fontSize: '15px',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  opacity: isDeleting ? 0.5 : 1,
                  transition: 'all 0.2s ease'
                }}
                onMouseEnter={e => {
                  if (!isDeleting) {
                    e.currentTarget.style.background = isDarkMode ? '#374151' : '#f3f4f6';
                  }
                }}
                onMouseLeave={e => {
                  if (!isDeleting) {
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                Cancelar
              </button>
              
              <button
                onClick={handleDeleteStore}
                disabled={isDeleting}
                style={{
                  flex: 1,
                  padding: '12px 24px',
                  border: 'none',
                  borderRadius: '10px',
                  background: '#ef4444',
                  color: '#ffffff',
                  fontWeight: '600',
                  fontSize: '15px',
                  cursor: isDeleting ? 'not-allowed' : 'pointer',
                  opacity: isDeleting ? 0.7 : 1,
                  transition: 'all 0.2s ease',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
                onMouseEnter={e => {
                  if (!isDeleting) {
                    e.currentTarget.style.background = '#dc2626';
                    e.currentTarget.style.transform = 'scale(1.02)';
                  }
                }}
                onMouseLeave={e => {
                  if (!isDeleting) {
                    e.currentTarget.style.background = '#ef4444';
                    e.currentTarget.style.transform = 'scale(1)';
                  }
                }}
              >
                {isDeleting ? (
                  <>
                    <div style={{
                      width: '16px',
                      height: '16px',
                      border: '2px solid rgba(255, 255, 255, 0.3)',
                      borderTopColor: '#ffffff',
                      borderRadius: '50%',
                      animation: 'spin 0.6s linear infinite'
                    }} />
                    Eliminando...
                  </>
                ) : (
                  <>
                    <TablerIcons.IconTrash size={18} />
                    Sí, eliminar
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keyframe para animación de carga */}
      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
